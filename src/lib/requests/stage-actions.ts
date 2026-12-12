import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/lib/db/client";
import { inTestPrint } from "@/lib/domain/order-flow";
import { DEPTS, PART_NAMES, type Part, type SendTo } from "@/lib/domain/shortfall";
import { DraftFile, ShareFile } from "@/lib/requests/schemas";
import { checkPrintRun, checkTransferRun, type PrintRunData, type TransferRunData } from "@/lib/requests/runs";
import { moveShortfall, reportShortfall, type InTxOpts } from "@/lib/requests/shortfalls";
import { applyMockupAction, applyOrderAction, completeStage, completeStageIn, type FlowResult, type InTx } from "@/lib/requests/workflow";
import type { Actor as FlowActor, MockupAction } from "@/lib/domain/mockup-flow";
import type { OrderAction } from "@/lib/domain/order-flow";

/**
 * The production buttons' server work (Complete, Report shortfall, a shortfall's moves), shared by their Server Actions
 * (online) and `/api/sync` (spec 019: a device's offline actions), so both accept exactly the same things.
 * Not a "use server" file on purpose: nothing here may be called from the browser directly.
 */

/** Who is acting (the parts of the staff session these need). */
export type Actor = { activeRole: string; user: { id: string; department: string | null } };

/** Complete an order at the actor's stage, with that stage's form (Printing, Transfer, Finishing checks). */
export async function completeOrderStageFor(s: Actor, code: string, note: string, form: unknown, opts: InTxOpts = {}): Promise<InTx> {
  code = String(code).slice(0, 20);
  let run: PrintRunData | undefined;
  // Printing fills in its form before Transfer (owner 2026-11-12); the server checks it against Admin's lists.
  if (s.activeRole === "printing") {
    // The machine is the one the designer / Incharge chose on the order (owner 2026-11-12), never Printing's pick.
    const order = await db().query.request.findFirst({ where: eq(schema.request.code, code) });
    const c = await checkPrintRun(form, order?.machine ?? "", opts.offline);
    if ("error" in c) return { ok: false, error: c.error };
    run = c.run;
  }
  // Transfer fills in its form before Cutting (owner 2026-11-12).
  let tr: TransferRunData | undefined;
  if (s.activeRole === "transfer") {
    const o = await db().query.request.findFirst({ where: eq(schema.request.code, code), columns: { testPrint: true, sample: true } });
    // A sample has no test print (owner 2026-12-12): no "Test print checked".
    const c = await checkTransferRun(form, inTestPrint(o?.testPrint ?? "none") || !!o?.sample, opts.offline);
    if ("error" in c) return { ok: false, error: c.error };
    tr = c.run;
  }
  // Finishing checks every Finishing instruction of the artwork (Y) before Packing (owner 2026-11-16).
  let checked = "";
  if (s.activeRole === "finishing") {
    const order = await db().query.request.findFirst({ where: eq(schema.request.code, code) });
    const art = order ? await db().query.orderArtwork.findFirst({ where: eq(schema.orderArtwork.requestId, order.id) }) : null;
    const want = (art?.instructions ?? []).filter((x) => x.dept === "finishing").map((x) => x.text);
    if (want.length) {
      const p = z.object({ checks: z.array(z.string().max(300)).max(40) }).safeParse(form);
      const yes = new Set(p.success ? p.data.checks : []);
      const missing = want.filter((t) => !yes.has(t));
      if (missing.length) return { ok: false, error: `Check every finishing instruction first: ${missing.join(", ")}.` };
      checked = `Finishing checks: ${want.map((t) => `Y · ${t}`).join(", ")}`;
    }
  }
  const args = { code, role: s.activeRole, actorId: s.user.id, note: [checked, String(note).slice(0, 5000)].filter(Boolean).join("\n"), print: run, transfer: tr };
  return opts.tx ? completeStageIn(opts.tx, args) : completeStage(args);
}

export const ReportInput = z.object({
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

/** Report a shortfall on an order (or on a shortfall at the actor's stage). */
export async function reportShortfallFor(s: Actor, input: unknown, opts: InTxOpts = {}) {
  const p = ReportInput.safeParse(input);
  if (!p.success) return { ok: false as const, error: "Check the shortfall details and try again." };
  return reportShortfall({ ...p.data, sendTo: p.data.sendTo as SendTo | "", role: s.activeRole, actorId: s.user.id }, opts);
}

export const MoveInput = z.object({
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

/** One move of a shortfall by the actor (assign / fix / approve / back / next / cancel / checked). */
export async function moveShortfallFor(s: Actor, input: unknown, opts: InTxOpts = {}) {
  const p = MoveInput.safeParse(input);
  if (!p.success) return { ok: false as const, error: "Check the details and try again." };
  const { run: form, ...move } = p.data;
  // Printing and Transfer fill in their form to send a shortfall on (owner 2026-11-18), as for an order.
  let print, transfer;
  if (move.action === "next" && s.activeRole === "printing") {
    const sf = await db().query.shortfall.findFirst({ where: eq(schema.shortfall.code, move.code) });
    const order = sf ? await db().query.request.findFirst({ where: eq(schema.request.id, sf.requestId), columns: { machine: true } }) : null;
    const c = await checkPrintRun(form, order?.machine ?? "", opts.offline);
    if ("error" in c) return { ok: false as const, error: c.error };
    print = c.run;
  }
  if (move.action === "next" && s.activeRole === "transfer") {
    const sf = await db().query.shortfall.findFirst({ where: eq(schema.shortfall.code, move.code) });
    const order = sf ? await db().query.request.findFirst({ where: eq(schema.request.id, sf.requestId), columns: { sample: true } }) : null;
    const c = await checkTransferRun(form, !!order?.sample, opts.offline);
    if ("error" in c) return { ok: false as const, error: c.error };
    transfer = c.run;
  }
  return moveShortfall({ ...move, print, transfer, actor: { role: s.activeRole, department: s.user.department, userId: s.user.id } }, opts);
}

/** The workflow actor of a staff session (Admin, an Incharge, a designer, the Checker, Camera). */
export function actorOf({ user, activeRole }: Actor): FlowActor | null {
  if (activeRole === "admin") return { role: "admin" };
  if (activeRole === "incharge" && user.department) return { role: "incharge", department: user.department, userId: user.id } as FlowActor;
  if (activeRole === "designer" && user.department) return { role: "designer", department: user.department, userId: user.id } as FlowActor;
  if (activeRole === "checker") return { role: "checker", userId: user.id } as FlowActor;
  if (activeRole === "camera") return { role: "camera", userId: user.id } as FlowActor;
  return null;
}

export const ActionInput = z.object({
  code: z.string().min(1).max(20),
  action: z.enum(["forward", "ask", "send", "admin_approve", "assign", "approve", "submit", "back", "produce", "reuse", "release", "checked",
    "test_print", "tp_photos", "tp_ok", "tp_send"]),
  /** Forward of an order: "Test print needed" (default yes; spec 012). */
  testPrint: z.boolean().optional(),
  /** Test print: Printing (default) or straight to Cutting. */
  stage: z.enum(["printing", "cutting"]).optional(),
  note: z.string().max(5000),
  designerId: z.string().max(64).nullish(),
  /** Article-wise mockups (013): each revision picture names its article. */
  // An order's print files may be a whole folder on the office server (owner 2026-11-07: 100+ CDR / AI files).
  files: z.array(z.union([DraftFile.extend({ itemId: z.string().uuid().nullish() }), ShareFile])).max(5000).optional(),
  /** Article-wise submit: last pictures the designer keeps in the new revision (owner 2026-10-28). */
  keep: z.array(z.string().uuid()).max(100).optional(),
  /** Article-wise submit straight to Admin instead of the Incharge (owner 2026-11-03). */
  toAdmin: z.boolean().optional(),
  /** Article-wise submit: the main picture of each article (a draft id or a kept picture id; owner 2026-11-03). */
  mains: z.array(z.string().uuid()).max(100).optional(),
  /** Article-wise submit to the Filing Incharge for review (owner 2026-11-03). */
  toFiling: z.boolean().optional(),
  routes: z.record(z.string().uuid(), z.enum(["printing", "cutting"])).optional(),
  /** The chat message this move answers (a send-back written as a reply). */
  replyTo: z.string().max(120).nullish(),
  /** An order's Submit: who checks it, "checker" (default), "incharge" or a filing team member's id (owner 2026-11-07). */
  checkTo: z.string().max(64).nullish(),
  /** Admin sending test print photos back (owner 2026-11-11). */
  backTo: z.enum(["camera", "designer", "incharge"]).nullish(),
  /** An order's Submit: the print machine (owner 2026-11-11). */
  machine: z.string().max(60).nullish(),
  /** An order's first Assign by Admin: the deadline date, YYYY-MM-DD (owner 2026-11-11). */
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the deadline date.").nullish(),
});

/**
 * A staff workflow move (forward, assign, approve, back, produce, checked, test print moves…), whatever the button is
 * called in each account. Shared by `runStaffAction` (online) and `/api/sync` (spec 019: pressed with no internet).
 */
export async function staffActionFor(s: Actor, input: unknown): Promise<FlowResult> {
  const actor = actorOf(s);
  const p = ActionInput.safeParse(input);
  if (!actor || !p.success) return { ok: false, error: p.success ? "Not allowed." : p.error.issues[0].message };
  const r = await db().query.request.findFirst({ where: eq(schema.request.code, p.data.code) });
  if (!r) return { ok: false, error: "Request not found." };
  if (p.data.action === "ask" && r.openMessage) return { ok: false, error: "Reply to the customer's message first." };
  // Office server files are only an order's print files (the designer's Submit); everything else stays in the cloud.
  const shared = (p.data.files ?? []).filter((f) => f.provider === "share").length;
  if (shared && (r.type !== "order" || p.data.action !== "submit")) return { ok: false, error: "Not allowed." };
  if ((p.data.files?.length ?? 0) - shared > 100) return { ok: false, error: "Too many files: at most 100 pictures." };
  return r.type === "mockup"
    ? (["produce", "reuse", "release"].includes(p.data.action)
      ? { ok: false as const, error: "Not allowed." }
      : await applyMockupAction({ ...p.data, action: p.data.action as MockupAction, actor, actorId: s.user.id }))
    : (p.data.action === "send"
      ? { ok: false as const, error: "Not allowed." }
      : await applyOrderAction({ ...p.data, action: p.data.action as OrderAction, actor, actorId: s.user.id }));
}
