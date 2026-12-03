"use client";

import { afterResult, due, recoverStale, retryNow, type OutboxItem, type SendResult } from "@/lib/domain/outbox";
import { offlineDb } from "./db";
import { checkNow, isOffline, markOffline, markOnline, onConnectivity } from "./connectivity";
import { MAX_SYNC_ITEMS, SYNC_VERSION, type SyncResponse } from "./schema";

/**
 * Spec 019 (research R7): sends the pending list. One sender per device (Web Locks, also across tabs); groups in seq
 * order; network trouble = wait and retry with a growing wait; a refusal = needs attention; signed out = pause.
 */
const DONE_KEEP_MS = 24 * 60 * 60 * 1000;
const TICK_MS = 10_000;

type Who = { userId: string; userHash: string };
type Listener = () => void;
const synced = new Set<Listener>();
/** Called after actions reached the server (the page refreshes then). */
export const onSynced = (l: Listener) => { synced.add(l); return () => synced.delete(l); };

let who: Who | null = null;
/** The account the sender works for (null before sign-in is known, or outside the staff app). */
export const currentWho = () => who;
const whoWaiters = new Set<() => void>();
/**
 * The account, waiting up to `ms` for the session to start (the list can be ready before it; skipping then meant an
 * order was never saved, owner's screenshot 2026-12-02). Null outside the staff app.
 */
export function waitForWho(ms = 15_000): Promise<Who | null> {
  if (who) return Promise.resolve(who);
  return new Promise((ok) => {
    const done = () => { clearTimeout(t); whoWaiters.delete(done); ok(who); };
    const t = setTimeout(done, ms);
    whoWaiters.add(done);
  });
}
let running = false;

const mine = async () => (who ? offlineDb.outbox.where("userHash").equals(who.userHash).toArray() : []);
const save = (items: OutboxItem[]) => offlineDb.outbox.bulkPut(items);

/** HTTP answer → what happened to each item. */
async function send(items: OutboxItem[]): Promise<Map<string, SendResult>> {
  const all = (r: SendResult) => new Map(items.map((x) => [x.id, r]));
  let res: Response;
  try {
    res = await fetch("/api/sync", {
      method: "POST", headers: { "content-type": "application/json" }, cache: "no-store",
      body: JSON.stringify({
        v: SYNC_VERSION,
        items: items.map((x) => ({ id: x.id, group: x.group, seq: x.seq, userId: who!.userId, kind: x.kind, code: x.code, expectAt: x.expectAt, doneAt: x.doneAt, input: x.input,
          ...(x.expectRev !== undefined ? { expectRev: x.expectRev } : {}), ...(x.role ? { role: x.role } : {}) })),
      }),
    });
  } catch {
    markOffline();
    return all({ kind: "network" });
  }
  markOnline();
  if (res.status === 401 || res.status === 409) return all({ kind: "signed_out" });
  if (res.status >= 500 || res.status === 429) return all({ kind: "network" });
  if (!res.ok) return all({ kind: "refused", message: "Could not be sent. Remove it and do it again." });
  const body = (await res.json()) as SyncResponse;
  return new Map(body.results.map((r) => [r.id, r.ok
    ? { kind: "ok", outcome: r.outcome === "already_done" ? "already_done" : "applied", message: r.message } as SendResult
    : { kind: "refused", message: r.message ?? "Not applied" } as SendResult]));
}

async function runOnce(): Promise<boolean> {
  if (!who || isOffline()) return false;
  const now = Date.now();
  const batch = due(await mine(), now, MAX_SYNC_ITEMS);
  if (!batch.length) return false;
  await save(batch.map((x) => ({ ...x, state: "sending", sentAt: now })));
  const results = await send(batch);
  const after = batch.map((x) => afterResult({ ...x, state: "sending" }, results.get(x.id) ?? { kind: "network" }, Date.now()));
  await save(after);
  if (after.some((x) => x.state === "done")) {
    await offlineDb.meta.update("owner", { lastSyncAt: Date.now() });
    synced.forEach((l) => l());
  }
  return after.every((x) => x.state !== "waiting");
}

/** Send now (Sync tap, a new action, internet back). Never two at once on this device. */
export async function syncNow(): Promise<void> {
  if (!who || running) return;
  running = true;
  try {
    const go = async () => { while (await runOnce()); };
    if ("locks" in navigator) await navigator.locks.request("jns-offline-sync", { ifAvailable: true }, async (lock) => { if (lock) await go(); });
    else await go();
  } finally {
    running = false;
  }
}

/** Starts the sender for the signed-in account; returns a stop function. */
export function startRunner(w: Who): () => void {
  who = w;
  [...whoWaiters].forEach((f) => f());
  void (async () => {
    // The app closed mid-send last time, or old finished items: tidy up first.
    const now = Date.now();
    const items = recoverStale(await mine(), now);
    await save(items.filter((x) => x.state !== "done" || now - (x.sentAt ?? 0) < DONE_KEEP_MS));
    await offlineDb.outbox.filter((x) => x.userHash === w.userHash && x.state === "done" && now - (x.sentAt ?? 0) >= DONE_KEEP_MS).delete();
    // Signed in again as the same user: paused items may go.
    await save((await mine()).filter((x) => x.paused).map((x) => ({ ...x, paused: false })));
    void syncNow();
  })();
  const back = onConnectivity(async () => {
    if (isOffline()) return;
    // Internet back: everything waiting may go now (SC-003), not after a long wait.
    await save(retryNow(await mine(), Date.now()));
    void syncNow();
  });
  const visible = () => { if (document.visibilityState === "visible") { void checkNow(); void syncNow(); } };
  document.addEventListener("visibilitychange", visible);
  // Every 10 s: if the browser says online while we think offline, check with the server; then send what is due.
  const timer = setInterval(() => { if (isOffline() && navigator.onLine) void checkNow(); void syncNow(); }, TICK_MS);
  return () => { who = null; back(); document.removeEventListener("visibilitychange", visible); clearInterval(timer); };
}
