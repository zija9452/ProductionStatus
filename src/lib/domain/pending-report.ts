import type { Holder } from "./request";
import { orderHolderLabel } from "./order-flow";
import { STAGE_NAME, type Stage } from "./roles";

/**
 * Pending order list (owner 2026-11-21): every order part from Admin to Packed (not dispatched or cancelled), with its
 * shortfall and confirmation entries under it. Pure, so the PDF, the Excel and the tests read the same numbers.
 */
export const NOT_PENDING: Holder[] = ["done", "cancelled"];

/** Where pieces are now, as a department name: production stages by their names (Receiving, Packed…). */
export function deptLabel(at: Holder, designer?: string | null): string {
  if (at in STAGE_NAME) return STAGE_NAME[at as Stage];
  return orderHolderLabel(at, designer);
}

export type PendingPart = {
  id: string; code: string; customerId: string; customerName: string; orderDate: string; rush: boolean; deadline: string | null;
  type: string; name: string; categories: string; products: string; style: string; fabric: string;
  at: Holder; designer: string | null; total: number; shipped: number;
};
export type OpenEntry = { requestId: string; code: string; kind: "shortfall" | "confirmation"; qty: number; at: Holder; confirmHolder: Holder | null };
export type WholeConfirmation = { requestId: string; holder: Holder };

export type PendingChild = { code: string; type: "Shortfall" | "Confirmation"; qty: number; dept: string };
export type PendingRow = Omit<PendingPart, "total" | "shipped" | "at" | "designer"> & {
  /** Every piece not yet shipped (in the department, shortfalls and confirmations). */
  qty: number;
  /** The order part's whole quantity (owner 2026-11-24). */
  total: number;
  /** Pieces still in the company once some are shipped (total less shipped); 0 while nothing is shipped. */
  balance: number;
  dept: string;
  /** Pieces in `dept`: the pending ones less those in its shortfall and confirmation entries. */
  deptQty: number;
  children: PendingChild[];
};
/**
 * An order's shortfall / confirmation entries as its Shortfall dept and Shortfall dept qty cells (owner 2026-11-24: columns
 * on the order's row, no rows under it): one line per department, entries in the same one added up.
 */
export function shortfallCells(children: PendingChild[]): { dept: string; qty: string } {
  const by = new Map<string, number>();
  for (const c of children) by.set(c.dept, (by.get(c.dept) ?? 0) + c.qty);
  return { dept: [...by.keys()].join("\n") || "—", qty: [...by.values()].join("\n") || "—" };
}

export type PendingCustomer = { customerId: string; name: string; qty: number; orders: PendingRow[] };

const confirmLabel = (holder: Holder) => `Conf. · ${holder === "admin" ? "Admin" : holder === "incharge" ? "Filing Incharge" : "Filing Designer"}`;

/**
 * Builds the list: each part's pending pieces (total less shipped), its open entries as children, its department (or
 * "Conf. · …", short for On confirmation (owner 2026-11-24), while a whole-part confirmation is open). Customers with the newest order first, and inside a
 * customer the newest order first (owner 2026-11-21).
 */
export function buildPendingList(parts: PendingPart[], entries: OpenEntry[], whole: WholeConfirmation[]): { customers: PendingCustomer[]; qty: number; orders: number } {
  const rows: (PendingRow & { customerId: string })[] = [];
  for (const p of parts) {
    const pending = Math.max(0, p.total - p.shipped);
    const own = entries.filter((e) => e.requestId === p.id).sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
    if (!pending && !own.length) continue;
    const children: PendingChild[] = own.map((e) => ({
      code: e.code, type: e.kind === "confirmation" ? "Confirmation" : "Shortfall", qty: e.qty,
      dept: e.kind === "confirmation" && e.confirmHolder ? confirmLabel(e.confirmHolder) : deptLabel(e.at),
    }));
    const w = whole.find((c) => c.requestId === p.id);
    const { id, code, customerId, customerName, orderDate, rush, deadline, type, name, categories, products, style, fabric } = p;
    const rest = { id, code, customerId, customerName, orderDate, rush, deadline, type, name, categories, products, style, fabric };
    rows.push({
      ...rest, qty: pending, total: p.total, balance: p.shipped > 0 ? pending : 0, dept: w ? confirmLabel(w.holder) : deptLabel(p.at, p.designer),
      deptQty: Math.max(0, pending - children.reduce((a, c) => a + c.qty, 0)), children,
    });
  }
  const byCustomer = new Map<string, PendingCustomer>();
  for (const r of rows) {
    const c = byCustomer.get(r.customerId) ?? { customerId: r.customerId, name: r.customerName, qty: 0, orders: [] };
    c.qty += r.qty; c.orders.push(r);
    byCustomer.set(r.customerId, c);
  }
  const newest = (c: PendingCustomer) => c.orders.reduce((m, o) => (o.orderDate > m ? o.orderDate : m), "");
  const customers = [...byCustomer.values()].map((c) => ({
    ...c, orders: c.orders.sort((a, b) => b.orderDate.localeCompare(a.orderDate) || b.code.localeCompare(a.code, undefined, { numeric: true })),
  })).sort((a, b) => newest(b).localeCompare(newest(a)) || a.name.localeCompare(b.name));
  return { customers, qty: rows.reduce((a, r) => a + r.qty, 0), orders: rows.length };
}
