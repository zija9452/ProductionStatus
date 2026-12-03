/**
 * Spec 019 conflict rules (research R11, R11b): what the server does with an action a device saved while offline.
 * Pure: the caller loads the order (or shortfall) as it is now and its history, oldest first, with the actor's name.
 * Almost everything is accepted; an action is refused only where applying it would make wrong goods.
 */
import { STAGE_NAME, type Stage } from "./roles.ts";
import type { RefuseReason } from "../offline/schema.ts";

export type Outcome = { do: "apply" } | { do: "already_done"; message: string } | { do: "refuse"; reason: RefuseReason; message: string };

/** One history row, as much as the rules need. `stage`: the stage a "stage_completed" row is about. */
export type HistoryFact = { kind: string; stage?: string | null; actorName: string | null };

/** Rows that mean Admin took a test print order back (a TP change accepted, the customer approved an earlier Rev). */
const TAKEN_BACK = new Set(["tp_change_accepted", "tp_approved"]);

const stageName = (s: string) => STAGE_NAME[s as Stage] ?? s;
const by = (name: string | null) => `Already completed by ${name ?? "a colleague"}`;

/** Did this row finish work at `stage`? Packing writes "packed" / "packed_waiting" instead of "stage_completed". */
const completes = (h: HistoryFact, stage: string) =>
  (h.kind === "stage_completed" && h.stage === stage) || (stage === "packing" && (h.kind === "packed" || h.kind === "packed_waiting"));

/** Why the order left `expectAt`: the newest row that either completed that stage or took the order back. */
function whyLeft(history: HistoryFact[], expectAt: string): { by: "colleague"; name: string | null } | { by: "admin" } | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const h = history[i];
    if (completes(h, expectAt)) return { by: "colleague", name: h.actorName };
    if (TAKEN_BACK.has(h.kind)) return { by: "admin" };
  }
  return null;
}

/** An order's Complete (FR-024…028). */
export function completeOutcome(a: { expectAt: string; order: { at: string; openShortfalls: number } | null; history: HistoryFact[] }): Outcome {
  if (!a.order) return { do: "refuse", reason: "not_found", message: "Order not found" };
  if (a.order.at === a.expectAt) {
    // Packed keeps an order while pieces are in a shortfall (production.ts planComplete); say it calmly.
    if (a.expectAt === "packing" && a.order.openShortfalls > 0) {
      return { do: "refuse", reason: "shortfall_open", message: "Admin added a shortfall · wait for the missing pieces" };
    }
    return { do: "apply" };
  }
  const why = whyLeft(a.history, a.expectAt);
  if (why?.by === "colleague") return { do: "already_done", message: by(why.name) };
  if (why?.by === "admin") return { do: "refuse", reason: "taken_back", message: "Taken back by Admin" };
  return { do: "refuse", reason: "moved", message: `This order is no longer at ${stageName(a.expectAt)}` };
}

/** A shortfall reported on an order (FR-023a). Pieces, parts and lists are checked by the normal report code after this. */
export function reportOutcome(a: { expectAt: string; order: { at: string } | null; history: HistoryFact[] }): Outcome {
  if (!a.order) return { do: "refuse", reason: "not_found", message: "Order not found" };
  if (a.order.at === a.expectAt) return { do: "apply" };
  const why = whyLeft(a.history, a.expectAt);
  if (why?.by === "colleague") {
    return { do: "refuse", reason: "moved", message: `${by(why.name)} · your shortfall was not saved, ask Admin to create it` };
  }
  if (why?.by === "admin") return { do: "refuse", reason: "taken_back", message: "Taken back by Admin" };
  return { do: "refuse", reason: "moved", message: `This order is no longer at ${stageName(a.expectAt)}` };
}

/** A shortfall card sent on ("next") at a stage (FR-023b). */
export function shortfallNextOutcome(a: { expectAt: string; shortfall: { at: string; status: string } | null; history: HistoryFact[] }): Outcome {
  if (!a.shortfall) return { do: "refuse", reason: "not_found", message: "Shortfall not found" };
  if (a.shortfall.status === "merged") return { do: "already_done", message: "Already joined its order" };
  if (a.shortfall.status === "cancelled") return { do: "refuse", reason: "cancelled", message: "Cancelled by Admin" };
  if (a.shortfall.at === a.expectAt) return { do: "apply" };
  const why = whyLeft(a.history, a.expectAt);
  if (why?.by === "colleague") return { do: "already_done", message: by(why.name) };
  return { do: "refuse", reason: "moved", message: `This shortfall is no longer at ${stageName(a.expectAt)}` };
}

/** Where a request is, in words ("with the Filing Incharge"). */
const HOLDER_WORDS: Record<string, string> = {
  admin: "with Admin", incharge: "with the Filing Incharge", designer: "with the designer", checker: "with the Checker", camera: "with Camera",
  client: "with the customer", client_q: "with the customer", hold: "on hold", cancelled: "cancelled", done: "done",
};

/**
 * A workflow move (forward, assign, approve, back…) pressed offline: applied only if the request is still where and as
 * the person saw it (same holder, same Rev); otherwise someone else already acted on it.
 */
export function staffActionOutcome(a: { expectAt: string; expectRev?: number; request: { at: string; rev: number } | null }): Outcome {
  if (!a.request) return { do: "refuse", reason: "not_found", message: "Request not found" };
  if (a.request.at !== a.expectAt) {
    const now = HOLDER_WORDS[a.request.at] ?? `at ${stageName(a.request.at)}`;
    return { do: "refuse", reason: "moved", message: `Already moved on by someone else (now ${now})` };
  }
  if (a.expectRev !== undefined && a.request.rev !== a.expectRev) {
    return { do: "refuse", reason: "moved", message: "Changed meanwhile (new revision); open it again" };
  }
  return { do: "apply" };
}

/** Words for every action of a group that was not applied because one part was refused (all or nothing). */
export const refusedGroupMessage = (part: string, reason: string) => `Not sent · ${part}: ${reason}`;
