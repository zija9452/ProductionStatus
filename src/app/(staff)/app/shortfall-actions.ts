"use server";

import { adminReportsShortfalls, reportsShortfalls } from "@/lib/domain/production";
import { readyPieces } from "@/lib/requests/shipments";
import { and, asc, desc, eq, ilike, inArray, isNull, or, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdmin, requireStaff } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { isStage } from "@/lib/domain/production";
import { DEPTS, PART_NAMES, sfActionsFor, sfNextLabel, type Dept, type Part, type SendTo, type SfAction } from "@/lib/domain/shortfall";
import { STAGES, STAGE_NAME, type Stage } from "@/lib/domain/roles";
import { sfFilter } from "@/lib/requests/lists";
import type { DraftFile } from "@/lib/domain/request";
import { ShareFile } from "@/lib/requests/schemas";
import type { ShareRequest } from "@/lib/storage/share-paths";
import { activeMachineNames, printListsFor, transferLists } from "@/lib/admin/queries";
import type { RunRef } from "@/lib/domain/last-run";
import type { PrintLists } from "@/lib/domain/printing";
import type { TransferLists } from "@/lib/domain/transfer";
import { checkPrintRun, checkTransferRun } from "@/lib/requests/runs";
import {
  sfShare, itemHeaders, itemParts, itemRows, listShortfallPage, mistakeStaff, moveShortfall, nextEntryCode, openPiecesOf, reportShortfall, shortfallHistoryOf, shortfallOfList, shortfallPieces,
  shortfallRoute, type SfPage, type SfRow,
} from "@/lib/requests/shortfalls";
import { filingDesigners, filingTeam } from "@/lib/requests/workflow";
import type { FlowResult } from "@/lib/requests/workflow";
import { safe } from "@/lib/safe-action";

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
    .where(and(eq(request.type, "order"), inArray(request.at, at), t ? or(ilike(request.code, `%${t}%`), ilike(customer.clubName, `%${t}%`)) : undefined))
    .orderBy(desc(request.submittedAt)).limit(30);
  return rows.map((r) => ({ ...r, at: r.at as Stage, stage: STAGE_NAME[r.at as Stage] }));
}

const ReportInput = z.object({
  code: z.string().min(1).max(20),
  parentCode: z.string().max(20).nullable().optional(),
  itemId: z.string().max(64),
  size: z.string().max(20),
  part: z.enum(PART_NAMES as [Part, ...Part[]]).or(z.literal("")),
  dept: z.enum(DEPTS).or(z.literal("")),
  mistakeEmployeeId: z.string().max(64).nullable().optional(),
  sendTo: z.string().max(20),
  pieces: z.record(z.string().max(300), z.number().int().min(1).max(10000)),
  plainQty: z.number().int().min(0).max(10000),
  /** On a shortfall (owner 2026-11-18): the bad parts of each ticked piece ("Front"); the rest stay in the parent. */
  pieceParts: z.record(z.string().max(300), z.string().min(1).max(300)).optional(),
  reasonId: z.string().uuid().nullable().optional(),
  reason: z.string().max(300),
  /** Piece by piece (owner 2026-11-06): the ticked sheet rows and the bad part of each. */
  rows: z.array(z.object({ rowNo: z.number().int().min(1).max(100000), part: z.string().min(1).max(300) })).max(2000).optional(),
});

/** A stage user reports a shortfall on an order, or on a shortfall at their stage. */
export const reportShortfallAction = safe(async function reportShortfallAction(input: z.input<typeof ReportInput>): Promise<FlowResult & { code?: string }> {
  const s = await requireStaff();
  const p = ReportInput.safeParse(input);
  if (!p.success) return { ok: false, error: "Check the shortfall details and try again." };
  const res = await reportShortfall({ ...p.data, sendTo: p.data.sendTo as SendTo | "", role: s.activeRole, actorId: s.user.id });
  if (res.ok) refresh();
  return res;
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
  const s = await requireStaff();
  const f = sfFilter(s.activeRole, s.user.department, s.user.id, String(page).slice(0, 40));
  const p = SfPageInput.safeParse(input);
  if (!f || !p.success) return null;
  return listShortfallPage(f, p.data);
}

/** The side panel of a shortfall, for a user whose list (`page`) shows it. */
export async function shortfallDetail(page: string, code: string): Promise<ShortfallDetail | null> {
  const s = await requireStaff();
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
  };
}

const MoveInput = z.object({
  code: z.string().min(1).max(20),
  action: z.enum(["assign", "fix", "approve", "back", "next", "cancel", "checked"]),
  /** "File fixed": the Checker, the Incharge, or a Filing Designer (their id) to check it (owner 2026-11-21). */
  checkTo: z.union([z.enum(["checker", "incharge"]), z.object({ id: z.string().min(1).max(64) })]).optional(),
  designerId: z.string().max(64).nullable().optional(),
  note: z.string().max(2000),
  /** "File fixed": the fixed files on the office server (owner 2026-11-18). */
  files: z.array(ShareFile).max(2000).optional(),
  machine: z.string().max(120).nullable().optional(),
  /** "next" at Printing / Transfer: that stage's form (checked in lib/requests/runs). */
  run: z.unknown().optional(),
});

/** One move of a shortfall by the signed-in user (assign / fix / approve / back / next / cancel). */
export const moveShortfallAction = safe(async function moveShortfallAction(input: z.input<typeof MoveInput>): Promise<FlowResult> {
  const s = await requireStaff();
  const p = MoveInput.safeParse(input);
  if (!p.success) return { ok: false, error: "Check the details and try again." };
  const { run: form, ...move } = p.data;
  // Printing and Transfer fill in their form to send a shortfall on (owner 2026-11-18), as for an order.
  let print, transfer;
  if (move.action === "next" && s.activeRole === "printing") {
    const sf = await db().query.shortfall.findFirst({ where: eq(schema.shortfall.code, move.code) });
    const order = sf ? await db().query.request.findFirst({ where: eq(schema.request.id, sf.requestId), columns: { machine: true } }) : null;
    const c = await checkPrintRun(form, order?.machine ?? "");
    if ("error" in c) return { ok: false, error: c.error };
    print = c.run;
  }
  if (move.action === "next" && s.activeRole === "transfer") {
    const c = await checkTransferRun(form, false);
    if ("error" in c) return { ok: false, error: c.error };
    transfer = c.run;
  }
  const res = await moveShortfall({ ...move, print, transfer, actor: { role: s.activeRole, department: s.user.department, userId: s.user.id } });
  if (res.ok) refresh();
  return res;
});
