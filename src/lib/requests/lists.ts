import { isStage } from "@/lib/domain/production";
import { STAGES } from "@/lib/domain/roles";
import type { Department, Role } from "@/lib/domain/roles";
import type { Stage } from "@/lib/domain/roles";
import type { ListFilter } from "./queries";
import type { SfFilter } from "./shortfalls";

/**
 * The Inboxes with the Confirmations list (and chip) under the orders (owner 2026-11-20): Admin's Inbox, the Filing
 * Incharge's Inbox, a Filing Designer's My tasks. Their sidebar count adds the confirmations with that person.
 */
export function inboxHasConfirmations(role: string, department: Department | null, page: string): boolean {
  return (role === "admin" && page === "inbox")
    || (department === "filing" && ((role === "incharge" && page === "queue") || (role === "designer" && page === "tasks")));
}

/**
 * Confirmation entries to check (owner 2026-11-21): their own "Confirmations" chip on the Filing Checker's Inbox and a
 * designer's To check, apart from the Shortfall chip. `page` is the list their side panel reads with (sfFilter).
 */
export function inboxCfEntries(role: Role, department: Department | null, userId: string, page: string): { filter: SfFilter; page: string } | null {
  const checking = (role === "checker" && page === "queue") || (role === "designer" && department === "filing" && page === "to-check");
  return checking ? { filter: sfFilter(role, department, userId, "confirmations-check")!, page: "confirmations-check" } : null;
}

/** Which requests each staff page lists (spec 004 FR-006, 007 FR-004). Pages without a request list return null. */
export function listFilter(role: Role, department: Department | null, userId: string, page: string): ListFilter | null {
  const type = department === "filing" ? "order" : "mockup";
  if (role === "admin") {
    // An order on a whole-order confirmation is in the Confirmations list under it, not here too (owner 2026-11-21).
    if (page === "inbox") return { inbox: true, noWholeCf: true };
    // Samples have their own list (spec 020), not in Mockups or All Orders.
    if (page === "mockups") return { type: "mockup", sample: false };
    if (page === "orders") return { type: "order", sample: false };
    if (page === "samples") return { sample: true };
    if (page === "with-customers") return { at: ["client", "client_q"] };
    if (page === "production") return { type: "order", at: [...STAGES] };
    const stage = page.startsWith("production/") ? page.slice("production/".length) : "";
    if (isStage(stage as never)) return { type: "order", at: [stage as Stage] };
  }
  if (role === "incharge") {
    // The Filing Incharge also sees test prints with Camera (owner 2026-11-11: both at once).
    if (page === "queue") return { type, at: department === "filing" ? ["incharge", "camera"] : ["incharge"], designerWaiting: true, ...(department === "filing" ? { filingReview: true, noWholeCf: true } : {}) };
    if (page === "designers") return { type, at: ["designer"] };
    if (page === "all") return { type, started: true };
  }
  if (role === "checker") {
    if (page === "queue") return { type: "order", at: ["checker"], checkerPool: userId };
    if (page === "checked") return { type: "order", checkedBy: userId };
  }
  if (role === "camera") {
    if (page === "queue") return { type: "order", at: ["camera"] };
    // Camera only saves (owner 2026-11-16); the photos go to the Filing Incharge.
    if (page === "sent") return { type: "order", completedKind: "tp_photos_incharge" };
  }
  if (role === "designer") {
    // Any department's work given to them (owner 2026-11-03: filing designers can also get mockup articles).
    // A Filing Designer's order on a whole-order confirmation is in the Confirmations list under it (owner 2026-11-21).
    if (page === "tasks") return { at: ["designer"], designerId: userId, ...(department === "filing" ? { noWholeCf: true } : {}) };
    if (page === "submitted") return { submittedBy: userId };
    if (page === "to-check") return { type: "order", at: ["checker"], checkerId: userId };
  }
  if (isStage(role as never)) {
    if (page === "queue") return { type: "order", at: [role as Stage] };
    if (page === "completed") return { type: "order", completedStage: role };
  }
  return null;
}

/** Pages whose sidebar item shows a count (work waiting), per prototype `navFor`. */
export const COUNTED_PAGES = new Set([
  "inbox", "with-customers", "after-approval", "confirmations", "production", ...STAGES.map((s) => `production/${s}`), "production/shipment-pictures", "queue", "designers", "tasks", "to-check",
  // Billing (owner 2026-12-10): customers' payment proofs waiting to be checked.
  "billing",
]);

/** Which shortfalls each staff page lists (spec 008 US3); null for pages without a shortfall list. */
export function sfFilter(role: Role, department: Department | null, userId: string, page: string): SfFilter | null {
  if (role === "admin" && page === "shortfalls") return { all: true };
  if (role === "incharge" && department === "filing" && page === "shortfalls") return { at: "incharge" };
  if (role === "designer" && department === "filing" && page === "shortfall-fixes") return { at: "designer", designerId: userId };
  // Fixes to check (owner 2026-11-21, as on an order): the Filing Checker's pool, and a designer picked to check.
  // Shortfalls and confirmation entries in their own lists (owner 2026-11-21: "alg alg").
  if (role === "checker" && (page === "shortfalls-check" || page === "confirmations-check")) return { at: "checker", checkerPool: true, cf: page === "confirmations-check" };
  if (role === "designer" && department === "filing" && (page === "shortfalls-check" || page === "confirmations-check")) {
    return { at: "checker", checkerId: userId, cf: page === "confirmations-check" };
  }
  if (isStage(role as never) && page === "shortfalls") return { at: role as Stage };
  // What this stage finished (its Completed page, owner 2026-11-13), and Admin's one stage (Production → a stage).
  if (isStage(role as never) && page === "shortfalls-done") return { done: role as Stage };
  const at = /^shortfalls@(.+)$/.exec(page)?.[1];
  if (role === "admin" && at && isStage(at as never)) return { at: at as Stage };
  return null;
}

/**
 * Shortfalls shown as a chip on an Inbox (owner 2026-11-18), not on their own page: the Filing Incharge's (Inbox) and
 * the Filing Designer's (My tasks). `page` is the shortfall list their side panel reads with (sfFilter).
 */
export function inboxShortfalls(role: Role, department: Department | null, userId: string, page: string): { filter: SfFilter; page: string } | null {
  // The Filing Checker's Inbox and a designer's To check (owner 2026-11-21): fixes to check, as a chip.
  if (role === "checker" && page === "queue") return { filter: sfFilter(role, department, userId, "shortfalls-check")!, page: "shortfalls-check" };
  if (department !== "filing") return null;
  if (role === "designer" && page === "to-check") return { filter: sfFilter(role, department, userId, "shortfalls-check")!, page: "shortfalls-check" };
  if (role === "incharge" && page === "queue") return { filter: sfFilter(role, department, userId, "shortfalls")!, page: "shortfalls" };
  if (role === "designer" && page === "tasks") return { filter: sfFilter(role, department, userId, "shortfall-fixes")!, page: "shortfall-fixes" };
  return null;
}
