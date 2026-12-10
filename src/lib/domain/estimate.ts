import { CURRENCIES, money, rushLabel, type Currency, type Rush, type SizePrice } from "./prices";

/**
 * An order's estimated price (owner 2026-12-09): made from the customer's price list when they order, always per piece
 * (single-piece prices; kits are priced later on the invoice), Oversize prices for bigger sizes, and their rush charge
 * when the order is Rush. Kept as it was when ordered; the invoice Admin makes later is the bill.
 */

/** A price-list single piece the estimate can use: product id, style name, fabric label, Normal + Oversize prices. */
export type PiecePrice = { productId: string; style: string; fabric: string; currency: Currency; price: number; sizePrices: SizePrice[] };

/** One ordered article to price: its product, style name and fabric, and pieces per size. */
export type EstimateInput = { part: string | null; label: string; productId: string | null; style: string | null; fabric: string; sizes: Record<string, number> };

export type EstimateSize = { size: string; qty: number; unit: number };
/** A priced line (`currency` set) or one without a price ("Price on request": `currency` null, no amount). */
export type EstimateLine = {
  part: string | null; label: string; fabric: string; pieces: number;
  currency: Currency | null; sizes: EstimateSize[]; amount: number | null;
};
export type EstimateRush = { label: string; currency: Currency; amount: number };
export type Estimate = { lines: EstimateLine[]; rush: EstimateRush[]; totals: Partial<Record<Currency, number>>; unpriced: number };

/** "xxl" / "XXL" / "2xl" → "2XL", so a sheet's size finds its Oversize price. */
export function sizeKey(size: string): string {
  const s = size.trim().toUpperCase().replace(/\s+/g, "");
  const x = /^(X+)L$/.exec(s);
  return x && x[1].length >= 2 ? `${x[1].length}XL` : s;
}

const same = (a: string | null | undefined, b: string | null | undefined) => (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

/** Cents rounded for the currency: dollars to the cent, rupees to the whole rupee. */
const round = (cents: number, c: Currency) => (c === "PKR" ? Math.round(cents / 100) * 100 : Math.round(cents));

/** The estimate for these articles from the customer's single-piece prices and rush charge (when `rushOrder`). */
export function buildEstimate(items: EstimateInput[], prices: PiecePrice[], rush: Rush | null, rushOrder: boolean): Estimate {
  const lines: EstimateLine[] = items.map((it) => {
    const order = Object.entries(it.sizes).filter(([, q]) => q > 0);
    const pieces = order.reduce((n, [, q]) => n + q, 0);
    const p = it.productId ? prices.find((x) => x.productId === it.productId && same(x.style, it.style) && same(x.fabric, it.fabric)) : undefined;
    if (!p) return { part: it.part, label: it.label, fabric: it.fabric, pieces, currency: null, sizes: order.map(([size, qty]) => ({ size, qty, unit: 0 })), amount: null };
    const over = new Map(p.sizePrices.map((s) => [sizeKey(s.size), s.price]));
    const sizes = order.map(([size, qty]) => ({ size, qty, unit: over.get(sizeKey(size)) ?? p.price }));
    return { part: it.part, label: it.label, fabric: it.fabric, pieces, currency: p.currency, sizes, amount: sizes.reduce((n, s) => n + s.qty * s.unit, 0) };
  });
  const totals: Partial<Record<Currency, number>> = {};
  for (const l of lines) if (l.currency && l.amount != null) totals[l.currency] = (totals[l.currency] ?? 0) + l.amount;
  const rushLines: EstimateRush[] = [];
  if (rush && rushOrder) {
    if (rush.kind === "flat") {
      const pieces = lines.reduce((n, l) => n + l.pieces, 0);
      if (pieces) rushLines.push({ label: `Rush charge · ${rushLabel(rush)} × ${pieces}`, currency: rush.currency, amount: rush.value * pieces });
    } else {
      // A percent of each priced piece's price, in that price's currency.
      for (const c of CURRENCIES) {
        const base = totals[c];
        if (base) rushLines.push({ label: `Rush charge · ${rush.value / 100}% of ${money(base, c)}`, currency: c, amount: round((base * rush.value) / 10_000, c) });
      }
    }
  }
  for (const r of rushLines) totals[r.currency] = (totals[r.currency] ?? 0) + r.amount;
  return { lines, rush: rushLines, totals, unpriced: lines.filter((l) => l.currency === null).length };
}

/** "$1,234.50 + Rs 15,000", or "–" when nothing is priced. */
export const totalsText = (t: Partial<Record<Currency, number>>) =>
  CURRENCIES.filter((c) => t[c] != null).map((c) => money(t[c]!, c)).join(" + ") || "–";

/** Adds estimates' totals (the customer's not-billed balance). */
export function sumTotals(list: Partial<Record<Currency, number>>[]): Partial<Record<Currency, number>> {
  const out: Partial<Record<Currency, number>> = {};
  for (const t of list) for (const c of CURRENCIES) if (t[c] != null) out[c] = (out[c] ?? 0) + t[c]!;
  return out;
}

/**
 * One part's share of an order's estimate (owner 2026-12-09: All Orders shows each part's own amount, never the whole
 * order's): its own lines, and the rush charge by its share: a percent rush by its priced amount in that currency, a
 * flat rush by its pieces.
 */
export function partTotals(e: Estimate, part: string): Partial<Record<Currency, number>> {
  const mine = e.lines.filter((l) => l.part === part);
  const out: Partial<Record<Currency, number>> = {};
  for (const l of mine) if (l.currency && l.amount != null) out[l.currency] = (out[l.currency] ?? 0) + l.amount;
  const base = { ...out };
  const orderBase: Partial<Record<Currency, number>> = {};
  for (const l of e.lines) if (l.currency && l.amount != null) orderBase[l.currency] = (orderBase[l.currency] ?? 0) + l.amount;
  const pieces = mine.reduce((n, l) => n + l.pieces, 0), allPieces = e.lines.reduce((n, l) => n + l.pieces, 0);
  for (const r of e.rush) {
    const percent = r.label.includes("% of");
    const share = percent ? (orderBase[r.currency] ? (base[r.currency] ?? 0) / orderBase[r.currency]! : 0) : allPieces ? pieces / allPieces : 0;
    if (share > 0) out[r.currency] = (out[r.currency] ?? 0) + round(r.amount * share, r.currency);
  }
  return out;
}
