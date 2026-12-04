import { and, asc, eq, inArray } from "drizzle-orm";
import { db, schema, withTx } from "@/lib/db/client";
import { OFFLINE_ALREADY_DONE, OFFLINE_NOT_APPLIED, withKinds } from "@/lib/domain/history-kind";
import { ampm } from "@/lib/domain/time";
import { ADMIN_LABEL } from "@/lib/domain/notifications";
import { completeOutcome, refusedGroupMessage, reportOutcome, shortfallNextOutcome, staffActionOutcome, type HistoryFact, type Outcome } from "@/lib/domain/sync-outcome";
import { completeOrderStageFor, moveShortfallFor, reportShortfallFor, staffActionFor, type Actor } from "@/lib/requests/stage-actions";
import { openShortfallCount } from "@/lib/requests/shortfalls";
import { ringAdmin } from "@/lib/requests/ring";
import type { OfflineOpResult } from "@/lib/db/schema/offline";
import type { RefuseReason, SyncItem, SyncResult } from "./schema";
import { ringStaff } from "@/lib/realtime/staff-ring";

/**
 * Spec 019: applies a device's offline actions on the server. One group (one order's actions) runs in one transaction,
 * all or nothing (research R11c); each action is applied at most once (offline_op ledger, R5); the conflict rules are
 * the pure ones in lib/domain/sync-outcome (R11).
 */

type Tx = Parameters<Parameters<typeof withTx>[0]>[0];
const NL = String.fromCharCode(10);
const { request, requestHistory, shortfall, shortfallHistory, offlineOp, user } = schema;

const time = (d: Date) => ampm(d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" }));
/** "Done offline at 10:32 AM · synced 11:05 AM", added to the note of an applied action. */
export const offlineLine = (doneAt: Date, now: Date) => `Done offline at ${time(doneAt)} · synced ${time(now)}`;

const PART: Record<SyncItem["kind"], string> = { complete_stage: "Complete", complete_shortfall: "Shortfall sent on", report_shortfall: "Shortfall", staff_action: "Move" };

/** A refused part of a group: rolls the group's transaction back. */
class Refused extends Error {
  constructor(readonly item: SyncItem, readonly reason: RefuseReason, readonly words: string) { super(words); }
}

/** Order history as the rules need it, with each actor's name. */
async function orderFacts(tx: Tx, requestId: string): Promise<HistoryFact[]> {
  const rows = await tx.select({ kind: requestHistory.kind, data: requestHistory.data, name: user.name }).from(requestHistory)
    .leftJoin(user, eq(user.id, requestHistory.actorId)).where(eq(requestHistory.requestId, requestId)).orderBy(asc(requestHistory.at));
  return rows.map((r) => ({ kind: r.kind, stage: r.data?.stage ?? null, actorName: r.name }));
}

async function shortfallFacts(tx: Tx, shortfallId: string): Promise<HistoryFact[]> {
  const rows = await tx.select({ kind: shortfallHistory.kind, data: shortfallHistory.data, name: user.name }).from(shortfallHistory)
    .leftJoin(user, eq(user.id, shortfallHistory.actorId)).where(eq(shortfallHistory.shortfallId, shortfallId)).orderBy(asc(shortfallHistory.at));
  return rows.map((r) => ({ kind: r.kind, stage: (r.data as { stage?: string } | null)?.stage ?? null, actorName: r.name }));
}

/** What the rules say about one item, given the database as it is inside the group's transaction. */
async function decide(tx: Tx, it: SyncItem): Promise<Outcome & { requestId?: string }> {
  if (it.kind === "complete_shortfall") {
    const sf = await tx.query.shortfall.findFirst({ where: eq(shortfall.code, it.code) });
    return { ...shortfallNextOutcome({ expectAt: it.expectAt, shortfall: sf ?? null, history: sf ? await shortfallFacts(tx, sf.id) : [] }), requestId: sf?.requestId };
  }
  const r = await tx.query.request.findFirst({ where: and(eq(request.code, it.code), eq(request.type, "order")) });
  const history = r ? await orderFacts(tx, r.id) : [];
  if (it.kind === "report_shortfall") return { ...reportOutcome({ expectAt: it.expectAt, order: r ?? null, history }), requestId: r?.id };
  const order = r ? { at: r.at, openShortfalls: await openShortfallCount(r.id, tx) } : null;
  return { ...completeOutcome({ expectAt: it.expectAt, order, history }), requestId: r?.id };
}

/** Runs one item inside the group's transaction. */
async function applyOne(tx: Tx, actor: Actor, it: SyncItem, now: Date): Promise<{ result: SyncResult; effects?: () => void }> {
  ringStaff(it.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const d = await decide(tx, it);
  const done = new Date(it.doneAt);
  if (d.do === "refuse") throw new Refused(it, d.reason, d.message);
  if (d.do === "already_done") {
    // Nothing moves again; the device's work is kept in the history (spec FR-024).
    const input = (it.input ?? {}) as { note?: string };
    if (d.requestId) {
      const [o] = await tx.select({ rev: request.rev }).from(request).where(eq(request.id, d.requestId));
      await tx.insert(requestHistory).values(withKinds({
        requestId: d.requestId, fromLabel: PART[it.kind], toLabel: PART[it.kind], kind: "offline_already_done", action: OFFLINE_ALREADY_DONE, rev: o?.rev ?? 0, actorId: actor.user.id,
        note: [`${d.message} · ${PART[it.kind]} ${it.code} pressed offline at ${time(done)}`, input.note ?? ""].filter(Boolean).join("\n"),
      }));
    }
    return { result: { id: it.id, ok: true, outcome: "already_done", message: d.message } };
  }
  const opts = { tx, offline: true };
  const stamp = offlineLine(done, now);
  const withStamp = <T extends { note?: string }>(x: T): T => ({ ...x, note: [x.note ?? "", stamp].filter(Boolean).join("\n") });
  const input = (it.input ?? {}) as Record<string, unknown>;
  const res = it.kind === "complete_stage"
    ? await completeOrderStageFor(actor, it.code, String(input.note ?? "") ? `${input.note}\n${stamp}` : stamp, input.form, opts)
    : it.kind === "complete_shortfall"
      ? await moveShortfallFor(actor, withStamp({ ...input, code: it.code, action: "next", note: String(input.note ?? "") }), opts)
      : await reportShortfallFor(actor, { ...input, code: it.code }, opts);
  // A normal check failed (pieces left, a form field…): the whole group is not applied.
  if (!res.ok) throw new Refused(it, it.kind === "report_shortfall" ? "pieces" : "invalid", res.error);
  return { result: { id: it.id, ok: true, outcome: "applied", message: "code" in res && res.code ? `Saved as ${res.code}` : undefined }, effects: res.effects };
}

/** After-commit work (bells, signals, size locks). The change is already saved: a failure here must not make the device
 * send again, so it is logged, never thrown. */
function quietly(fn?: () => void) {
  try { fn?.(); } catch (e) { console.error("offline sync after-commit:", e); }
}

const opRow = (it: SyncItem, userId: string, r: SyncResult) => ({
  id: it.id, userId, kind: it.kind, code: it.code, expectAt: it.expectAt, outcome: r.outcome, doneAt: new Date(it.doneAt),
  result: { ok: r.ok, outcome: r.outcome, message: r.message, reason: r.reason } satisfies OfflineOpResult,
});

/** The actor for a production item: the user acting as the stage the device saw (phase 1 kinds are stage buttons). */
export const actorFor = (u: { id: string; department: string | null; roles: string[] }, it: SyncItem): Actor | null => {
  // A workflow move says which role pressed it; the production buttons act as the stage they saw.
  const role = it.kind === "staff_action" ? it.role ?? it.expectAt : it.expectAt;
  return u.roles.includes(role) ? { activeRole: role, user: { id: u.id, department: u.department } } : null;
};

/**
 * Applies a device's batch: groups in the order of their first item, each all or nothing. Returns one result per
 * item. Throws only on a server/database failure (the device then retries; nothing was half-applied).
 */
export async function applyBatch(u: { id: string; department: string | null; roles: string[] }, items: SyncItem[], now = new Date()): Promise<SyncResult[]> {
  const out = new Map<string, SyncResult>();
  // A repeat (the answer was lost, the app closed mid-send): the stored first result, never a second change.
  const seen = await db().select().from(offlineOp).where(inArray(offlineOp.id, items.map((i) => i.id)));
  for (const s of seen) out.set(s.id, { id: s.id, ...s.result, reason: s.result.reason as RefuseReason | undefined });

  const groups = new Map<string, SyncItem[]>();
  for (const it of [...items].sort((a, b) => a.seq - b.seq)) {
    if (out.has(it.id)) continue;
    groups.set(it.group, [...(groups.get(it.group) ?? []), it]);
  }

  for (const group of groups.values()) {
    const noRole = group.find((it) => !actorFor(u, it));
    if (noRole) {
      await refuseGroup(u.id, group, noRole, "invalid", "This account can no longer do this", out, now);
      continue;
    }
    // A workflow move runs in its own transaction (the same one the online button uses), one per group.
    if (group[0].kind === "staff_action") {
      const it = group[0];
      const r = await db().query.request.findFirst({ where: eq(request.code, it.code), columns: { at: true, rev: true } });
      const d = staffActionOutcome({ expectAt: it.expectAt, expectRev: it.expectRev, request: r ?? null });
      if (d.do === "refuse") { await refuseGroup(u.id, group, it, d.reason, d.message, out, now); continue; }
      const input = (it.input ?? {}) as { note?: string };
      const note = [input.note ?? "", offlineLine(new Date(it.doneAt), now)].filter(Boolean).join(NL);
      const res = await staffActionFor(actorFor(u, it)!, { ...input, code: it.code, note });
      if (!res.ok) { await refuseGroup(u.id, group, it, "invalid", res.error, out, now); continue; }
      const result: SyncResult = { id: it.id, ok: true, outcome: "applied" };
      await db().insert(offlineOp).values(opRow(it, u.id, result)).onConflictDoNothing();
      out.set(it.id, result);
      continue;
    }
    try {
      const done = await withTx(async (tx) => {
        const list: { result: SyncResult; effects?: () => void }[] = [];
        for (const it of group) list.push(await applyOne(tx, actorFor(u, it)!, it, now));
        await tx.insert(offlineOp).values(group.map((it, i) => opRow(it, u.id, list[i].result)));
        return list;
      });
      done.forEach((d) => { out.set(d.result.id, d.result); quietly(d.effects); });
    } catch (e) {
      if (!(e instanceof Refused)) throw e;
      await refuseGroup(u.id, group, e.item, e.reason, e.words, out, now);
    }
  }
  return items.map((it) => out.get(it.id)!);
}

/** Records a refused group: every item answered "refused" with the refused part's words, one grey history row. */
async function refuseGroup(userId: string, group: SyncItem[], part: SyncItem, reason: RefuseReason, words: string, out: Map<string, SyncResult>, now: Date) {
  ringStaff(group.map((it) => it.code)); // Offline copies of the accounts this order shows to are saved again (after the response).
  const message = group.length > 1 ? refusedGroupMessage(PART[part.kind], words) : words;
  const results = group.map((it): SyncResult => ({ id: it.id, ok: false, outcome: "refused", reason, message }));
  await withTx(async (tx) => {
    const orderCode = part.kind === "complete_shortfall"
      ? (await tx.query.shortfall.findFirst({ where: eq(shortfall.code, part.code) }))?.requestId
      : (await tx.query.request.findFirst({ where: eq(request.code, part.code), columns: { id: true } }))?.id;
    if (orderCode) {
      const [o] = await tx.select({ rev: request.rev }).from(request).where(eq(request.id, orderCode));
      await tx.insert(requestHistory).values(withKinds({
        // To Admin (FR-027, T046): Admin's bell tells them offline work was not applied (taken back, a lost shortfall…).
        requestId: orderCode, fromLabel: PART[part.kind], toLabel: ADMIN_LABEL, kind: "offline_not_applied", action: OFFLINE_NOT_APPLIED, rev: o?.rev ?? 0, actorId: userId,
        note: `${group.map((it) => PART[it.kind]).join(" + ")} pressed offline at ${time(new Date(group[0].doneAt))} · not applied: ${words} · ${time(now)}`,
      }));
    }
    await tx.insert(offlineOp).values(group.map((it, i) => opRow(it, userId, results[i]))).onConflictDoNothing();
  });
  results.forEach((r) => out.set(r.id, r));
  // Admin hears about work that could not be saved (taken back, lost shortfall: spec FR-027, T046).
  quietly(ringAdmin);
}
