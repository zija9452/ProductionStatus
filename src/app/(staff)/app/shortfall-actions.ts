"use server";

import { adminReportsShortfalls, reportsShortfalls } from "@/lib/domain/production";
import { searchWhere } from "@/lib/search-where";
import { readyPieces } from "@/lib/requests/shipments";
import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdmin, requireStaff } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { isStage } from "@/lib/domain/production";
import { DEPTS, sfActionsFor, sfNextLabel, type Dept, type Part, type SfAction } from "@/lib/domain/shortfall";
import { STAGES, STAGE_NAME, type Stage } from "@/lib/domain/roles";
import { sfFilter } from "@/lib/requests/lists";
import { roleOnPage } from "@/lib/domain/nav";
import type { DraftFile } from "@/lib/domain/request";
import type { ShareRequest } from "@/lib/storage/share-paths";
import { activeMachineNames, printListsFor, transferLists } from "@/lib/admin/queries";
import type { RunRef } from "@/lib/domain/last-run";
import type { PrintLists } from "@/lib/domain/printing";
import type { TransferLists } from "@/lib/domain/transfer";
import {
  sfShare, itemHeaders, itemParts, itemRows, listShortfallPage, mistakeStaff, nextEntryCode, openPiecesOf, shortfallHistoryOf, shortfallOfList, shortfallPieces,
  shortfallRoute, type SfPage, type SfRow,
} from "@/lib/requests/shortfalls";
import { filingDesigners, filingTeam } from "@/lib/requests/workflow";
import type { FlowResult } from "@/lib/requests/workflow";
import { safe } from "@/lib/safe-action";
import { orderMockupPic } from "@/lib/requests/queries";
import { MoveInput, moveShortfallFor, ReportInput, reportShortfallFor } from "@/lib/requests/stage-actions";

export type ShortfallFormData = {
  code: string;
  /** The code it will get (owner 2026-11-21); the saved one can be higher if someone saves first. */
  nextCode: string;
  customer: string;
  items: { id: string; name: string; rows: Record<string, string>[]; headers: string[]; parts: string[] }[];
  /** Pieces already in open shortfalls of the order (the form shows what is left). */
  open: { article: string; size: string; part: string; label: string; qty: number; itemId: string | null; rowNo: number | null; code: string }[];
  /** The stage the report is made at. */
  current: Stage;
  staff: Record<Dept, { id: string; name: string }[]>;
  /** At Packing (Admin, owner 2026-11-18): pieces not shipped yet, the most a shortfall can take; null elsewhere. */
  readyLeft: number | null;
  /** Each mistake department's active ready reasons (owner 2026-11-18); "Other" is always there too. */
  reasons: Record<Dept, { id: string; text: string }[]>;
  /** Reporting on a shortfall: its fixed article · size · part and pieces. */
  parent: { code: string; article: string; size: string; part: Part; pieces: { label: string; qty: number }[] } | null;
};

/**
 * What the report form needs, for the user of the stage where the order (or the parent shortfall) is; for Admin, any
 * order between Printing and Finishing, at the stage it is at now (owner 2026-11-18).
 */
export async function shortfallFormData(code: string, parentCode?: string | null): Promise<ShortfallFormData | null> {
  const s = await requireStaff();
  const admin = s.activeRole === "admin";
  if (!admin && !isStage(s.activeRole as never)) return null;
  const r = await db().query.request.findFirst({ where: and(eq(schema.request.code, String(code).slice(0, 20)), eq(schema.request.type, "order")) });
  if (!r) return null;
  if (admin && (parentCode || !isStage(r.at) || !adminReportsShortfalls(r.at))) return null;
  const current = (admin ? r.at : s.activeRole) as Stage;
  let parent: ShortfallFormData["parent"] = null;
  if (parentCode) {
    const p = await db().query.shortfall.findFirst({ where: and(eq(schema.shortfall.code, String(parentCode).slice(0, 20)), eq(schema.shortfall.requestId, r.id)) });
    if (!p || p.status !== "open" || p.at !== s.activeRole) return null;
    parent = { code: p.code, article: p.article, size: p.size, part: p.part as Part, pieces: await shortfallPieces(p.id) };
  } else if (r.at !== current) return null;
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) });
  const items = parent ? [] : await Promise.all((await db().select({ id: schema.requestItem.id, name: schema.requestItem.categoryName })
    .from(schema.requestItem).where(eq(schema.requestItem.requestId, r.id)).orderBy(schema.requestItem.position))
    .map(async (it) => ({ ...it, rows: await itemRows(r.id, it.id), headers: await itemHeaders(r.id, it.id), parts: [] as string[] })));
  // Each article's own parts, as saved for its product (owner 2026-11-06).
  if (!parent) { const ps = await itemParts(r.id); for (const it of items) it.parts = ps[it.id] ?? []; }
  const staff = Object.fromEntries(await Promise.all(DEPTS.map(async (d) => [d, await mistakeStaff(d)] as const))) as ShortfallFormData["staff"];
  const reasons = Object.fromEntries(DEPTS.map((d) => [d, [] as { id: string; text: string }[]])) as ShortfallFormData["reasons"];
  for (const x of await db().select({ id: schema.shortfallReason.id, dept: schema.shortfallReason.dept, text: schema.shortfallReason.text })
    .from(schema.shortfallReason).where(eq(schema.shortfallReason.active, true))
    .orderBy(asc(schema.shortfallReason.sortOrder), asc(schema.shortfallReason.text))) reasons[x.dept]?.push({ id: x.id, text: x.text });
  return { code: r.code, nextCode: await nextEntryCode(db(), r.id, r.code, "S"), customer: c?.clubName ?? "", items, open: parent ? [] : await openPiecesOf(r.id), staff, reasons, parent, current,
    readyLeft: current === "packing" ? await readyPieces(r.id) : null };
}

export type SfOrderPick = { code: string; customer: string; at: Stage; stage: string };

/** Admin's "Create shortfall" (owner 2026-11-18): orders from Printing to Packing, newest first, 30 at most. */
export async function shortfallOrders(q: string): Promise<SfOrderPick[]> {
  await requireAdmin();
  const { request, customer } = schema;
  const at = STAGES.filter(adminReportsShortfalls);
  const t = String(q).trim().slice(0, 60);
  const rows = await db().select({ code: request.code, customer: customer.clubName, at: request.at }).from(request)
    .innerJoin(customer, eq(customer.id, request.customerId))
    .where(and(eq(request.type, "order"), inArray(request.at, at), searchWhere(t, { codes: [request.code], prefixes: ["OR"], text: [customer.clubName] })))
    .orderBy(desc(request.submittedAt)).limit(30);
  return rows.map((r) => ({ ...r, at: r.at as Stage, stage: STAGE_NAME[r.at as Stage] }));
}

/** A stage user reports a shortfall on an order, or on a shortfall at their stage. */
export const reportShortfallAction = safe(async function reportShortfallAction(input: z.input<typeof ReportInput>): Promise<FlowResult & { code?: string }> {
  const s = await requireStaff();
  // Shared with /api/sync (spec 019: a shortfall reported offline).
  const res = await reportShortfallFor(s, input);
  if (res.ok) refresh();
  return res.ok ? { ok: true, code: res.code } : { ok: false, error: res.error };
});

export type ShortfallDetail = {
  sf: SfRow;
  history: Awaited<ReturnType<typeof shortfallHistoryOf>>;
  actions: SfAction[];
  /** Filing Designers for "Assign" (the order's designer first). */
  designers: { id: string; name: string }[];
  /** "File fixed": who can check it (owner 2026-11-21, as on an order's submit): the Checkers and the other designers. */
  checkTeam: { id: string; name: string; role: "checker" | "designer" }[];
  nextLabel: string | null;
  /** The stage user may report a new mistake on this shortfall (child). */
  canReport: boolean;
  /** The Filing Designer's fixed files on the office server (owner 2026-11-18), for the Incharge and Printing. */
  fixFiles: DraftFile[];
  /** "File fixed": where the designer's upload box saves them. */
  share: { req: ShareRequest; folder: string[] } | null;
  /** Printing downloads the fixed files (like an order's print files). */
  canDownload: boolean;
  /** "File fixed": Admin's active machines to pick from. */
  machines: string[];
  /** "File fixed" goes to the Filing Incharge: their name for "Send to". */
  inchargeName: string | null;
  /** Printing's / Transfer's form for "next" there (owner 2026-11-18: the same forms as an order), empty to start. */
  printLists: PrintLists | null;
  transferLists: TransferLists | null;
  /** The machine the order itself printed on: the designer / Incharge picking another is warned (owner 2026-11-18). */
  orderMachineUsed: string | null;
  /** Where the Incharge sends it: the order article's own route (owner 2026-11-18: taken from the order, not chosen). */
  route: "printing" | "cutting";
  /** The order's own last run: a different choice is warned ("Order used: …"), like a test print's. */
  runRef: RunRef | null;
  /** The article's approved mockup picture (owner 2026-12-05: as on the order), and whether it goes first. */
  mockup: { url: string; name: string; mime: string } | null;
  /** Production sees it on top (as an order's), the filing team and Admin under the details. */
  mockupTop: boolean;
};

/** The order's own latest print and transfer run (not a test print's, not a shortfall's). */
async function orderRunRef(requestId: string): Promise<RunRef | null> {
  const { printRun, transferRun } = schema;
  const [[p], [t]] = await Promise.all([
    db().select().from(printRun).where(and(eq(printRun.requestId, requestId), eq(printRun.testPrint, false), isNull(printRun.shortfallId))).orderBy(desc(printRun.at)).limit(1),
    db().select().from(transferRun).where(and(eq(transferRun.requestId, requestId), eq(transferRun.testPrint, false), isNull(transferRun.shortfallId))).orderBy(desc(transferRun.at)).limit(1),
  ]);
  if (!p && !t) return null;
  return {
    label: "Order",
    print: p ? { machineNos: p.machineNos, ink: p.ink, paperBrand: p.paperBrand, paperSize: p.paperSize, paperGsm: p.paperGsm } : null,
    transfer: t ? { shrinked: t.shrinked, temperature: t.temperature, speed: t.speed, machine: t.machine } : null,
  };
}

/** The machine on the order's own latest print run (not a test print's or a shortfall's). */
async function orderMachineUsed(requestId: string) {
  const { printRun } = schema;
  const [p] = await db().select({ machine: printRun.machine }).from(printRun)
    .where(and(eq(printRun.requestId, requestId), eq(printRun.testPrint, false), isNull(printRun.shortfallId))).orderBy(desc(printRun.at)).limit(1);
  return p?.machine || null;
}

/** The first active Filing Incharge, for the designer's "Send to". */
async function filingInchargeName() {
  const [r] = await db().select({ name: schema.user.name }).from(schema.user)
    .where(and(eq(schema.user.kind, "staff"), eq(schema.user.status, "active"), eq(schema.user.department, "filing"), sql`'incharge'::role = any(${schema.user.roles})`))
    .orderBy(schema.user.name).limit(1);
  return r?.name ?? null;
}

const SfPageInput = z.object({
  status: z.enum(["open", "merged", "all"]).optional(),
  q: z.string().max(100).optional(),
  offset: z.number().int().min(0).max(1_000_000).optional(),
});

/**
 * The next page of a shortfall list (owner 2026-11-18: 50 at a time from the server, like the orders), with its search
 * and Admin's Open / Merged / All, for the list `page` the user's own role reads (sfFilter). Null when not theirs.
 */
export async function moreShortfalls(page: string, input: unknown): Promise<SfPage | null> {
  const s0 = await requireStaff();
  // An Incharge + Designer's "shortfall-fixes" is read as Designer even from an Incharge page (offline saving).
  const s = { ...s0, activeRole: roleOnPage(s0.user.roles, s0.activeRole, String(page).slice(0, 40)) };
  const f = sfFilter(s.activeRole, s.user.department, s.user.id, String(page).slice(0, 40));
  const p = SfPageInput.safeParse(input);
  if (!f || !p.success) return null;
  return listShortfallPage(f, p.data);
}

/** The side panel of a shortfall, for a user whose list (`page`) shows it. */
export async function shortfallDetail(page: string, code: string): Promise<ShortfallDetail | null> {
  const s0 = await requireStaff();
  const s = { ...s0, activeRole: roleOnPage(s0.user.roles, s0.activeRole, String(page).slice(0, 40)) };
  // Spec 016: the Confirmations page works on its C entries (the designer's file, the Incharge's approve).
  const f = page === "confirmations"
    ? (s.user.department !== "filing" ? null
      : s.activeRole === "incharge" ? { at: "incharge" as const, cf: true }
      : s.user.roles.includes("designer") ? { at: "designer" as const, designerId: s.user.id, cf: true } : null)
    : sfFilter(s.activeRole, s.user.department, s.user.id, String(page).slice(0, 40));
  if (!f) return null;
  // Only this one, by its code (owner 2026-11-18: lists load 50 at a time, so the list itself may not have it yet).
  const sf = await shortfallOfList(f, String(code).slice(0, 20));
  if (!sf) return null;
  const actions = sfActionsFor({ role: s.activeRole, department: s.user.department, userId: s.user.id }, sf);
  const designers = actions.includes("assign")
    ? (await filingDesigners()).sort((a, b) => Number(b.id === sf.designerId) - Number(a.id === sf.designerId))
    : [];
  // "File fixed" goes to the Checker, a designer to check, or the Incharge (owner 2026-11-21), as on an order.
  const checkTeam = actions.includes("fix")
    ? (await filingTeam()).filter((x) => x.id !== s.user.id && (x.roles.includes("checker") || x.roles.includes("designer")) && !x.roles.includes("incharge"))
      .map((x) => ({ id: x.id, name: x.name, role: x.roles.includes("checker") ? "checker" as const : "designer" as const }))
    : [];
  return {
    checkTeam,
    // Production does not get the history (owner 2026-11-13: no use to them), like an order's.
    // History is Admin's only (owner 2026-11-17).
    sf, history: s.activeRole === "admin" ? await shortfallHistoryOf(sf.id) : [], actions, designers,
    nextLabel: actions.includes("next") ? sfNextLabel(sf.at as Stage) : null,
    canReport: actions.includes("next") && reportsShortfalls(s.activeRole),
    // Production after Printing never sees the files (owner 2026-11-18), as on an order: only the filing team, Admin
    // and Printing (its Download).
    fixFiles: (STAGES as readonly string[]).includes(s.activeRole) && s.activeRole !== "printing" ? [] : sf.fixFiles,
    share: actions.includes("fix") ? await sfShare(sf).then((x) => (x ? { req: x.req, folder: x.folder } : null)) : null,
    canDownload: s.activeRole === "printing" || s.activeRole === "admin",
    machines: actions.includes("fix") || actions.includes("approve") ? await activeMachineNames() : [],
    inchargeName: actions.includes("fix") ? await filingInchargeName() : null,
    route: actions.includes("approve") ? await shortfallRoute(sf.id) : "printing",
    orderMachineUsed: actions.includes("fix") || actions.includes("approve") ? await orderMachineUsed(sf.requestId) : null,
    printLists: actions.includes("next") && sf.at === "printing" ? await printListsFor(sf.machine) : null,
    transferLists: actions.includes("next") && sf.at === "transfer" ? await transferLists() : null,
    runRef: actions.includes("next") && (sf.at === "printing" || sf.at === "transfer") ? await orderRunRef(sf.requestId) : null,
    mockup: await db().select({ itemId: schema.shortfall.itemId }).from(schema.shortfall).where(eq(schema.shortfall.id, sf.id)).limit(1)
      .then(([x]) => orderMockupPic(sf.requestId, x?.itemId ?? null)).catch(() => null),
    // Admin on one at a production stage sees that stage's panel, as on an order (owner 2026-11-12).
    mockupTop: isStage(s.activeRole as never) || (s.activeRole === "admin" && isStage(sf.at)),
  };
}

/** One move of a shortfall by the signed-in user (assign / fix / approve / back / next / cancel). */
export const moveShortfallAction = safe(async function moveShortfallAction(input: z.input<typeof MoveInput>): Promise<FlowResult> {
  const s = await requireStaff();
  // Shared with /api/sync (spec 019: a shortfall sent on offline).
  const res = await moveShortfallFor(s, input);
  if (res.ok) refresh();
  return res.ok ? { ok: true } : { ok: false, error: res.error };
});
