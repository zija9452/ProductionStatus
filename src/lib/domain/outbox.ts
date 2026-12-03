/**
 * Spec 019: the device's pending list (outbox) rules. Pure: no IndexedDB, no fetch, no clock (time is passed in), so
 * the same rules are unit-tested and used by the sync runner (data-model.md "outbox" state machine).
 *
 *   waiting ──send──► sending ──ok──────────► done
 *      ▲                 │──network/5xx────► waiting (tries + 1, later)
 *      │                 │──signed out─────► waiting (paused until the same user signs in)
 *      │                 └──refused────────► attention (a person decides: Send again / Remove)
 *      └── app start: a `sending` item older than 60 s → waiting (the app closed mid-send)
 */
import type { OfflineKind } from "../offline/schema.ts";

export type OutboxState = "waiting" | "sending" | "done" | "attention";

export type OutboxItem = {
  /** uuid made on the device = offline_op.id on the server. */
  id: string;
  /** Increasing per device: the send order. */
  seq: number;
  /** `<order code>#<n>`: one order's actions, applied all or nothing. */
  group: string;
  userHash: string;
  kind: OfflineKind;
  code: string;
  expectAt: string;
  doneAt: string;
  /** What the online Server Action takes for this kind. */
  input: unknown;
  state: OutboxState;
  tries: number;
  /** ms epoch: not sent before this. */
  nextTryAt: number;
  /** ms epoch when the last send started (crash recovery). */
  sentAt?: number;
  /** Server words: "Already completed by …" (done) or the reason (attention). */
  message?: string;
  /** Signed out: wait for the same user to sign in again. */
  paused?: boolean;
  /** For grouping: the order this action belongs to (a shortfall card's order). */
  orderCode?: string;
  /** staff_action: the request's Rev the person saw, and the role they acted as. */
  expectRev?: number;
  role?: string;
};

export const BACKOFF_BASE_MS = 5_000;
export const BACKOFF_MAX_MS = 60_000;
export const STALE_SENDING_MS = 60_000;

/** Wait before try `tries` (1 = first retry): 5 s, 10 s, 20 s … up to 60 s, ±20 % so devices don't retry together. */
export function backoffMs(tries: number, random: () => number = Math.random): number {
  const plain = Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * 2 ** Math.max(0, tries - 1));
  return Math.round(plain * (0.8 + 0.4 * random()));
}

export type SendResult =
  | { kind: "ok"; outcome: "applied" | "already_done"; message?: string }
  | { kind: "refused"; message: string }
  | { kind: "network" }
  | { kind: "signed_out" };

/** The item after its send finished. */
export function afterResult(item: OutboxItem, r: SendResult, now: number, random: () => number = Math.random): OutboxItem {
  switch (r.kind) {
    case "ok": return { ...item, state: "done", message: r.message, paused: false };
    case "refused": return { ...item, state: "attention", message: r.message };
    case "signed_out": return { ...item, state: "waiting", paused: true };
    case "network": {
      const tries = item.tries + 1;
      return { ...item, state: "waiting", tries, nextTryAt: now + backoffMs(tries, random) };
    }
  }
}

/**
 * Items to send now: waiting, due, not paused, in seq order, up to `limit` items, and never half a group (a group
 * that would not fit waits for the next send).
 */
export function due(items: OutboxItem[], now: number, limit: number): OutboxItem[] {
  const ready = items.filter((x) => x.state === "waiting" && !x.paused && x.nextTryAt <= now).sort((a, b) => a.seq - b.seq);
  // A group goes only when all of its unsent items are ready (one order's actions travel together).
  const blocked = new Set(items.filter((x) => (x.state === "waiting" && (x.paused || x.nextTryAt > now)) || x.state === "sending").map((x) => x.group));
  const out: OutboxItem[] = [];
  const groups = new Map<string, OutboxItem[]>();
  for (const x of ready) if (!blocked.has(x.group)) groups.set(x.group, [...(groups.get(x.group) ?? []), x]);
  for (const g of groups.values()) {
    if (out.length + g.length > limit) break;
    out.push(...g);
  }
  return out;
}

/** Internet is back: every waiting item may go now (spec SC-003: within 30 s, not after a long backoff). */
export const retryNow = (items: OutboxItem[], now: number): OutboxItem[] =>
  items.map((x) => (x.state === "waiting" ? { ...x, nextTryAt: now } : x));

/** App start: items left `sending` by a closed app go back to waiting (the server answers a repeat with its first result). */
export const recoverStale = (items: OutboxItem[], now: number): OutboxItem[] =>
  items.map((x) => (x.state === "sending" && now - (x.sentAt ?? 0) > STALE_SENDING_MS ? { ...x, state: "waiting" } : x));

export const nextSeq = (items: OutboxItem[]): number => items.reduce((m, x) => Math.max(m, x.seq), 0) + 1;

/**
 * The group for a new action on `orderCode` (research R11c): it joins the order's open group (unsent, and not yet
 * closed by the order's Complete), else a new one. Only an order Complete closes a group.
 */
export function groupFor(items: OutboxItem[], a: { kind: OfflineKind; orderCode: string }): string {
  const mine = items.filter((x) => (x.orderCode ?? x.code) === a.orderCode);
  const n = (g: string) => Number(g.slice(g.lastIndexOf("#") + 1)) || 0;
  // A workflow move (spec 019 staff_action) is its own group: it runs in its own transaction on the server.
  if (a.kind === "staff_action") return `${a.orderCode}#${mine.reduce((m, x) => Math.max(m, n(x.group)), 0) + 1}`;
  const open = mine.filter((x) => x.state === "waiting" || x.state === "attention");
  const closed = new Set(mine.filter((x) => x.kind === "complete_stage").map((x) => x.group));
  const current = open.map((x) => x.group).find((g) => !closed.has(g));
  if (current) return current;
  return `${a.orderCode}#${mine.reduce((m, x) => Math.max(m, n(x.group)), 0) + 1}`;
}
