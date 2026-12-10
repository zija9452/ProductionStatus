import { readPrice, type Currency } from "@/lib/domain/prices";

/** A typed amount in cents ("" = 0 when `empty` is allowed); no upper limit like a price's, rupees whole. */
export function readAmount(text: string, c: Currency, empty = false): { ok: true; cents: number } | { ok: false; error: string } {
  if (empty && !text.trim()) return { ok: true, cents: 0 };
  const r = readPrice(text, c);
  if (r.ok) return r;
  const t = text.trim().replace(/,/g, "");
  const okNum = c === "PKR" ? /^\d+$/.test(t) : /^\d+(\.\d{1,2})?$/.test(t);
  return okNum && Number(t) <= 10_000_000 ? { ok: true, cents: Math.round(Number(t) * 100) } : { ok: false, error: c === "PKR" ? "Write rupees as a whole number, like 1500." : "Write dollars, like 12.50." };
}
