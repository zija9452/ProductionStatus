import { sizeKey, type EstimateLine, type EstimateRush } from "./estimate";
import { padCodeNumber } from "./request";
import type { Currency, SizePrice } from "./prices";

/**
 * Invoices (owner 2026-12-09): Admin bills one customer's orders together, in one currency. Lines are filled from the
 * orders' price summaries (paired kits at the kit price), then Admin may change any line and add shipping or a
 * discount. No due date (owner 2026-12-10). An advance the customer paid earlier is taken off; the customer may pay in parts.
 */

/** `opening` (owner 2026-12-09): what the customer owed before this system, entered once as its own invoice. */
export const INVOICE_LINE_KINDS = ["item", "kit", "rush", "shipping", "discount", "other", "opening"] as const;
export type InvoiceLineKind = (typeof INVOICE_LINE_KINDS)[number];
/** `unit` in cents; a discount's unit is negative. */
export type InvoiceLine = { kind: InvoiceLineKind; description: string; orderCode: string | null; qty: number; unit: number };

export const openingLine = (amount: number, asOf: string): InvoiceLine =>
  ({ kind: "opening", description: `Opening balance as of ${asOf}`, orderCode: null, qty: 1, unit: amount });
export const formatInvoiceCode = (n: number) => `INV-${padCodeNumber(n)}`;
export const lineAmount = (l: Pick<InvoiceLine, "qty" | "unit">) => l.qty * l.unit;
export const invoiceTotal = (lines: Pick<InvoiceLine, "qty" | "unit">[]) => lines.reduce((n, l) => n + lineAmount(l), 0);

/**
 * A line's order and the rest of its text, for an "Order" column before the description (owner 2026-12-10): an article
 * line names its part ("OR-00002-1"), a rush line its order; a kit or shipping keeps its whole text.
 */
export function lineOrder(l: Pick<InvoiceLine, "description" | "orderCode">): { order: string; text: string } {
  const m = /^((?:OR|SR)-\d+(?:-\d+)?) · (.*)$/s.exec(l.description);
  return m ? { order: m[1], text: m[2] } : { order: l.orderCode ?? "", text: l.description };
}

export type InvoiceStatus = "paid" | "partly" | "unpaid";
export const STATUS_LABEL: Record<InvoiceStatus, string> = { paid: "Paid", partly: "Partly paid", unpaid: "Unpaid" };

/** What is still owed: total less the advance and the payments (never below 0). */
export const balanceDue = (total: number, advance: number, paid: number) => Math.max(0, total - advance - paid);

/** Paid when nothing is left; Partly paid when something was paid (advance included); else Unpaid. */
export function invoiceStatus(total: number, advance: number, paid: number): InvoiceStatus {
  if (balanceDue(total, advance, paid) === 0) return "paid";
  return advance + paid > 0 ? "partly" : "unpaid";
}

/** An order's price summary, as saved when it was made. */
export type BillOrder = { orderCode: string; lines: EstimateLine[]; rush: EstimateRush[] };
/** Two paired parts and the customer's kit price for them (null when there is none: both stay single). */
export type BillKit = { a: string; b: string; label: string; price: { currency: Currency; price: number; sizePrices: SizePrice[] } | null };

/**
 * The invoice's first lines for these orders in `currency`: each part's sizes grouped by price, and for each paired
 * kit with a kit price, per size the smaller of the two quantities as kits at the kit price (Oversize price when set);
 * the pieces left over stay at their single price. Rush as it was. Unpriced parts at 0, for Admin to fill in.
 */
export function draftLines(orders: BillOrder[], kits: BillKit[], currency: Currency): InvoiceLine[] {
  const parts = new Map(orders.flatMap((o) => o.lines.filter((l) => l.part).map((l) => [l.part!, { order: o.orderCode, line: l }] as const)));
  // Left to bill per part: size key -> pieces at each unit.
  const left = new Map([...parts].map(([code, { line }]) => [code, line.sizes.map((s) => ({ ...s }))]));
  const out: InvoiceLine[] = [];
  for (const k of kits) {
    const a = parts.get(k.a), b = parts.get(k.b);
    if (!a || !b || !k.price || k.price.currency !== currency) continue;
    const over = new Map(k.price.sizePrices.map((s) => [sizeKey(s.size), s.price]));
    const byUnit = new Map<number, { sizes: string[]; qty: number }>();
    for (const sa of left.get(k.a)!) {
      const sb = left.get(k.b)!.find((x) => sizeKey(x.size) === sizeKey(sa.size));
      const n = sb ? Math.min(sa.qty, sb.qty) : 0;
      if (!n || !sb) continue;
      sa.qty -= n; sb.qty -= n;
      const unit = over.get(sizeKey(sa.size)) ?? k.price.price;
      const g = byUnit.get(unit) ?? { sizes: [], qty: 0 };
      g.sizes.push(sa.size); g.qty += n;
      byUnit.set(unit, g);
    }
    for (const [unit, g] of byUnit) out.push({ kind: "kit", description: `Kit · ${k.label} (${k.a} + ${k.b}) · ${g.sizes.join(", ")}`, orderCode: a.order, qty: g.qty, unit });
  }
  for (const [code, { order, line }] of parts) {
    if (line.currency && line.currency !== currency) continue;
    const byUnit = new Map<number, { sizes: string[]; qty: number }>();
    for (const s of left.get(code)!) {
      if (!s.qty) continue;
      const g = byUnit.get(s.unit) ?? { sizes: [], qty: 0 };
      g.sizes.push(s.size); g.qty += s.qty;
      byUnit.set(s.unit, g);
    }
    for (const [unit, g] of byUnit) {
      out.push({ kind: "item", description: `${code} · ${line.label} · ${line.fabric} · ${g.sizes.join(", ")}${line.currency ? "" : " (price on request)"}`, orderCode: order, qty: g.qty, unit });
    }
  }
  for (const o of orders) for (const r of o.rush) if (r.currency === currency) out.push({ kind: "rush", description: `${o.orderCode} · ${r.label}`, orderCode: o.orderCode, qty: 1, unit: r.amount });
  // In order-number order (owner 2026-12-10: OR-00001 before OR-00002); inside an order its kits, then each article
  // (-1, -2…) by size group, then rush. A stable sort keeps the size groups as made.
  const rank: Record<string, number> = { kit: 0, item: 1, rush: 2 };
  const partOf = (l: InvoiceLine) => /^(?:OR|SR)-\d+-(\d+) · /.exec(l.description)?.[1];
  return out
    .map((l, i) => ({ l, i }))
    .sort((x, y) => (x.l.orderCode ?? "").localeCompare(y.l.orderCode ?? "", "en", { numeric: true })
      || rank[x.l.kind] - rank[y.l.kind]
      || Number(partOf(x.l) ?? 0) - Number(partOf(y.l) ?? 0)
      || x.i - y.i)
    .map((x) => x.l);
}
