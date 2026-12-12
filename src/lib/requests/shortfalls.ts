import { and, asc, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db, schema, withTx } from "@/lib/db/client";
import { searchWhere } from "@/lib/search-where";
import { adminReportsShortfalls, isStage, reportsShortfalls } from "@/lib/domain/production";
import { readyPiecesLocked } from "./shipments";
import type { Stage } from "@/lib/domain/roles";
import { normalizeSize } from "@/lib/domain/sheet";
import {
  availableGroups, DEPTS, deptsUpTo, groupsOf, holderName, mergeTarget, nextSfHolder, pieceGroups, redoAt,
  isCfEntry, relabelParts, rowsForSizesOnly, SF_MSG, splitPieceLabel, sfActionsFor, startHolder, validateCancel, validateReport, validateRows,
  type Dept, type Part, type PickedRow, type SendTo, type SfAction, type SfCheckTo, type SfActor, type SfHolder, type SfPiece,
} from "@/lib/domain/shortfall";
import { productsById } from "./products";
import { orderSheets } from "./queries";
import type { FlowResult } from "./workflow";
import { withKinds, type SfHistoryData, type SfHistoryKind } from "@/lib/domain/history-kind";
import type { DraftFile } from "@/lib/domain/request";
import { activeMachineNames } from "@/lib/admin/queries";
import { LOCK_STAGES, lockLater } from "./fabric-use";
import { ringAdmin } from "./ring";
import type { PrintRunData, TransferRunData } from "./runs";
import { PORTAL_DIR, safeSegment, shareFolder, type ShareRequest } from "@/lib/storage/share-paths";
import { ringStaff } from "@/lib/realtime/staff-ring";

const { employee, request, requestItem, requestHistory, shortfall, shortfallPiece, shortfallHistory, shortfallReason, user } = schema;
type Tx = Parameters<Parameters<typeof withTx>[0]>[0];
/** Spec 019: run inside a device sync group's transaction; `offline` accepts list values removed meanwhile (FR-025). */
export type InTxOpts = { tx?: Tx; offline?: boolean };
type Sf = typeof shortfall.$inferSelect;

export const SF_MOVED = "This shortfall was moved by someone else. Refresh and try again.";

/** Spec 016: a confirmation entry whose question is still open (nobody works on it until the answer is back). */
const waitingSql = sql`exists (select 1 from confirmation c where c.shortfall_id = "shortfall"."id" and c.status = 'open')`;
/** A real shortfall (a mistake), not a confirmation entry: the Shortfalls page, its counts and the fault bars. */
const mistakeOnly = eq(shortfall.kind, "shortfall");

/**
 * The order's next entry code: a shortfall "OR-1001-1-S3" or a confirmation entry "-C2" (owner 2026-11-21). It is one
 * past the highest number used, so a moved or closed entry never makes a number come twice. In a transaction, call it
 * after locking the order row: two people saving at once then get S3 and S4, not the same code. Without a transaction
 * it is the form's preview; the saved code can be higher if someone else saved first.
 */
export async function nextEntryCode(q: Tx | ReturnType<typeof db>, requestId: string, orderCode: string, tag: "S" | "C"): Promise<string> {
  const re = `-${tag}([0-9]+)$`;
  const [{ n }] = await (q as ReturnType<typeof db>).select({ n: sql<number>`coalesce(max(substring(${shortfall.code} from ${re})::int), 0)::int` })
    .from(shortfall).where(eq(shortfall.requestId, requestId));
  return `${orderCode}-${tag}${Number(n) + 1}`;
}

/** Pieces of one order line: its sheet rows, or plain rows for a sizes-only sheet. */
/**
 * An article's sheet columns in the customer's own order (owner 2026-11-20: a row's keys come back reordered from the
 * database, so "Extra", last in the Excel, showed first). Sizes only: just the size.
 */
export async function itemHeaders(requestId: string, itemId: string): Promise<string[]> {
  const item = await db().query.requestItem.findFirst({ where: and(eq(requestItem.id, itemId), eq(requestItem.requestId, requestId)) });
  if (!item) return [];
  const sheet = (await orderSheets(requestId)).find((s) => s.mockupCode === item.mockupCode && s.sheetNo === item.sheetNo);
  return sheet?.mode === "sheet" ? sheet.headers : ["Size"];
}

export async function itemRows(requestId: string, itemId: string): Promise<Record<string, string>[]> {
  const item = await db().query.requestItem.findFirst({ where: and(eq(requestItem.id, itemId), eq(requestItem.requestId, requestId)) });
  if (!item) return [];
  const sheet = (await orderSheets(requestId)).find((s) => s.mockupCode === item.mockupCode && s.sheetNo === item.sheetNo);
  if (sheet?.mode === "sheet") return sheet.rows;
  return rowsForSizesOnly(sheet?.mode === "sizes" ? sheet.sizes : item.sizes);
}

/**
 * The parts of each order article (owner 2026-11-06): the patterns Admin saved on its product style (Front, Back,
 * Neck…), from the mockup article it is made from; else the parts the customer described on that mockup.
 */
export async function itemParts(requestId: string): Promise<Record<string, string[]>> {
  const items = await db().select({ id: requestItem.id, categoryId: requestItem.categoryId, neckStyle: requestItem.neckStyle, parts: requestItem.parts, sourceItemId: requestItem.sourceItemId })
    .from(requestItem).where(eq(requestItem.requestId, requestId));
  const srcIds = items.map((i) => i.sourceItemId).filter((x): x is string => !!x);
  const src = srcIds.length ? await db().select({ id: requestItem.id, categoryId: requestItem.categoryId, neckStyle: requestItem.neckStyle, parts: requestItem.parts })
    .from(requestItem).where(inArray(requestItem.id, srcIds)) : [];
  const of = (i: { sourceItemId: string | null } & (typeof src)[number]) => (i.sourceItemId ? src.find((s) => s.id === i.sourceItemId) ?? i : i);
  const products = await productsById([...new Set(items.map((i) => of({ ...i }).categoryId).filter((x): x is string => !!x))]);
  return Object.fromEntries(items.map((i) => {
    const a = of({ ...i });
    const saved = a.categoryId && a.neckStyle ? products.get(a.categoryId)?.parts[a.neckStyle] ?? [] : [];
    return [i.id, saved.length ? saved : a.parts.map((x) => x.name)];
  }));
}

/** Pieces in open shortfalls of an order (blocks re-reporting the same piece). */
export async function openPiecesOf(requestId: string) {
  return db().select({
    article: shortfall.article, size: shortfall.size, part: sql<string>`coalesce(${shortfallPiece.part}, ${shortfall.part})`, label: shortfallPiece.label, qty: shortfallPiece.qty,
    itemId: shortfall.itemId, rowNo: shortfallPiece.rowNo, code: shortfall.code,
  })
    .from(shortfallPiece).innerJoin(shortfall, eq(shortfall.id, shortfallPiece.shortfallId))
    .where(and(eq(shortfall.requestId, requestId), eq(shortfall.status, "open")));
}

export const shortfallPieces = (id: string) => db().select({ label: shortfallPiece.label, qty: shortfallPiece.qty, rowNo: shortfallPiece.rowNo, part: shortfallPiece.part }).from(shortfallPiece)
  .where(eq(shortfallPiece.shortfallId, id)).orderBy(asc(shortfallPiece.label));

/** Groups the report form offers: the sheet minus open shortfalls, or a shortfall's own pieces for a child. */
export async function reportGroups(requestId: string, a: { itemId: string; article: string; size: string; part: Part; parentId?: string | null }) {
  if (a.parentId) return groupsOf(await shortfallPieces(a.parentId));
  return availableGroups(pieceGroups(await itemRows(requestId, a.itemId), a.size, a.part), await openPiecesOf(requestId), a.article, a.size, a.part);
}

/** Open shortfalls of an order; Packing cannot dispatch while any is open. */
export async function openShortfallCount(requestId: string, q: Tx | ReturnType<typeof db> = db()): Promise<number> {
  // `q`: inside a sync group (spec 019) a shortfall reported a moment ago in the same transaction must count.
  const [r] = await q.select({ n: count() }).from(shortfall).where(and(eq(shortfall.requestId, requestId), eq(shortfall.status, "open")));
  return r?.n ?? 0;
}

/** Open shortfalls of an order with where they are, for the stage action box. */
export async function openShortfallsOf(requestId: string) {
  return db().select({ code: shortfall.code, at: shortfall.at, qty: shortfall.qty }).from(shortfall)
    .where(and(eq(shortfall.requestId, requestId), eq(shortfall.status, "open"))).orderBy(asc(shortfall.createdAt));
}

/**
 * Who a mistake can be put on (owner 2026-11-14): the active employees Admin added under that department
 * (Administration → Departments); Designing → its Filing team. Every worker is an employee, a login or not.
 */
export async function mistakeStaff(dept: Dept) {
  return db().select({ id: employee.id, name: employee.name }).from(employee)
    .where(and(eq(employee.active, true), eq(employee.stage, dept.toLowerCase()), dept === "Designing" ? eq(employee.team, "filing") : undefined))
    .orderBy(asc(employee.sortOrder), asc(employee.name));
}

const nameOf = async (id: string | null) => (id ? (await db().query.user.findFirst({ where: eq(user.id, id) }))?.name ?? null : null);

export type ReportArgs = {
  code: string; role: string; actorId: string;
  /** Report on a shortfall (child) instead of the order. */
  parentCode?: string | null;
  itemId: string; size: string; part: Part | ""; dept: Dept | ""; mistakeEmployeeId?: string | null;
  sendTo: SendTo | ""; pieces: Record<string, number>; plainQty: number;
  /** On a shortfall (owner 2026-11-18): the bad parts of each ticked piece; its other parts stay in the parent. */
  pieceParts?: Record<string, string>;
  /** A ready reason of the mistake department, or null with `reason` written ("Other", owner 2026-11-18). */
  reasonId?: string | null; reason: string;
  /** Piece by piece (owner 2026-11-06): the sheet rows ticked, each with its bad part; redone at the mistake department. */
  rows?: PickedRow[];
};

/**
 * Reports a shortfall (spec 008 US1): the user of the stage where the order — or, for a child, the parent shortfall —
 * is now. In one transaction: the shortfall, its pieces, both histories; a child takes its pieces from the parent.
 */
export async function reportShortfall(a: ReportArgs, opts: InTxOpts = {}): Promise<FlowResult & { code?: string; effects?: () => void }> {
  ringStaff(a.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await db().query.request.findFirst({ where: and(eq(request.code, a.code), eq(request.type, "order")) });
  if (!r) return { ok: false, error: "Request not found." };
  if (a.dept && !DEPTS.includes(a.dept)) return { ok: false, error: "Select whose mistake it was." };

  let parent: Sf | undefined;
  if (a.parentCode) {
    parent = await db().query.shortfall.findFirst({ where: and(eq(shortfall.code, a.parentCode), eq(shortfall.requestId, r.id)) });
    if (a.role === "admin" || !parent || parent.status !== "open" || parent.at !== a.role) return { ok: false, error: "This shortfall is not at your stage." };
  } else if (a.role === "admin") {
    // Admin reports on any order from Printing to Packing (owner 2026-11-18), at the stage it is at now.
    if (!isStage(r.at) || !adminReportsShortfalls(r.at)) return { ok: false, error: "Only an order from Printing to Packing can get a shortfall." };
  } else if (!isStage(r.at) || r.at !== a.role) return { ok: false, error: "This order is not at your stage." };
  const current = (a.role === "admin" ? r.at : a.role) as Stage;
  if (!(a.role === "admin" ? adminReportsShortfalls(current) : reportsShortfalls(current))) return { ok: false, error: "Shortfalls are not reported at this stage." };

  const item = await db().query.requestItem.findFirst({ where: and(eq(requestItem.id, parent?.itemId ?? a.itemId), eq(requestItem.requestId, r.id)) });
  if (!item && !parent) return { ok: false, error: "Choose the article." };
  const article = parent?.article ?? item!.categoryName;
  let size = parent?.size ?? normalizeSize(a.size);
  const byRow = !parent && !!a.rows;
  if (byRow && (!a.dept || !deptsUpTo(current).includes(a.dept))) return { ok: false, error: "Select whose mistake it was." };
  // Where it is redone follows from the mistake department (owner 2026-11-18), whatever the browser sent.
  if (a.dept) a = { ...a, sendTo: redoAt(a.dept) };
  let part = (parent?.part ?? a.part) as string;
  let v: { pieces: (SfPiece & { rowNo?: number | null; part?: string | null })[]; qty: number };
  // What a child takes of each parent piece, and the parts of it left in the parent.
  const taken: { label: string; qty: number; rest: string[] }[] = [];
  if (byRow) {
    const open = (await openPiecesOf(r.id)).filter((x) => x.itemId === item!.id && x.rowNo).map((x) => x.rowNo!);
    const w = validateRows(a.rows!, await itemRows(r.id, item!.id), open, (await itemParts(r.id))[item!.id] ?? []);
    if ("error" in w) return { ok: false, error: w.error };
    v = { pieces: w.pieces, qty: w.pieces.length };
    part = w.parts;
    size = w.sizes;

  } else {
    const groups = part ? await reportGroups(r.id, { itemId: item?.id ?? "", article, size, part: part as Part, parentId: parent?.id }) : [];
    const w = validateReport({ current, dept: a.dept, size, part: part as Part | "", sendTo: a.sendTo, pieces: a.pieces, plainQty: a.plainQty }, groups);
    if ("error" in w) return { ok: false, error: w.error };
    v = w;
    // A child keeps its pieces' rows and parts, so the order's preview still marks them. Only some parts of a
    // piece may be bad again (owner 2026-11-18, as on the order): those go in the child, the rest stay in the parent.
    if (parent) {
      const from = await shortfallPieces(parent.id);
      const listOf = (s: string | null | undefined) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);
      const pieces: (SfPiece & { rowNo: number | null; part: string | null })[] = [];
      for (const p of w.pieces) {
        const f = from.find((x) => x.label === p.label);
        const all = listOf(f?.part ?? splitPieceLabel(p.label).parts);
        const sent = a.pieceParts?.[p.label];
        const want = sent === undefined ? all : listOf(sent);
        if (all.length && (!want.length || want.some((x) => !all.includes(x)))) return { ok: false, error: SF_MSG.part };
        const chosen = all.filter((x) => want.includes(x));
        const rest = all.filter((x) => !chosen.includes(x));
        const own = chosen.join(", ");
        pieces.push(rest.length
          ? { label: relabelParts(p.label, own), qty: p.qty, rowNo: f?.rowNo ?? null, part: own }
          : { ...p, rowNo: f?.rowNo ?? null, part: f?.part ?? null });
        taken.push({ label: p.label, qty: p.qty, rest });
      }
      v = { ...w, pieces };
      // The child's part line: only the parts it took, in the parent's order.
      if (taken.some((t) => t.rest.length)) {
        const named = listOf(parent.part).filter((x) => pieces.some((q) => listOf(q.part ?? splitPieceLabel(q.label).parts).includes(x)));
        if (named.length) part = named.join(", ");
      }
    }
  }

  let mistakeName: string | null = null;
  // The person is required (owner 2026-11-14).
  if (!a.mistakeEmployeeId) return { ok: false, error: "Choose the person whose mistake it was." };
  {
    const ok = (await mistakeStaff(a.dept as Dept)).find((u) => u.id === a.mistakeEmployeeId);
    // Spec 019 (FR-025): a person removed from the list while the device was offline is accepted as they were.
    const was = !ok && opts.offline ? await db().query.user.findFirst({ where: eq(user.id, a.mistakeEmployeeId) }) : null;
    if (!ok && !was) return { ok: false, error: "Choose a person from that department." };
    mistakeName = ok?.name ?? was!.name;
  }

  const sendTo = a.sendTo as SendTo;
  const at = startHolder(sendTo);
  const detail = `${v.qty} pcs · ${article} ${size} ${part} · mistake: ${a.dept}${mistakeName ? ` (${mistakeName})` : ""}`;
  // A ready reason of that department (its text is kept), or the user's own words (owner 2026-11-18).
  let reasonId: string | null = null;
  let reason = a.reason.trim();
  if (a.reasonId) {
    const hit = await db().query.shortfallReason.findFirst({
      // Spec 019 (FR-025): a reason switched off while the device was offline is accepted with its words.
      where: and(eq(shortfallReason.id, a.reasonId), eq(shortfallReason.dept, a.dept as Dept), opts.offline ? undefined : eq(shortfallReason.active, true)),
    });
    if (!hit) return { ok: false, error: "That reason is no longer in the list. Choose another." };
    reasonId = hit.id; reason = hit.text;
  }
  if (!reason) return { ok: false, error: "Choose a reason, or Other and write it." };
  const note = reason;
  const body = async (tx: Tx) => {
    // Numbered after its order (owner 2026-11-06): OR-1001-1-S1, S2… Confirmation entries (-C1…) are numbered apart
    // (spec 016). The order row is locked first, so two reports at once get the next numbers in turn (owner 2026-11-21).
    await tx.select({ id: request.id }).from(request).where(eq(request.id, r.id)).for("update");
    const code = await nextEntryCode(tx, r.id, r.code, "S");
    if (parent) {
      const had = await tx.select({ label: shortfallPiece.label, qty: shortfallPiece.qty, rowNo: shortfallPiece.rowNo, part: shortfallPiece.part }).from(shortfallPiece)
        .where(eq(shortfallPiece.shortfallId, parent.id));
      // The parent keeps the pieces not taken, and the parts the child did not take (owner 2026-11-18).
      const keep = new Map<string, { label: string; qty: number; rowNo: number | null; part: string | null }>();
      const add = (x: { label: string; qty: number; rowNo: number | null; part: string | null }) => {
        const o = keep.get(x.label);
        keep.set(x.label, o ? { ...o, qty: o.qty + x.qty } : x);
      };
      for (const h of had) {
        const t = taken.find((x) => x.label === h.label);
        if (!t) { add(h); continue; }
        if (h.qty > t.qty) add({ ...h, qty: h.qty - t.qty });
        if (t.rest.length) add({ label: relabelParts(h.label, t.rest.join(", ")), qty: t.qty, rowNo: h.rowNo, part: t.rest.join(", ") });
      }
      const left = [...keep.values()];
      const kept = left.reduce((x, p) => x + p.qty, 0);
      const listOf = (s: string | null | undefined) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);
      const parentPart = listOf(parent.part).filter((x) => left.some((q) => listOf(q.part ?? splitPieceLabel(q.label).parts).includes(x))).join(", ");
      const upd = await tx.update(shortfall).set(kept ? { qty: kept, ...(parentPart && taken.some((t) => t.rest.length) ? { part: parentPart } : {}) } : { qty: 0, status: "moved", closedAt: new Date() })
        .where(and(eq(shortfall.id, parent.id), eq(shortfall.status, "open"), eq(shortfall.at, parent.at), eq(shortfall.qty, parent.qty)))
        .returning({ id: shortfall.id });
      if (!upd.length) return { ok: false, error: SF_MOVED } as const;
      await tx.delete(shortfallPiece).where(eq(shortfallPiece.shortfallId, parent.id));
      if (left.length) await tx.insert(shortfallPiece).values(left.map((p) => ({ shortfallId: parent.id, ...p })));
      await tx.insert(shortfallHistory).values({
        shortfallId: parent.id, fromLabel: holderName(current), toLabel: holderName(sendTo), actorId: a.actorId,
        action: kept ? `${v.qty} pcs moved to ${code}` : `Moved to ${code}`, note,
        kind: "moved", data: kept ? { code, qty: v.qty } : { code },
      });
    } else {
      const still = await tx.select({ id: request.id }).from(request).where(and(eq(request.id, r.id), eq(request.at, r.at)));
      if (!still.length) return { ok: false, error: "This order was moved by someone else. Refresh and try again." } as const;
      // At Packing only pieces not shipped (and not in a shortfall) yet (owner 2026-11-18).
      if (current === "packing") {
        const ready = await readyPiecesLocked(tx, r.id);
        if (v.qty > ready) return { ok: false, error: ready ? `Only ${ready} pieces are not shipped yet. Select ${ready} or less.` : "Every piece of this order is shipped or already in a shortfall." } as const;
      }
    }
    const [sf] = await tx.insert(shortfall).values({
      code, requestId: r.id, parentId: parent?.id ?? null, itemId: item?.id ?? null, article, size, part, qty: v.qty,
      foundAt: current, at, mistakeDept: a.dept, mistakeUserId: null, mistakeName,
      designerId: sendTo === "designing" ? r.designerId : null, reason, reasonId,
    }).returning({ id: shortfall.id });
    await tx.insert(shortfallPiece).values(v.pieces.map((p) => ({ shortfallId: sf.id, ...p })));
    await tx.insert(shortfallHistory).values({
      shortfallId: sf.id, fromLabel: holderName(current), toLabel: holderName(sendTo), action: "Shortfall reported",
      note: [detail, parent ? `from ${parent.code}` : "", note].filter(Boolean).join(" · "), actorId: a.actorId, kind: "reported",
    });
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, fromLabel: holderName(current), toLabel: holderName(sendTo), kind: "shortfall_reported", action: `Shortfall ${code}`,
      note: [detail, parent ? `from ${parent.code}` : "", reason].filter(Boolean).join(" · "), rev: r.rev, actorId: a.actorId,
    }));
    return { ok: true, code } as const;
  };
  // Spec 019: inside a device's sync group the caller's transaction is used and the bell rings after it commits.
  const res = opts.tx ? await body(opts.tx) : await withTx(body);
  // Admin sees every new shortfall (owner 2026-11-28).
  if (res.ok && opts.tx) return { ...res, effects: ringAdmin };
  if (res.ok) ringAdmin();
  return res;
}

/** Adds pieces into a shortfall (a child merging back into its parent). */
async function addPieces(tx: Tx, id: string, pieces: SfPiece[]) {
  ringStaff(id); // Offline copies of the accounts this order shows to are saved again (after the response).
  const have = await tx.select().from(shortfallPiece).where(eq(shortfallPiece.shortfallId, id));
  for (const p of pieces) {
    const hit = have.find((h) => h.label === p.label);
    if (hit) await tx.update(shortfallPiece).set({ qty: hit.qty + p.qty }).where(eq(shortfallPiece.id, hit.id));
    else await tx.insert(shortfallPiece).values({ shortfallId: id, ...p });
  }
}

/**
 * Merges every open shortfall of the order that now stands where its open parent or the order is (prototype
 * `tryMerge`). Newest first, so a child folds into its parent before the parent merges into the order.
 */
export async function mergeArrivals(tx: Tx, requestId: string, actorId: string | null) {
  ringStaff(requestId); // Offline copies of the accounts this order shows to are saved again (after the response).
  const [o] = await tx.select({ at: request.at, rev: request.rev, code: request.code }).from(request).where(eq(request.id, requestId));
  const open = await tx.select().from(shortfall).where(and(eq(shortfall.requestId, requestId), eq(shortfall.status, "open"))).orderBy(desc(shortfall.createdAt));
  const merged = new Set<string>();
  for (const sf of open) {
    const parent = sf.parentId ? open.find((p) => p.id === sf.parentId && !merged.has(p.id)) : undefined;
    const target = mergeTarget(sf.at as SfHolder, (parent?.at as SfHolder) ?? null, o.at);
    if (!target) continue;
    merged.add(sf.id);
    const where = holderName(sf.at as SfHolder);
    await tx.update(shortfall).set({ status: "merged", closedAt: new Date() }).where(eq(shortfall.id, sf.id));
    if (target === "parent" && parent) {
      await addPieces(tx, parent.id, await tx.select({ label: shortfallPiece.label, qty: shortfallPiece.qty }).from(shortfallPiece).where(eq(shortfallPiece.shortfallId, sf.id)));
      await tx.update(shortfall).set({ qty: sql`${shortfall.qty} + ${sf.qty}` }).where(eq(shortfall.id, parent.id));
      parent.qty += sf.qty;
      await tx.insert(shortfallHistory).values([
        { shortfallId: sf.id, fromLabel: where, toLabel: where, action: `Merged with ${parent.code}`, actorId, kind: "merged", data: { code: parent.code } },
        { shortfallId: parent.id, fromLabel: where, toLabel: where, action: `Shortfall ${sf.code} merged`, note: `${sf.qty} pcs back`, actorId, kind: "child_merged", data: { code: sf.code } },
      ]);
      await tx.insert(requestHistory).values(withKinds({ requestId, fromLabel: where, toLabel: where, kind: "shortfall_merged", action: `Shortfall ${sf.code} merged into ${parent.code}`, note: `${sf.qty} pcs`, rev: o.rev, actorId }));
    } else {
      await tx.insert(shortfallHistory).values({ shortfallId: sf.id, fromLabel: where, toLabel: where, action: `Merged with ${o.code}`, actorId, kind: "merged", data: { code: o.code } });
      // A confirmation entry is never called a shortfall (owner 2026-11-21).
      await tx.insert(requestHistory).values(withKinds({ requestId, fromLabel: where, toLabel: where, kind: "shortfall_merged",
        action: `${isCfEntry(sf.code) ? "Confirmation" : "Shortfall"} ${sf.code} merged`, note: `${sf.qty} pcs back in the order`, rev: o.rev, actorId }));
    }
  }
}

/**
 * One move of a shortfall (spec 008 US2): assign / approve / back (Filing Incharge), fix (assigned Filing Designer),
 * next (stage user), cancel (Admin, note required). Moves only if nobody moved it meanwhile; merges on arrival.
 */
/**
 * Where a shortfall's fixed files go on the office server (owner 2026-11-18, the same flow as an order's print files):
 * inside its order's folder, "…\<order> - <title>\shortfalls\<code>".
 */
export async function sfShare(sf: { code: string; requestId: string }): Promise<{ req: ShareRequest; folder: string[]; prefix: string } | null> {
  const [r] = await db().select({ code: request.code, title: request.title, customer: schema.customer.clubName, designer: user.name })
    .from(request).innerJoin(schema.customer, eq(schema.customer.id, request.customerId)).leftJoin(user, eq(user.id, request.designerId))
    .where(eq(request.id, sf.requestId));
  if (!r) return null;
  const req: ShareRequest = { department: "filing", designer: r.designer ?? "Designer", customer: r.customer, code: r.code, title: r.title };
  const folder = ["shortfalls", safeSegment(sf.code)];
  return { req, folder, prefix: [PORTAL_DIR, ...shareFolder(req), ...folder].join("/") + "/" };
}

/** The route the order's article went to production by (Printing unless it was sent straight to Cutting). */
export async function shortfallRoute(shortfallId: string): Promise<"printing" | "cutting"> {
  const [it] = await db().select({ route: requestItem.route }).from(shortfall)
    .innerJoin(requestItem, eq(requestItem.id, shortfall.itemId)).where(eq(shortfall.id, shortfallId));
  return it?.route === "cutting" ? "cutting" : "printing";
}

export async function moveShortfall(a: { code: string; action: SfAction; actor: SfActor; designerId?: string | null; note: string; files?: DraftFile[]; machine?: string | null;
  /** "File fixed": who checks it (owner 2026-11-21: as on an order), the Incharge straight when not given. */
  checkTo?: SfCheckTo;
  /** Printing's / Transfer's form for "next" there (owner 2026-11-18: the same forms as an order). */
  print?: PrintRunData; transfer?: TransferRunData }, opts: InTxOpts = {}): Promise<FlowResult & { effects?: () => void }> {
  ringStaff(a.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const sf = await db().query.shortfall.findFirst({ where: eq(shortfall.code, a.code) });
  if (!sf) return { ok: false, error: "Shortfall not found." };
  const waiting = sf.kind === "confirmation"
    && !!(await db().select({ id: schema.confirmation.id }).from(schema.confirmation)
      .where(and(eq(schema.confirmation.shortfallId, sf.id), eq(schema.confirmation.status, "open"))).limit(1)).length;
  if (!sfActionsFor(a.actor, { at: sf.at as SfHolder, status: sf.status, fixed: sf.fixed, designerId: sf.designerId, waiting, checkerId: sf.checkerId }).includes(a.action)) {
    return { ok: false, error: SF_MOVED };
  }
  const note = a.note.trim();
  const from = sf.at as SfHolder;
  const designer = await nameOf(sf.designerId);
  let set: Partial<Sf> = {};
  let action: string;
  // Typed history (owner 2026-11-17): the row's fixed code and facts, next to its text.
  let kind: SfHistoryKind;
  let data: SfHistoryData = {};
  let to: SfHolder = from;
  // "File fixed" sets the order's own machine (owner 2026-11-18: the same field as the order, not one of its own).
  let orderMachine: string | null | undefined;
  // The designer picked to check the fix, for the history line ("Filing Checker · Sana").
  let checkedBy: string | null = null;
  switch (a.action) {
    case "assign": {
      const d = a.designerId ? await db().query.user.findFirst({ where: eq(user.id, a.designerId) }) : null;
      if (!d || d.kind !== "staff" || d.status !== "active" || d.department !== "filing" || !d.roles.includes("designer")) {
        return { ok: false, error: "Choose an active Filing Designer." };
      }
      to = "designer"; set = { at: to, designerId: d.id, fixed: false }; action = `Assigned to ${d.name}`; kind = "assigned";
      break;
    }
    case "fix": {
      // The fixed files go with it (owner 2026-11-18), on the office server like an order's print files, so Printing
      // downloads and redoes from them; a new fix replaces the old ones.
      const files = a.files ?? [];
      if (!files.length) return { ok: false, error: "Upload the fixed files first." };
      const where = await sfShare(sf);
      if (!where || files.some((f) => f.provider !== "share" || !f.key.startsWith(where.prefix))) {
        return { ok: false, error: "A file is not in this shortfall's folder. Upload it again." };
      }
      // The print machine (optional, owner 2026-11-18), one of Admin's active machines.
      orderMachine = a.machine?.trim() || null;
      if (orderMachine && !(await activeMachineNames()).includes(orderMachine)) return { ok: false, error: "Choose a machine from the list." };
      // Checked first, as an order's files (owner 2026-11-21): a Filing Checker, a Filing Designer picked to check (not
      // the one who fixed it), or straight to the Incharge.
      const ct = a.checkTo ?? "incharge";
      let checkerId: string | null = null;
      if (typeof ct === "object") {
        const c = await db().query.user.findFirst({ where: eq(user.id, ct.id) });
        if (!c || c.kind !== "staff" || c.status !== "active" || c.department !== "filing" || !c.roles.includes("designer") || c.id === a.actor.userId) {
          return { ok: false, error: "Choose another active Filing Designer to check it." };
        }
        checkerId = c.id;
        checkedBy = c.name;
      }
      to = ct === "incharge" ? "incharge" : "checker";
      set = { at: to, fixed: true, fixFiles: files, checkerId }; action = "File fixed"; kind = "file_fixed"; data = { files: files.length };
      break;
    }
    case "checked": to = "incharge"; set = { at: to, checkerId: null }; action = "Checked"; kind = "checked"; break;
    case "back": to = "designer"; set = { at: to, fixed: false, checkerId: null }; action = "Sent back"; kind = "sent_back"; break;
    case "approve": {
      // The Incharge may change the machine too (owner 2026-11-18), as on an order; it is the order's machine.
      if (a.machine !== undefined) {
        orderMachine = a.machine?.trim() || null;
        if (orderMachine && !(await activeMachineNames()).includes(orderMachine)) return { ok: false, error: "Choose a machine from the list." };
      }
      // The order article's own route (owner 2026-11-18): a part sent straight to Cutting skips Printing again.
      to = (await shortfallRoute(sf.id)) === "cutting" ? "cutting" : nextSfHolder(from); set = { at: to, fixed: false }; action = "Approved by Incharge"; kind = "approved_by_incharge";
      break;
    }
    case "next": to = nextSfHolder(from); set = { at: to }; action = `${holderName(from)} completed`; kind = "stage_completed"; data = { stage: from }; break;
    case "cancel": {
      const err = validateCancel(note);
      if (err) return { ok: false, error: err };
      set = { status: "cancelled", closedAt: new Date() }; action = "Cancelled"; kind = "cancelled";
      break;
    }
  }
  const toDesigner = a.action === "assign" ? await nameOf(set.designerId ?? null) : designer;
  const body = async (tx: Tx) => {
    const moved = await tx.update(shortfall).set(set)
      .where(and(eq(shortfall.id, sf.id), eq(shortfall.status, "open"), eq(shortfall.at, sf.at), eq(shortfall.fixed, sf.fixed)))
      .returning({ id: shortfall.id });
    if (!moved.length) return { ok: false, error: SF_MOVED } as const;
    if (orderMachine !== undefined) await tx.update(request).set({ machine: orderMachine }).where(eq(request.id, sf.requestId));
    // The shortfall's own redo run, kept apart from the order's (owner 2026-11-18).
    if (a.action === "next" && a.print) {
      await tx.insert(schema.printRun).values({ requestId: sf.requestId, shortfallId: sf.id, ...a.print, printSize: a.print.printSize || null, actorId: a.actor.userId });
    }
    if (a.action === "next" && a.transfer) {
      await tx.insert(schema.transferRun).values({ requestId: sf.requestId, shortfallId: sf.id, ...a.transfer, actorId: a.actor.userId });
    }
    const fromLabel = holderName(from, designer);
    const toLabel = a.action === "cancel" ? "Cancelled" : to === "checker" && checkedBy ? `Filing Checker · ${checkedBy}` : holderName(to, toDesigner);
    await tx.insert(shortfallHistory).values({ shortfallId: sf.id, fromLabel, toLabel, action, note, actorId: a.actor.userId, kind, data });
    if (a.action === "cancel") {
      const [o] = await tx.select({ rev: request.rev }).from(request).where(eq(request.id, sf.requestId));
      await tx.insert(requestHistory).values(withKinds({ requestId: sf.requestId, fromLabel, toLabel, kind: "shortfall_cancelled", action: `Shortfall ${sf.code} cancelled`, note, rev: o.rev, actorId: a.actor.userId }));
    }
    if (a.action === "next" || a.action === "approve") await mergeArrivals(tx, sf.requestId, a.actor.userId);
    return { ok: true } as const;
  };
  const res = opts.tx ? await body(opts.tx) : await withTx(body);
  const effects = () => {
    // Spec 018: a redo through Printing / Transfer / Cutting saves its own paper / fabric.
    if (a.action === "next" && LOCK_STAGES.includes(from)) lockLater(sf.requestId);
    // Admin sees every shortfall move (owner 2026-11-28).
    ringAdmin();
  };
  // Spec 019: inside a device's sync group the effects run after the caller's transaction commits.
  if (res.ok && opts.tx) return { ...res, effects };
  if (res.ok) effects();
  return res;
}

/** Which shortfalls a list shows: Admin all (any status); others the open ones where they are now. */
/** `done`: shortfalls this stage finished and passed on (its Completed page, owner 2026-11-13), whatever they are now. */
/** `cf` (spec 016): the confirmation entries (answered) at this Designing holder, for the Confirmations page. */
/**
 * `checkerId`: fixes a Filing Designer was picked to check; `checkerPool`: the ones for any Filing Checker (owner
 * 2026-11-21, as on an order).
 */
export type SfFilter = { all: true } | { at: SfHolder; designerId?: string; cf?: boolean; checkerId?: string; checkerPool?: boolean } | { done: Stage };

// Spec 016: Admin's Shortfalls page and the Designing lists are mistakes only (owner 2026-11-19: a confirmation is never
// called a shortfall); the Confirmations page (`cf`) gets the answered entries; the stages get both, tagged.
const sfWhere = (f: SfFilter, openOnly = false) => "all" in f
  ? and(mistakeOnly, openOnly ? eq(shortfall.status, "open") : undefined)
  : "done" in f
    ? sql`exists (select 1 from ${shortfallHistory} h where h.shortfall_id = ${shortfall.id} and h.kind = 'stage_completed' and h.data->>'stage' = ${f.done})`
    : and(eq(shortfall.status, "open"), eq(shortfall.at, f.at), f.designerId ? eq(shortfall.designerId, f.designerId) : undefined,
      "checkerId" in f && f.checkerId ? eq(shortfall.checkerId, f.checkerId) : "checkerPool" in f && f.checkerPool ? isNull(shortfall.checkerId) : undefined,
      f.at === "incharge" || f.at === "designer"
        ? ("cf" in f && f.cf ? and(eq(shortfall.kind, "confirmation"), sql`not ${waitingSql}`) : mistakeOnly)
        // The Checker's (owner 2026-11-21): shortfalls and confirmation entries apart, never one called the other.
        : f.at === "checker" ? ("cf" in f && f.cf ? eq(shortfall.kind, "confirmation") : mistakeOnly) : undefined);

/** Open shortfalls a list has (sidebar counts). */
export async function countShortfalls(f: SfFilter) {
  const [r] = await db().select({ n: count() }).from(shortfall).where(sfWhere(f, true));
  return r?.n ?? 0;
}

export type SfRow = {
  id: string; code: string; requestId: string; orderCode: string; customer: string; article: string; size: string; part: string; qty: number;
  foundAt: string; at: SfHolder; mistakeDept: string; mistakeName: string | null; designer: string | null; designerId: string | null;
  /** At "checker": the designer picked to check it, or null for any Filing Checker (owner 2026-11-21). */
  checkerId: string | null;
  fixed: boolean; status: "open" | "merged" | "cancelled" | "moved"; note: string; reason: string; fixFiles: DraftFile[];
  /** The order's print machine (owner 2026-11-18: the designer sets it with the fixed files, as on the order). */
  machine: string | null; createdAt: Date; pieces: SfPiece[];
  /** Its order is a sample (spec 020): no test print, so Transfer is not asked "Test print checked". */
  sample: boolean;
  /** A moved shortfall: the child that took its last pieces (owner 2026-11-18: "Moved to …-S2"). */
  movedTo: string | null;
};

/** Shortfalls a list loads at a time (owner 2026-11-18: 50, like the orders). */
export const SF_PAGE = 50;
/** Admin's chips (Open / Merged / All); search on shortfall #, order #, customer, category. */
export type SfPageInput = { status?: "open" | "merged" | "all"; q?: string; offset?: number };
export type SfPage = { rows: SfRow[]; total: number; open: number };

const sfPageWhere = (f: SfFilter, p: SfPageInput, code?: string) => {
  const q = p.q?.trim();
  return and(
    sfWhere(f),
    p.status === "open" || p.status === "merged" ? eq(shortfall.status, p.status) : undefined,
    searchWhere(q, { codes: [shortfall.code, request.code], prefixes: ["SF", "OR"], text: [schema.customer.clubName, shortfall.article] }),
    code ? eq(shortfall.code, code) : undefined,
  );
};

/** One page of a list (newest first), how many match, and how many of the list are open (Admin's Open chip). */
export async function listShortfallPage(f: SfFilter, p: SfPageInput = {}): Promise<SfPage> {
  const [rows, [t], [o]] = await Promise.all([
    listShortfalls(f, p, SF_PAGE),
    db().select({ n: count() }).from(shortfall).innerJoin(request, eq(request.id, shortfall.requestId))
      .innerJoin(schema.customer, eq(schema.customer.id, request.customerId)).where(sfPageWhere(f, p)),
    db().select({ n: count() }).from(shortfall).where(sfWhere(f, true)),
  ]);
  return { rows, total: t?.n ?? 0, open: o?.n ?? 0 };
}

/** One shortfall of a list, by its code (its side panel), without loading the list. */
export async function shortfallOfList(f: SfFilter, code: string): Promise<SfRow | null> {
  return (await listShortfalls(f, {}, 1, code))[0] ?? null;
}

/** Rows for a shortfall list (prototype `sfws`), newest first, with their pieces: `limit` from `p.offset`, or all. */
export async function listShortfalls(f: SfFilter, p: SfPageInput = {}, limit?: number, code?: string): Promise<SfRow[]> {
  const rows = await db().select({
    id: shortfall.id, code: shortfall.code, requestId: shortfall.requestId, orderCode: request.code, customer: schema.customer.clubName, article: shortfall.article,
    size: shortfall.size, part: shortfall.part, qty: shortfall.qty, foundAt: shortfall.foundAt, at: shortfall.at,
    mistakeDept: shortfall.mistakeDept, mistakeName: shortfall.mistakeName, designer: user.name, designerId: shortfall.designerId, checkerId: shortfall.checkerId,
    fixed: shortfall.fixed, status: shortfall.status, note: shortfall.note, reason: shortfall.reason, fixFiles: shortfall.fixFiles, machine: request.machine, sample: request.sample, createdAt: shortfall.createdAt,
    // From the parent link, not the history text: the newest child took the last pieces when the parent closed as moved.
    movedTo: sql<string | null>`case when ${shortfall.status} = 'moved' then (select c.code from shortfall c
      where c.parent_id = ${shortfall.id} order by c.created_at desc limit 1) end`,
  }).from(shortfall).innerJoin(request, eq(request.id, shortfall.requestId))
    .innerJoin(schema.customer, eq(schema.customer.id, request.customerId))
    .leftJoin(user, eq(user.id, shortfall.designerId))
    .where(sfPageWhere(f, p, code)).orderBy(desc(shortfall.createdAt), desc(shortfall.id))
    .limit(limit ?? 100000).offset(limit ? p.offset ?? 0 : 0);
  if (!rows.length) return [];
  const pieces = await db().select({ shortfallId: shortfallPiece.shortfallId, label: shortfallPiece.label, qty: shortfallPiece.qty })
    .from(shortfallPiece).where(inArray(shortfallPiece.shortfallId, rows.map((r) => r.id))).orderBy(asc(shortfallPiece.label));
  return rows.map((r) => ({ ...r, at: r.at as SfHolder, pieces: pieces.filter((p) => p.shortfallId === r.id).map(({ label, qty }) => ({ label, qty })) }));
}

/** A shortfall's history, newest first. */
export const shortfallHistoryOf = (id: string) => db().select({
  id: shortfallHistory.id, at: shortfallHistory.at, fromLabel: shortfallHistory.fromLabel, toLabel: shortfallHistory.toLabel,
  action: shortfallHistory.action, note: shortfallHistory.note,
}).from(shortfallHistory).where(eq(shortfallHistory.shortfallId, id)).orderBy(desc(shortfallHistory.at));

/** Shortfalls of one order for its detail (prototype `orderSFSection`): every one except cancelled. */
export async function orderShortfalls(requestId: string) {
  return db().select({
    code: shortfall.code, article: shortfall.article, size: shortfall.size, part: shortfall.part, qty: shortfall.qty, itemId: shortfall.itemId,
    closedAt: shortfall.closedAt,
    mistakeDept: shortfall.mistakeDept, mistakeName: shortfall.mistakeName, at: shortfall.at, status: shortfall.status, designer: user.name,
    // Each piece on its own (owner 2026-11-13: shown as a table, not one joined line).
    pieces: sql<{ label: string; qty: number; part: string | null }[]>`(select coalesce(json_agg(json_build_object('label', ${shortfallPiece.label}, 'qty', ${shortfallPiece.qty}, 'part', ${shortfallPiece.part}) order by ${shortfallPiece.label}), '[]'::json) from ${shortfallPiece} where ${shortfallPiece.shortfallId} = ${shortfall.id})`,
  }).from(shortfall).leftJoin(user, eq(user.id, shortfall.designerId))
    .where(and(eq(shortfall.requestId, requestId), sql`${shortfall.status} <> 'cancelled'`)).orderBy(asc(shortfall.createdAt));
}

/** Pieces of an order in open shortfalls, by article (owner 2026-11-06): struck in the order's sheet preview. */
export async function shortfallRowsOf(requestId: string): Promise<Record<string, { rowNo: number; code: string }[]>> {
  const out: Record<string, { rowNo: number; code: string }[]> = {};
  for (const p of await openPiecesOf(requestId)) if (p.itemId && p.rowNo) (out[p.itemId] ??= []).push({ rowNo: p.rowNo, code: p.code });
  return out;
}

/** Admin bars (prototype `faultBars`): pieces by mistake department and by person, all time, cancelled left out. */
export async function faultStats() {
  const rows = await db().select({ dept: shortfall.mistakeDept, name: shortfall.mistakeName, qty: sql<number>`sum(${shortfall.qty})::int` })
    .from(shortfall).where(and(mistakeOnly, sql`${shortfall.status} <> 'cancelled'`))
    .groupBy(shortfall.mistakeDept, shortfall.mistakeName);
  const byDept = Object.fromEntries(DEPTS.map((d) => [d, rows.filter((r) => r.dept === d).reduce((a, r) => a + r.qty, 0)])) as Record<Dept, number>;
  const byPerson = new Map<string, number>();
  for (const r of rows) if (r.name) byPerson.set(`${r.name} · ${r.dept}`, (byPerson.get(`${r.name} · ${r.dept}`) ?? 0) + r.qty);
  return { byDept, byPerson: [...byPerson.entries()].sort((a, b) => b[1] - a[1]) };
}
