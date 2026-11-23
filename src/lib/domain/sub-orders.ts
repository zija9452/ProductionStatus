/**
 * Per-article order parts (feature 014, owner 2026-11-06): one customer order OR-n is made of parts OR-n-1 … OR-n-k,
 * one per article, each moving through production on its own. A part of an article whose design is not approved yet
 * waits "on hold" and is released when that article is approved. Pure rules, shared by server and client.
 */
import type { Holder } from "./request";

/** "OR-1001-3": part k of order OR-1001 (always with "-k", also for one part). */
export const partCode = (groupCode: string, k: number) => `${groupCode}-${k}`;

/** History of a part placed on hold, and of its release (Admin's bell says "OR-n-k · design approved, ready to start"). */
export const ON_HOLD_LABEL = "On hold";
export const ON_HOLD_ACTION = "On hold · waiting for design approval";
export const RELEASED_ACTION = "Design approved · ready to start";
export const CANCELLED_ACTION = "Cancelled by Admin";

/** Said when someone tries to move a held part (a stale tab, a forced call). */
export const HOLD_MSG = "This article is on hold until its design is approved.";

/**
 * One part per ordered article, numbered 1, 2, … in the order picked. A part is held when its article's design is
 * still pending; never for an old design (no design to wait for) or an add-on (only delivered articles).
 */
export function splitOrder<L extends { pending: boolean; old?: boolean }>(lines: L[], kind: "new" | "addon"): (L & { partNo: number; hold: boolean })[] {
  return lines.map((l, i) => ({ ...l, partNo: i + 1, hold: kind === "new" && !l.old && l.pending }));
}

/** An article change that approves it (it was not approved, now is, with a Rev): its held parts are released. */
export const releases = (before: { stage: string | null }, after: { stage: string | null; approvedRev: number | null }) =>
  before.stage !== "approved" && after.stage === "approved" && after.approvedRev !== null;

/** Only Admin can cancel a part, and only while it is held (with a note). */
export const canCancelPart = (at: Holder, role: string) => role === "admin" && at === "hold";

type Part = { at: Holder; packedAt: Date | null };
const live = (parts: Part[]) => parts.filter((p) => p.at !== "cancelled");
// Packed and waiting, at Shipment, or dispatched (owner 2026-11-12: Packed → Shipment → dispatched).
const packed = (p: Part) => p.at === "done" || p.at === "shipment" || (p.at === "packing" && p.packedAt !== null);

/** Every part (cancelled ones aside) is packed or already dispatched: the order can go together. */
export const canDispatchGroup = (parts: Part[]) => live(parts).every(packed);

/** How many parts a packed part still waits for. */
export const waitingParts = (parts: Part[]) => live(parts).filter((p) => !packed(p)).length;

/**
 * The order's one-line status for the customer (owner 2026-11-06: only parts really in production say so), e.g.
 * "2 submitted · 2 waiting for your approval". Submitted = with Admin, not started; being prepared = J&S is making
 * the print files; in production = Printing to Packing.
 */
export function groupStatus(parts: (Part & { started?: boolean; testPrint?: string })[]): string {
  const PROD: Holder[] = ["printing", "transfer", "cutting", "received", "stitching", "finishing", "packing", "shipment"];
  const n = (f: (p: Part & { started?: boolean; testPrint?: string }) => boolean) => parts.filter(f).length;
  // A test print with the customer is their move, said apart from the mockup approval (owner 2026-11-06).
  const tp = (p: { at: Holder; testPrint?: string }) => p.at === "client" && p.testPrint === "customer";
  return [
    [n((p) => p.at === "admin" && !p.started), "submitted"],
    // Camera is part of the test print, on the design side, not production (owner 2026-11-13).
    [n((p) => ["admin", "incharge", "designer", "checker", "camera", "client", "client_q"].includes(p.at) && !(p.at === "admin" && !p.started) && !tp(p)), "preparing print files"],
    [n(tp), "test print waiting for your approval"],
    [n((p) => PROD.includes(p.at)), "in production"],
    [n((p) => p.at === "hold"), "waiting for mockup approval"],
    [n((p) => p.at === "done"), "dispatched"],
    [n((p) => p.at === "cancelled"), "cancelled"],
  ].filter(([c]) => c).map(([c, w]) => `${c} ${w}`).join(" · ");
}

/**
 * Where a held part's design is now, for its banner (014): "with the designer · Subhan", "waiting for your approval".
 * The customer is told about J&S, not who inside J&S.
 */
export function holdWith(stage: string | null, forCustomer: boolean, designer?: string | null): string {
  if (stage === "client") return forCustomer ? "mockup waiting for your approval" : "with the customer for approval";
  if (forCustomer) return "being designed by J&S";
  if (stage === "designer") return `with the designer${designer ? ` · ${designer}` : ""}`;
  if (stage === "incharge") return "with the Mockup Incharge";
  if (stage === "admin") return "with Admin";
  return "being designed";
}
