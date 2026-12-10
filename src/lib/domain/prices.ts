/**
 * A customer's price list (owner 2026-12-09). A row is a single piece (Category → Product → Style → Fabric) or a kit,
 * always a pair (Category once, then two Product + Style + Fabric pieces). Each row has one normal price and, if
 * needed, extra-size prices (2XL, 3XL…) added one by one with "+". Pure.
 */
export type PriceKind = "single" | "kit";
export type SizePrice = { size: string; price: number };

/** At most this many Oversize prices on one row. */
export const MAX_EXTRA_SIZES = 10;

/**
 * The size the next "+" offers: none yet → 2XL; after "2XL" → 3XL, "XL" → 2XL, "XXL" → 3XL; any other name → "" (typed by hand).
 */
export function nextExtraSize(sizes: string[]): string {
  const last = sizes.map((s) => s.trim().toUpperCase()).filter(Boolean).at(-1);
  if (!last) return "2XL";
  if (last === "XL") return "2XL";
  const xs = /^(X+)L$/.exec(last);
  if (xs) return `${xs[1].length + 1}XL`;
  const n = /^(\d+)XL$/.exec(last);
  return n ? `${Number(n[1]) + 1}XL` : "";
}

/** The Oversize prices as saved: names trimmed and upper-cased. An error names the first problem. */
export function checkSizePrices(list: SizePrice[]): { ok: true; list: SizePrice[] } | { ok: false; error: string } {
  if (list.length > MAX_EXTRA_SIZES) return { ok: false, error: `At most ${MAX_EXTRA_SIZES} Oversize prices.` };
  const out: SizePrice[] = [];
  for (const [i, x] of list.entries()) {
    const size = x.size.trim().toUpperCase();
    if (!size) return { ok: false, error: `Oversize ${i + 1}: write the size (e.g. 2XL).` };
    if (out.some((y) => y.size === size)) return { ok: false, error: `${size} is there twice.` };
    out.push({ size, price: x.price });
  }
  return { ok: true, list: out };
}

/** "Jersey · Round neck" */
export const pieceLabel = (p: { product: string; style: string }) => `${p.product} · ${p.style}`;

/**
 * A price row's fabric, one line per piece; a kit names each piece's product first ("Jersey: Polyzone 160 GSM"), so
 * it is clear which fabric is whose (owner 2026-12-09).
 */
export const fabricLines = (pieces: { product: string; fabric: string }[]) =>
  pieces.length > 1 ? pieces.map((p) => `${p.product}: ${p.fabric}`) : pieces.map((p) => p.fabric);

/** A customer's price list currency (owner 2026-12-09): US Dollars for exports, or Rupees. */
export const CURRENCIES = ["USD", "PKR"] as const;
export type Currency = (typeof CURRENCIES)[number];
/** The short sign in labels: "Price ($)". */
export const currencySign = (c: Currency) => (c === "USD" ? "$" : "Rs");
/** Highest price on one row, in cents: $100,000 / Rs 100,000. */
export const MAX_PRICE_CENTS = 10_000_000;

/** Prices are kept in cents (US cents or paisa). "$1,250.50", "Rs 1,500" (Rupees are whole). */
export function money(cents: number, c: Currency): string {
  if (c === "PKR") return `Rs ${Math.round(cents / 100).toLocaleString("en-PK")}`;
  return `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** What a price box shows for a saved price: "12.50", "1500". */
export const priceInput = (cents: number, c: Currency) => (c === "PKR" ? String(Math.round(cents / 100)) : (cents / 100).toFixed(2));

/** A typed price in cents, or an error: dollars may have cents (12.50), rupees are whole. */
export function readPrice(text: string, c: Currency): { ok: true; cents: number } | { ok: false; error: string } {
  const t = text.trim().replace(/,/g, "");
  const ok = c === "PKR" ? /^\d+$/.test(t) : /^\d+(\.\d{1,2})?$/.test(t);
  if (!ok) return { ok: false, error: c === "PKR" ? "Rupee prices are whole numbers, like 1500." : "Write the price in dollars, like 12.50." };
  const cents = Math.round(Number(t) * 100);
  return cents > MAX_PRICE_CENTS ? { ok: false, error: "That price is too high." } : { ok: true, cents };
}

/** The server's check of a saved price (cents) for the customer's currency. */
export const centsOk = (cents: number, c: Currency) =>
  Number.isInteger(cents) && cents >= 0 && cents <= MAX_PRICE_CENTS && (c === "USD" || cents % 100 === 0);


/** Rush charge, per piece (owner 2026-12-09): a flat amount, or a percent of the item's price. */
export const RUSH_KINDS = ["flat", "percent"] as const;
export type RushKind = (typeof RUSH_KINDS)[number];
export type Rush = { kind: RushKind; value: number; currency: Currency };
/** At most 100% (in hundredths: 10000). */
export const MAX_RUSH_PERCENT = 10_000;

/** A typed percent in hundredths (10 → 1000, 12.5 → 1250), or an error: above 0, at most 100, 2 decimals. */
export function readPercent(text: string): { ok: true; value: number } | { ok: false; error: string } {
  const t = text.trim().replace(/%$/, "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return { ok: false, error: "Write the percent as a number, like 10." };
  const value = Math.round(Number(t) * 100);
  if (value <= 0 || value > MAX_RUSH_PERCENT) return { ok: false, error: "The percent is above 0 and at most 100." };
  return { ok: true, value };
}

/** What a percent box shows: 1000 → "10", 1250 → "12.5". */
export const percentInput = (value: number) => String(value / 100);

/** "$1.00 per piece" / "10% of the item's price, per piece". */
export const rushLabel = (r: Rush) =>
  r.kind === "flat" ? `${money(r.value, r.currency)} per piece` : `${percentInput(r.value)}% of the item's price, per piece`;

/** A customer's saved rush charge (its three columns), or null when it has none. */
export const rushOf = (c: { rushKind: RushKind | null; rushValue: number | null; rushCurrency: Currency }): Rush | null =>
  c.rushKind && c.rushValue ? { kind: c.rushKind, value: c.rushValue, currency: c.rushCurrency } : null;
