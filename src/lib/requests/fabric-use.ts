import { and, asc, desc, eq, inArray, ne, or, sql, type SQL } from "drizzle-orm";
import { after } from "next/server";
import { alias } from "drizzle-orm/pg-core";
import { db, schema } from "@/lib/db/client";
import { codeTokens, FABRIC_MARGIN, fabricRows, fabricTiles, gsmOfText, type FabricLine, type FabricRedo, type FabricRow, type FabricTile } from "@/lib/domain/fabric-use";
import { hasGaps, settleMaterial, sizesDiff, type Fetch, type Material } from "@/lib/domain/material-lock";
import { withKinds } from "@/lib/domain/history-kind";
import { orderPanels, paperMetres, paperRow, paperTotal, printedMetres, redoPanels, rollWidthOf, round2, type OrderPaper, type PaperByWidth, type PaperTotal, type PaperUsed, type Panel } from "@/lib/domain/paper-layout";
import { ringStaff } from "@/lib/realtime/staff-ring";

const { request, requestItem, customer, style, panelSize, fabric, shortfall, shortfallHistory, requestHistory, printRun, paperSize, orderMaterial } = schema;


/** One order part for the Fabric use search (spec 017): what the calculator needs (the fixed margin is applied by fabricRows). */
export type FabricUseOrder = {
  id: string; code: string; customer: string; customerId: string; title: string; date: string;
  /** The fabric as the order keeps it ("Polyzone 160 GSM") and its GSM. */
  fabric: string; gsm: number | null;
  /** Through Transfer (Cutting for a line straight to Cutting): its fabric is used. */
  consumed: boolean;
  /** When it first went through Transfer / Cutting (ISO): the day its fabric was used (owner 2026-11-25). */
  usedAt: string | null;
  /** When it first went through Printing (ISO): from then its paper is used, its fabric not until Transfer (owner 2026-11-25). */
  printedAt: string | null;
  /** Where it is now (stage key). */
  at: string;
  style: string;
  lines: FabricLine[];
  redos: FabricRedo[];
  paper: OrderPaper;
  /** Spec 018: when its sizes were copied from the style (ISO), null while they follow the style. */
  lockedAt: string | null;
  /** Locked with some size / panel with no width / height: Admin can fetch them from the style. */
  gaps: boolean;
  /** Its own fabric saved at Transfer / Cutting (spec 018). */
  frozenKg?: number;
};

/** The roll widths in Administration → Printing's paper sizes ("64X400" → 64), narrowest first. */
async function rollWidths(): Promise<number[]> {
  const sizes = await db().selectDistinct({ name: paperSize.name }).from(paperSize);
  return [...new Set(sizes.map((x) => rollWidthOf(x.name)).filter((x): x is number => x !== null))].sort((a, b) => a - b);
}

const byWidth = (panels: Panel[], widths: number[]): PaperByWidth =>
  Object.fromEntries(widths.map((w) => [w, paperMetres(panels, w)]));

/** Stages at or after Transfer: a shortfall found there wasted the fabric the first time (owner 2026-11-24). */
const AFTER_TRANSFER = ["transfer", "cutting", "received", "stitching", "finishing", "packing", "shipment"] as const;

// Written out with their table names: in a select Drizzle prints a bare "id", which inside a subquery means the
// subquery's own table.
const USED = sql`exists (select 1 from ${requestHistory} h where h.request_id = "request"."id" and h.kind = 'stage_completed' and h.data->>'stage' in ('transfer', 'cutting'))`;
const USED_ON = sql`(select (min(h.at) at time zone 'Asia/Karachi')::date from ${requestHistory} h where h.request_id = "request"."id" and h.kind = 'stage_completed' and h.data->>'stage' in ('transfer', 'cutting'))`;
/** Through Printing: its paper is used (owner 2026-11-25), and the day it was. */
const PRINTED = sql`exists (select 1 from ${requestHistory} h where h.request_id = "request"."id" and h.kind = 'stage_completed' and h.data->>'stage' = 'printing')`;
const PRINTED_ON = sql`(select (min(h.at) at time zone 'Asia/Karachi')::date from ${requestHistory} h where h.request_id = "request"."id" and h.kind = 'stage_completed' and h.data->>'stage' = 'printing')`;
/** A shortfall found at Transfer or later, still open and not through Transfer / Cutting again: it needs fabric. */
const WAITING_SHORTFALL = sql`exists (select 1 from ${shortfall} s where s.request_id = "request"."id" and s.kind = 'shortfall' and s.status = 'open'
  and s.found_at in (${sql.join(AFTER_TRANSFER.map((x) => sql`${x}`), sql`, `)})
  and not exists (select 1 from ${shortfallHistory} sh where sh.shortfall_id = s.id and sh.kind = 'stage_completed' and sh.data->>'stage' in ('transfer', 'cutting')))`;

/**
 * Order parts for Fabric use (spec 017), newest first, not cancelled or on hold, matching `where`: with its style's
 * panels and widths / heights (inches), its fabric's GSM, whether its fabric is used (through Transfer, or Cutting
 * for a line straight to Cutting) and when, and the shortfalls found at Transfer or later: redone (through Transfer /
 * Cutting again) or still waiting for it (owner 2026-11-25: they need new fabric).
 */
async function loadOrders(where: SQL | undefined, fetch?: Fetch): Promise<FabricUseOrder[]> {
  const src = alias(requestItem, "src");
  const rows = await db().select({
    id: request.id, code: request.code, title: request.title, at: request.at, date: request.submittedAt,
    customerId: request.customerId, customer: customer.clubName,
    fabric: requestItem.fabric, sizes: requestItem.sizes,
    categoryId: sql<string | null>`coalesce(${requestItem.categoryId}, ${src.categoryId})`,
    styleName: sql<string | null>`coalesce(${requestItem.neckStyle}, ${src.neckStyle})`,
  }).from(request)
    .innerJoin(customer, eq(customer.id, request.customerId))
    .innerJoin(requestItem, eq(requestItem.requestId, request.id))
    .leftJoin(src, eq(src.id, requestItem.sourceItemId))
    .where(and(eq(request.type, "order"), ne(request.at, "cancelled"), ne(request.at, "hold"), where))
    .orderBy(desc(request.submittedAt), asc(requestItem.position));
  if (!rows.length) return [];
  const ids = [...new Set(rows.map((r) => r.id))];

  // When each part first went through Transfer / Cutting: from then its fabric is used.
  const used = new Map((await db().select({ id: requestHistory.requestId, at: sql<Date>`min(${requestHistory.at})` }).from(requestHistory)
    .where(and(inArray(requestHistory.requestId, ids), eq(requestHistory.kind, "stage_completed"), sql`${requestHistory.data}->>'stage' in ('transfer', 'cutting')`))
    .groupBy(requestHistory.requestId)).map((x) => [x.id, new Date(x.at).toISOString()]));
  const printed = new Map((await db().select({ id: requestHistory.requestId, at: sql<Date>`min(${requestHistory.at})` }).from(requestHistory)
    .where(and(inArray(requestHistory.requestId, ids), eq(requestHistory.kind, "stage_completed"), sql`${requestHistory.data}->>'stage' = 'printing'`))
    .groupBy(requestHistory.requestId)).map((x) => [x.id, new Date(x.at).toISOString()]));

  // Styles by product + name, with their widths and heights.
  const cats = [...new Set(rows.map((r) => r.categoryId).filter((x): x is string => !!x))];
  const styles = cats.length ? await db().select().from(style).where(inArray(style.articleId, cats)) : [];
  const cells = styles.length ? await db().select().from(panelSize).where(inArray(panelSize.styleId, styles.map((s) => s.id))) : [];
  const styleOf = (categoryId: string | null, name: string | null) =>
    styles.find((s) => s.articleId === categoryId && s.name.trim().toLowerCase() === (name ?? "").trim().toLowerCase());

  // GSM: kept in the order's fabric text; for older orders, the customer's own fabric of that name, else a global one.
  const names = [...new Set(rows.map((r) => r.fabric).filter((x): x is string => !!x))];
  const fabrics = names.length ? await db().select({ name: fabric.name, gsm: fabric.gsm, customerId: fabric.customerId }).from(fabric).where(inArray(fabric.name, names)) : [];
  const gsmOf = (text: string | null, customerId: string) => gsmOfText(text)
    ?? fabrics.find((f) => f.name === text && f.customerId === customerId)?.gsm
    ?? fabrics.find((f) => f.name === text && f.customerId === null)?.gsm ?? null;

  // Shortfalls (not confirmations) found at Transfer or later: the fabric was wasted the first time. Redone: through
  // Transfer or Cutting again. Waiting: still open and not yet through it (owner 2026-11-25); a cancelled one, or one
  // whose pieces all moved to a child (the child counts), was never redone and needs nothing.
  const redone = sql<boolean>`exists (select 1 from ${shortfallHistory} h where h.shortfall_id = "shortfall"."id" and h.kind = 'stage_completed' and h.data->>'stage' in ('transfer', 'cutting'))`;
  const redoRows = (await db().select({
    requestId: shortfall.requestId, code: shortfall.code, size: shortfall.size, part: shortfall.part, qty: shortfall.qty,
    foundAt: shortfall.foundAt, at: shortfall.at, dept: shortfall.mistakeDept, status: shortfall.status, done: redone,
  }).from(shortfall)
    .where(and(inArray(shortfall.requestId, ids), eq(shortfall.kind, "shortfall"), inArray(shortfall.foundAt, [...AFTER_TRANSFER])))
    .orderBy(asc(shortfall.code))).filter((x) => x.done || x.status === "open");

  // What Printing wrote (owner 2026-11-25): each run's paper in metres (sq ft over the roll's width), test prints left
  // out; the order's own runs and each shortfall's redo runs on their own.
  const runs = await db().select({
    requestId: printRun.requestId, shortfallId: printRun.shortfallId, size: printRun.printSize, unit: printRun.sizeUnit, paper: printRun.paperSize,
  }).from(printRun).where(and(inArray(printRun.requestId, ids), eq(printRun.testPrint, false))).orderBy(asc(printRun.at));
  const sfCode = new Map((await db().select({ id: shortfall.id, code: shortfall.code }).from(shortfall).where(inArray(shortfall.requestId, ids))).map((x) => [x.id, x.code]));
  const widths = await rollWidths();
  const usedOf = (list: typeof runs): PaperUsed | null => {
    if (!list.length) return null;
    const width = rollWidthOf(list[0].paper);
    const m = list.reduce((a, x) => a + (printedMetres(x.size, x.unit, rollWidthOf(x.paper)) ?? 0), 0);
    return { m: round2(m), width };
  };

  const out = new Map<string, FabricUseOrder>();
  for (const r of rows) {
    const s = styleOf(r.categoryId, r.styleName);
    const dims: FabricLine["dims"] = {};
    for (const c of s ? cells.filter((x) => x.styleId === s.id && x.widthIn !== null && x.heightIn !== null) : []) {
      (dims[c.size] ??= {})[c.panel] = [Number(c.widthIn), Number(c.heightIn)];
    }
    const line: FabricLine = { sizes: r.sizes, panels: s?.patterns ?? [], dims, noStyle: !s };
    const o = out.get(r.id);
    if (o) { o.lines.push(line); continue; }
    out.set(r.id, {
      id: r.id, code: r.code, title: r.title, customer: r.customer, customerId: r.customerId, date: r.date.toISOString(), at: r.at,
      fabric: r.fabric ?? "", gsm: gsmOf(r.fabric, r.customerId),
      consumed: used.has(r.id), usedAt: used.get(r.id) ?? null, printedAt: printed.get(r.id) ?? null,
      style: s?.name ?? r.styleName ?? "", lines: [line],
      redos: redoRows.filter((x) => x.requestId === r.id).map((x) => ({ code: x.code, size: x.size, part: x.part, qty: x.qty, done: !!x.done, foundAt: x.foundAt, at: x.at, dept: x.dept })),
      paper: { est: {}, redoEst: {}, used: null, redoUsed: {}, printed: false }, lockedAt: null, gaps: false,
    });
  }
  // Spec 018: each part's saved copy of its sizes and its saved figures.
  const saved = new Map((await db().select().from(orderMaterial).where(inArray(orderMaterial.requestId, [...out.keys()])))
    .map((x) => [x.requestId, x]));
  const writes: (typeof orderMaterial.$inferInsert)[] = [];
  for (const o of out.values()) {
    const own = runs.filter((x) => x.requestId === o.id && !x.shortfallId);
    const used = usedOf(own);
    // Every roll width, and the one Printing used if it is not in the list.
    const ws = [...new Set([...widths, ...(used?.width ? [used.width] : [])])];
    const redoUsed: OrderPaper["redoUsed"] = {};
    for (const x of runs.filter((y) => y.requestId === o.id && y.shortfallId)) {
      const code = sfCode.get(x.shortfallId!);
      if (code) redoUsed[code] = usedOf(runs.filter((y) => y.shortfallId === x.shortfallId))!;
    }
    const printed = !!o.printedAt || !!used;
    const redoWs = (code: string) => [...new Set([...ws, ...(redoUsed[code]?.width ? [redoUsed[code].width!] : [])])];
    // Spec 018: sizes copied the first time through Printing / Transfer / Cutting, figures saved then; Admin fetches
    // empty sizes (or takes all again) on one order.
    const row = saved.get(o.id);
    const prev: Material | null = row ? { lines: row.lines, paper: row.paper ?? null, fabric: row.fabric ?? null, redo: row.redo } : null;
    const st = settleMaterial(prev, {
      live: o.lines, printed, consumed: o.consumed, gsm: o.gsm, widths: [...new Set([...ws, ...o.redos.flatMap((x) => redoWs(x.code))])],
      redos: o.redos.map((x) => ({ code: x.code, size: x.size, part: x.part, qty: x.qty, printed: !!redoUsed[x.code], done: x.done })),
    }, fetch);
    const m = st.material;
    if (m && st.changed) writes.push({ requestId: o.id, lines: m.lines, paper: m.paper, fabric: m.fabric, redo: m.redo, ...(prev ? {} : { lockedAt: new Date() }), updatedAt: new Date() });
    o.lines = st.lines;
    o.lockedAt = m ? (row && fetch !== "all" ? row.lockedAt : new Date()).toISOString() : null;
    o.gaps = !!m && hasGaps(st.lines);
    if (m?.fabric && o.consumed) o.frozenKg = m.fabric.kg;
    o.redos = o.redos.map((x) => { const f = m?.redo[x.code]?.fabric; return f && x.done ? { ...x, frozenKg: f.kg } : x; });
    o.paper = {
      est: m?.paper?.byWidth ?? byWidth(orderPanels(o.lines), ws),
      redoEst: Object.fromEntries(o.redos.map((x) => [x.code, m?.redo[x.code]?.paper?.byWidth ?? byWidth(redoPanels(o.lines, x), redoWs(x.code))])),
      used, redoUsed,
      // Through Printing (or Printing wrote its paper): no paper needed any more.
      printed,
    };
  }
  // staff-ring: none. The lock keeps the numbers this read just showed; nobody's page changes (a read rings nothing).
  if (writes.length) {
    await db().insert(orderMaterial).values(writes).onConflictDoUpdate({
      target: orderMaterial.requestId,
      set: { lines: sql`excluded.lines`, paper: sql`excluded.paper`, fabric: sql`excluded.fabric`, redo: sql`excluded.redo`, updatedAt: sql`excluded.updated_at`,
        ...(fetch === "all" ? { lockedAt: sql`excluded.locked_at` } : {}) },
    });
  }
  return [...out.values()];
}

/**
 * Estimate (owner 2026-11-25: always all of it, no dates): every order part not through Transfer yet, and every one
 * with a shortfall waiting to go through Transfer again. It stays small: a part leaves it at Transfer.
 */
export const estimateOrders = () => loadOrders(sql`(not ${USED} or ${WAITING_SHORTFALL})`);

/** What the Consumed list asks for: a used-on range (Pakistan days), or order numbers (any date), and the filters. */
export type ConsumedQuery = { from: string; to: string; codes: string; customerId: string; fabric: string; offset: number };
/** One page (50 rows) of Consumed, with the totals and filter choices of the whole range. */
export type ConsumedPage = {
  rows: FabricRow<FabricUseOrder>[]; total: number; tiles: FabricTile[];
  /** Customers and fabrics in the range (each filter's own list leaves itself out). */
  customers: { id: string; name: string; n: number }[];
  /** Printing paper of the whole range, one total for every fabric (owner 2026-11-25). */
  paper: PaperTotal;
  /** Orders in the range with some size / panel with no width / height yet (owner 2026-11-28). */
  unmeasured: number;
};

export const CONSUMED_PAGE = 50;

/**
 * Consumed (owner 2026-11-25): order parts through Transfer whose fabric was used in the From–To range (by the day it
 * first went through Transfer / Cutting), or, with order numbers, those orders at any date. Worked out on the server
 * for the whole range (so the totals are right); only 50 rows at a time go to the page.
 */
export async function consumedPage(q: ConsumedQuery): Promise<ConsumedPage> {
  const tokens = codeTokens(q.codes);
  const byCode = tokens.length ? or(...tokens.flatMap((t) => [
    eq(request.code, t.code), sql`${request.code} like ${`${t.code}-%`}`, sql`${request.title} ilike ${`%${t.raw}%`}`,
  ])) : undefined;
  // Through Printing (its paper used) or Transfer (its fabric used), on the day of the first of them that counts:
  // Transfer once through it, else Printing (owner 2026-11-25).
  const ON = sql`coalesce(${USED_ON}, ${PRINTED_ON})`;
  const inRange = q.from || q.to ? and(q.from ? sql`${ON} >= ${q.from}::date` : undefined, q.to ? sql`${ON} <= ${q.to}::date` : undefined) : undefined;
  const orders = await loadOrders(and(or(USED, PRINTED), byCode, inRange));
  // Newest use first.
  const on = (o: FabricUseOrder) => o.usedAt ?? o.printedAt ?? "";
  orders.sort((a, b) => on(b).localeCompare(on(a)));
  const all = fabricRows(orders, FABRIC_MARGIN, "consumed");
  const ofCustomer = all.filter((x) => !q.customerId || x.o.customerId === q.customerId);
  const rows = ofCustomer.filter((x) => !q.fabric || x.o.fabric === q.fabric);
  const customers = [...all.filter((x) => !q.fabric || x.o.fabric === q.fabric).reduce((acc, x) =>
    acc.set(x.o.customerId, { id: x.o.customerId, name: x.o.customer, n: (acc.get(x.o.customerId)?.n ?? 0) + 1 }), new Map<string, { id: string; name: string; n: number }>()).values()]
    .sort((a, b) => a.name.localeCompare(b.name));
  const paper = paperTotal(rows.map((x) => paperRow(x.o.paper, undefined, "consumed")));
  const unmeasured = new Set(rows.filter((x) => x.r.missing.some((m) => m !== "fabric has no GSM")).map((x) => x.o.id)).size;
  return { rows: rows.slice(q.offset, q.offset + CONSUMED_PAGE), total: rows.length, tiles: fabricTiles(ofCustomer.filter((x) => x.o.consumed)), customers, paper, unmeasured };
}

/**
 * Spec 018: settle one order part after it went through Printing / Transfer / Cutting (its sizes copied, its figures
 * saved). Run after the stage's response; a failure is logged and never undoes the move (the page settles it later).
 */
export async function lockOrder(id: string): Promise<void> {
  try { await loadOrders(eq(request.id, id)); } catch (e) { console.error("lockOrder", id, e); }
}

/** Stages whose completion locks an order's sizes / saves its figures (spec 018). */
export const LOCK_STAGES: readonly string[] = ["printing", "transfer", "cutting"];
/** `lockOrder` after the response (outside a request, e.g. a script: now, not awaited). */
export function lockLater(id: string): void {
  try { after(() => lockOrder(id)); } catch { void lockOrder(id); }
}

/** Spec 018 one-time fill (FR-012): every part through Printing / Transfer / Cutting; running it again changes nothing. */
export async function lockAllOrders(): Promise<number> {
  return (await loadOrders(or(USED, PRINTED))).length;
}

export const FETCH_ACTION = { missing: "Missing sizes fetched from the style", all: "Sizes taken from the style again" } as const;

/**
 * Admin on one locked order (owner 2026-11-28): fetch its empty sizes from the style ("missing"), or take all its sizes
 * again to fix a mistake ("all"). Its saved figures are worked out again; the order's history says what changed.
 */
export async function fetchOrderSizes(id: string, mode: Fetch, actorId: string): Promise<{ ok: true; changed: string[] } | { ok: false; error: string }> {
  ringStaff(id); // Offline copies of the accounts this order shows to are saved again (after the response).
  const [before] = await db().select({ lines: orderMaterial.lines }).from(orderMaterial).where(eq(orderMaterial.requestId, id));
  if (!before) return { ok: false, error: "This order's sizes are not locked yet: they still follow the style." };
  const [o] = await loadOrders(eq(request.id, id), mode);
  if (!o) return { ok: false, error: "This order could not be found." };
  const [after] = await db().select({ lines: orderMaterial.lines }).from(orderMaterial).where(eq(orderMaterial.requestId, id));
  const changed = sizesDiff(before.lines, after?.lines ?? before.lines);
  if (changed.length) {
    const [r] = await db().select({ rev: request.rev }).from(request).where(eq(request.id, id));
    await db().insert(requestHistory).values(withKinds({
      requestId: id, fromLabel: "Admin", toLabel: "Sizes", kind: "sizes_fetched", action: FETCH_ACTION[mode], note: changed.join("\n"), rev: r?.rev ?? 0, actorId,
    }));
  }
  return { ok: true, changed };
}
