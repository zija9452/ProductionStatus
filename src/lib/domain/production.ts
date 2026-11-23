/** Production stage rules (spec §6.3; prototype `p_done`). Pure. */
import { STAGES, STAGE_NAME, type Stage } from "./roles";
import type { Holder } from "./request";
import type { HistoryData, HistoryKind } from "./history-kind";

export const PROD_MSG = {
  notYours: "This order is not at your stage.",
  shortfalls: (n: number) => `${n} shortfall${n === 1 ? "" : "s"} still open. It goes on to Shipment after they merge.`,
} as const;

export const isStage = (h: Holder): h is Stage => (STAGES as readonly string[]).includes(h);

/** printing → transfer → cutting → received → stitching → finishing → packed → shipment → done (dispatched). */
export function nextStage(s: Stage): Holder {
  const i = STAGES.indexOf(s);
  return i === STAGES.length - 1 ? "done" : STAGES[i + 1];
}

/** Packing may dispatch only when no shortfall of the order is open. */
export const canDispatch = (openShortfalls: number) => openShortfalls === 0;

/** Button label (prototype): "Complete · send to Cutting" / "Complete · mark dispatched". */
export function completeLabel(s: Stage): string {
  const n = nextStage(s);
  return n === "done" ? "Complete · mark dispatched" : `Complete · send to ${STAGE_NAME[n as Stage]}`;
}

/** `kind`/`data`: typed history (owner 2026-11-17), what the move is and which stage finished. */
export type CompleteMove = { to: Holder; kind: HistoryKind; data: HistoryData; action: string; fromLabel: string; toLabel: string };

/** The Complete move for a stage user, or an error. */
export function planComplete(role: string, at: Holder, openShortfalls: number): CompleteMove | { error: string } {
  if (!isStage(at) || role !== at) return { error: PROD_MSG.notYours };
  const to = nextStage(at);
  // Packed keeps the order while any of its pieces are in a shortfall (owner 2026-11-12); Shipment checks again.
  if ((at === "packing" || to === "done") && !canDispatch(openShortfalls)) return { error: PROD_MSG.shortfalls(openShortfalls) };
  return {
    to, kind: "stage_completed", data: { stage: at }, action: `${STAGE_NAME[at]} completed`, fromLabel: STAGE_NAME[at],
    toLabel: to === "done" ? "Dispatched" : STAGE_NAME[to as Stage],
  };
}

/**
 * Printing to Finishing report shortfalls (owner 2026-11-18: Printing and Transfer too, so a design mistake seen there
 * goes back to the Designing Incharge). Packing and Shipment do not.
 */
export const reportsShortfalls = (stage: string) => stage !== "packing" && stage !== "shipment";

/**
 * Admin's "Create shortfall" (owner 2026-11-18): the same stages and Packing too (not the Packing department itself),
 * on pieces not shipped yet.
 */
export const adminReportsShortfalls = (stage: string) => reportsShortfalls(stage) || stage === "packing";

/**
 * Packing (owner 2026-11-17): what reaches it is packed; it is not sent on from there one by one. Shipment will take
 * packed orders into a shipment it plans ("Create shipment"), so Packing has no Complete and no Shortfall.
 */
export const sendsOnItself = (stage: string) => stage !== "packing";

/**
 * The stage before this one, whose finishing date the stage's list and panel show first (owner 2026-11-12: Transfer
 * sees the print date, Cutting the transfer date, and so on). Null for Printing (before it is Designing).
 */
export function prevStage(s: Stage): Stage | null {
  const i = STAGES.indexOf(s);
  return i > 0 ? STAGES[i - 1] : null;
}

/** The history action of a stage finishing: "Cutting completed". */
export const completedAction = (s: Stage) => `${STAGE_NAME[s]} completed`;
