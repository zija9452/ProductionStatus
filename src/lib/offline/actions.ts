"use client";

import { completeOrderStage, runStaffAction } from "@/app/(staff)/app/work-actions";
import { savedDetail } from "./details";
import { moveShortfallAction, reportShortfallAction } from "@/app/(staff)/app/shortfall-actions";
import { groupFor, nextSeq, type OutboxItem } from "@/lib/domain/outbox";
import { planComplete } from "@/lib/domain/production";
import type { Holder } from "@/lib/domain/request";
import { isNetworkError, isOffline, markOffline } from "./connectivity";
import { offlineDb } from "./db";
import { currentWho, syncNow } from "./runner";
import type { OfflineKind } from "./schema";

/**
 * Spec 019: the production buttons work the same with or without internet. Online they call the server exactly as
 * before; offline (or when the call fails for a network reason) the same checks run here and the action goes to the
 * pending list, to be sent by itself later (FR-012).
 */
export type ActResult = { ok: true; queued?: boolean } | { ok: false; error: string };

/** Adds an action to this account's pending list (one order's actions share a group: all or nothing). */
export async function queueAction(a: { kind: OfflineKind; code: string; orderCode: string; expectAt: string; input: unknown; expectRev?: number; role?: string }): Promise<void> {
  const who = currentWho();
  if (!who) throw new Error("Offline actions need a signed-in staff account.");
  await offlineDb.transaction("rw", offlineDb.outbox, async () => {
    const all = await offlineDb.outbox.toArray();
    const item: OutboxItem = {
      id: crypto.randomUUID(), seq: nextSeq(all), group: groupFor(all.filter((x) => x.userHash === who.userHash), { kind: a.kind, orderCode: a.orderCode }),
      userHash: who.userHash, kind: a.kind, code: a.code, orderCode: a.orderCode, expectAt: a.expectAt,
      doneAt: new Date().toISOString(), input: a.input, state: "waiting", tries: 0, nextTryAt: Date.now(),
      ...(a.expectRev !== undefined ? { expectRev: a.expectRev } : {}), ...(a.role ? { role: a.role } : {}),
    };
    await offlineDb.outbox.add(item);
  });
  void syncNow();
}

/** Shortfalls this device reported on an order that are not sent yet (they count like open ones). */
export const pendingShortfalls = async (orderCode: string) => {
  const who = currentWho();
  if (!who) return 0;
  return offlineDb.outbox.filter((x) => x.userHash === who.userHash && x.kind === "report_shortfall" && x.code === orderCode
    && (x.state === "waiting" || x.state === "sending")).count();
};

const network = isNetworkError;

/**
 * Complete an order at the stage `d` shows (with that stage's form), online or into the pending list.
 * `openShortfalls`: open shortfalls the detail showed (Packed waits for them, FR-002b).
 */
export async function completeOrQueue(d: { code: string; at: string; role: string; openShortfalls: number }, note: string, form?: unknown): Promise<ActResult> {
  if (!isOffline() || !currentWho()) {
    try {
      return await completeOrderStage(d.code, note, form);
    } catch (e) {
      if (!network(e) || !currentWho()) throw e;
      markOffline();
    }
  }
  // The same rule as the server before queueing, with this device's own unsent shortfalls counted too.
  const plan = planComplete(d.role, d.at as Holder, d.openShortfalls + await pendingShortfalls(d.code));
  if ("error" in plan) return { ok: false, error: plan.error };
  await queueAction({ kind: "complete_stage", code: d.code, orderCode: d.code, expectAt: d.at, input: { note, form } });
  return { ok: true, queued: true };
}

/** What `completeOrQueue` needs from an open order's detail. */
export const stageOf = (d: { r: { code: string; at: string }; role: string; shortfalls: unknown[] }) =>
  ({ code: d.r.code, at: d.r.at, role: d.role, openShortfalls: d.shortfalls.length });

/** Online first; on a network failure (or offline) `queue` runs instead. */
async function onlineOr<T extends { ok: boolean }>(online: () => Promise<T>, queue: () => Promise<T>): Promise<T> {
  if (!isOffline() || !currentWho()) {
    try {
      return await online();
    } catch (e) {
      if (!network(e) || !currentWho()) throw e;
      markOffline();
    }
  }
  return queue();
}

/** A shortfall card sent on at the stage (FR-002 b), with Printing's / Transfer's form when that stage needs it. */
export function shortfallNextOrQueue(sf: { code: string; at: string; orderCode: string }, run?: unknown): Promise<ActResult> {
  return onlineOr<ActResult>(
    () => moveShortfallAction({ code: sf.code, action: "next", note: "", designerId: null, run }),
    async () => {
      await queueAction({ kind: "complete_shortfall", code: sf.code, orderCode: sf.orderCode, expectAt: sf.at, input: { note: "", run } });
      return { ok: true, queued: true };
    },
  );
}

type ReportInput = Parameters<typeof reportShortfallAction>[0];
/**
 * Report a shortfall (FR-002 c): offline it waits in the pending list ("New shortfall · code after sync", FR-002a);
 * the server checks pieces, parts and lists again when it arrives.
 */
export function reportOrQueue(input: ReportInput, stage: string): Promise<(ActResult & { code?: string })> {
  return onlineOr<ActResult & { code?: string }>(
    () => reportShortfallAction(input),
    async () => {
      if (!input.dept || !input.mistakeEmployeeId) return { ok: false, error: "Choose whose mistake it was." };
      await queueAction({ kind: "report_shortfall", code: input.code, orderCode: input.code, expectAt: stage, input });
      return { ok: true, queued: true };
    },
  );
}

/** What the move buttons send (the server checks it with its own schema). */
type StaffActionInput = { code: string; files?: unknown[]; [key: string]: unknown };

/**
 * Any workflow move (forward, assign, approve, back, produce, checked, test print moves…), whatever the button is called
 * in each account (owner 2026-12-02): online as before; with no internet it waits in the pending list, the request
 * leaves the list at once, and it is sent by itself later. Where the request is and its Rev come from the copy saved on
 * this device. Moves that upload files need the internet.
 */
export function staffAction(input: StaffActionInput): Promise<ActResult> {
  return onlineOr<ActResult>(
    () => runStaffAction(input),
    async () => {
      if (input.files?.length) return { ok: false, error: "No internet connection. Files can't be uploaded offline: try again when it is back." };
      const saved = await savedDetail<{ r: { at: string; rev: number }; role?: string }>(input.code);
      if (!saved) return { ok: false, error: "No internet connection. This request is not saved on this device yet." };
      await queueAction({ kind: "staff_action", code: input.code, orderCode: input.code, expectAt: saved.data.r.at, expectRev: saved.data.r.rev, role: saved.data.role, input });
      return { ok: true, queued: true };
    },
  );
}
