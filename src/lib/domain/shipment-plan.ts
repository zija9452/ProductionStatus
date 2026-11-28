import { sizeKey } from "./fabric-use";
import type { PendingRow } from "./pending-report";

/**
 * Shipment plan (owner 2026-11-28): what goes to Packing to be shipped. The pending orders (Admin to Packed, a partly
 * shipped part with what is left) in four sections, each order in the first one it fits: Rush, Deadline (dispatch
 * date within 3 days, or past), 1 week after approval, then the Remaining. Pure, so the picker, the PDF and the Excel agree.
 */
export type PlanSection = "rush" | "deadline" | "approval" | "remaining";
export const PLAN_SECTIONS: { key: PlanSection; title: string; label: string; hint: string }[] = [
  { key: "rush", title: "Rush", label: "Rush", hint: "The customer's rush orders." },
  { key: "deadline", title: "Deadline", label: "Deadline", hint: "Dispatch deadline within 3 days, or past." },
  { key: "approval", title: "1 week after approval", label: "1 wk after approval", hint: "Approved 7 days ago or more: test print approved, else confirmation answered, else the order date." },
  { key: "remaining", title: "Remaining", label: "Remaining", hint: "Every other pending order." },
];
export const sectionLabel = (s: PlanSection) => PLAN_SECTIONS.find((x) => x.key === s)!.label;

/**
 * The deadline is the day it must leave here (owner 2026-11-28: the courier's days are not in it), so an order shows
 * under Deadline from 3 days before it.
 */
export const DEADLINE_DAYS = 3;
/** Days after approval before an order is planned. */
export const APPROVAL_DAYS = 7;

/** Days from `a` to `b` (YYYY-MM-DD). */
export const daysBetween = (a: string, b: string) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86_400_000);

/** How an order was approved: its test print (none, waiting, approved on), its confirmations (answered on, one open). */
export type PlanApproval = { testPrint: "none" | "waiting" | "approved"; tpOn: string | null; confirmedOn: string | null; openConfirmation: boolean };
/** The day it counts from: test print approval, else the last confirmation, else the order date (all YYYY-MM-DD). */
export type ApprovedBy = { by: "tp" | "confirmation" | "order"; on: string } | null;

export function approvedBy(a: PlanApproval, orderDay: string): ApprovedBy {
  if (a.testPrint === "waiting" || a.openConfirmation) return null;
  if (a.testPrint === "approved" && a.tpOn) return a.confirmedOn && a.confirmedOn > a.tpOn ? { by: "confirmation", on: a.confirmedOn } : { by: "tp", on: a.tpOn };
  if (a.confirmedOn) return { by: "confirmation", on: a.confirmedOn };
  return { by: "order", on: orderDay };
}

/** The section an order belongs to, on `today`. */
export function planSection(o: { rush: boolean; deadline: string | null }, approved: ApprovedBy, today: string): PlanSection {
  if (o.rush) return "rush";
  if (o.deadline && daysBetween(today, o.deadline) <= DEADLINE_DAYS) return "deadline";
  if (approved && daysBetween(approved.on, today) >= APPROVAL_DAYS) return "approval";
  return "remaining";
}

/** One article line of an order: its sizes (size → pieces) and its style × fabric weights (size → kg), null if none. */
export type WeightLine = { sizes: Record<string, string | number>; kg: Record<string, number> | null };

/**
 * An order's pending weight. The whole order's weight (each size's pieces × its kg); when some pieces are shipped, its
 * average per piece × the pieces left (owner 2026-11-28: shipments do not say which sizes went). Null with `missing`
 * when a size with pieces has no weight.
 */
export function pendingKg(lines: WeightLine[], pending: number, total: number): { kg: number | null; missing: boolean; approx: boolean } {
  let full = 0, pieces = 0;
  for (const l of lines) {
    for (const [size, raw] of Object.entries(l.sizes ?? {})) {
      const n = /^\d+$/.test(String(raw)) ? Number(raw) : 0;
      if (!n) continue;
      const k = l.kg && Object.entries(l.kg).find(([s]) => sizeKey(s) === sizeKey(size))?.[1];
      if (k === undefined || k === null || k === 0) return { kg: null, missing: true, approx: false };
      full += n * k; pieces += n;
    }
  }
  if (!pieces) return { kg: null, missing: true, approx: false };
  const approx = pending < total;
  return { kg: Math.round((approx ? (full / pieces) * pending : full) * 1000) / 1000, missing: false, approx };
}

export type PlanOrder = PendingRow & {
  section: PlanSection; approved: ApprovedBy; onConfirmation: boolean;
  kg: number | null; missing: boolean; approx: boolean;
};
export type PlanCustomer = { customerId: string; name: string; orders: PlanOrder[] };

/** Pieces, weight and orders without a weight of some orders. */
export function planTotals(orders: PlanOrder[]) {
  return {
    count: orders.length, qty: orders.reduce((a, o) => a + o.qty, 0),
    kg: Math.round(orders.reduce((a, o) => a + (o.kg ?? 0), 0) * 1000) / 1000, missing: orders.filter((o) => o.missing).length,
  };
}

/** "12.35 kg" (two decimals). */
export const kgLabel = (kg: number) => `${kg.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg`;

/** The orders picked for the plan, by customer (as listed), each customer's orders by section; empty customers left out. */
export function pickPlan(customers: PlanCustomer[], ids: Set<string>) {
  const order = PLAN_SECTIONS.map((s) => s.key);
  const out = customers.map((c) => {
    const orders = c.orders.filter((o) => ids.has(o.id)).sort((a, b) => order.indexOf(a.section) - order.indexOf(b.section));
    return { customerId: c.customerId, name: c.name, orders, ...planTotals(orders) };
  }).filter((c) => c.orders.length);
  return { customers: out, ...planTotals(out.flatMap((c) => c.orders)) };
}
export type PickedPlan = ReturnType<typeof pickPlan>;

/**
 * When it was approved, always shown (owner 2026-11-28): "Test print approved 15 Nov", "Confirmation approved 18 Nov",
 * "Order 20 Nov" (no test print or confirmation: approved when ordered), or why not yet: "On confirmation",
 * "Test print waiting". `day` formats the date; `short` gives "TP" / "Conf." for the PDF's narrow column.
 */
export function approvalLabel(o: Pick<PlanOrder, "approved" | "onConfirmation">, day: (d: string) => string, short = false): string {
  if (!o.approved) return o.onConfirmation ? "On confirmation" : "Test print waiting";
  const by = o.approved.by === "tp" ? (short ? "TP" : "Test print approved") : o.approved.by === "confirmation" ? (short ? "Conf." : "Confirmation approved") : "Order";
  return `${by} ${day(o.approved.on)}`;
}
