import { totalsText, type Estimate, type EstimateLine } from "@/lib/domain/estimate";
import { money } from "@/lib/domain/prices";

/** A line's sizes grouped by their price, in the sheet's order: "S, M, L, XL" 16 pieces at $13.00; "2XL" 2 at $15.00. */
function byPrice(l: EstimateLine) {
  const out: { sizes: string[]; qty: number; unit: number }[] = [];
  for (const s of l.sizes) {
    const g = out.find((x) => x.unit === s.unit);
    if (g) { g.sizes.push(s.size); g.qty += s.qty; } else out.push({ sizes: [s.size], qty: s.qty, unit: s.unit });
  }
  return out;
}

const row = "flex items-baseline justify-between gap-4";
const chip = "inline-flex items-center rounded-full border border-line bg-sunken px-2 py-0.5 text-[11.5px] font-semibold leading-none";

/**
 * An order's price summary (owner 2026-12-09), like a real checkout: each article with its amount on the right, its
 * sizes as chips grouped by price under it (qty × price), the rush charge, then the subtotal in its own panel. Shown on
 * the order's Review step and in the customer's Invoices tab (`parts`: each article's part number).
 */
export function EstimateTable({ e, parts = false }: { e: Estimate; parts?: boolean }) {
  const pieces = e.lines.reduce((n, l) => n + l.pieces, 0);
  return (
    <div className="flex flex-col gap-4">
      <ul className="m-0 flex list-none flex-col p-0">
        {e.lines.map((l, i) => (
          <li key={i} className="flex flex-col gap-2 border-b border-dashed border-line py-3.5 first:pt-0">
            <div className={row}>
              <span className="flex min-w-0 flex-col gap-0.5">
                {parts && l.part && <span className="font-mono text-[11px] text-muted">{l.part}</span>}
                <b className="leading-snug">{l.label}</b>
                <span className="text-[12.5px] text-muted">{l.fabric} · {l.pieces} {l.pieces === 1 ? "piece" : "pieces"}</span>
              </span>
              <b className="shrink-0 text-[15px] tabular-nums">{l.currency && l.amount != null ? money(l.amount, l.currency) : "–"}</b>
            </div>
            {l.currency
              ? <div className="flex flex-col gap-1.5">
                {byPrice(l).map((g) => (
                  <div key={g.unit} className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="flex min-w-0 flex-wrap items-center gap-1">
                      {g.sizes.map((z) => <span key={z} className={chip}>{z}</span>)}
                      <span className="ml-1 whitespace-nowrap text-muted">{g.qty} × {money(g.unit, l.currency!)}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted">{money(g.qty * g.unit, l.currency!)}</span>
                  </div>
                ))}
              </div>
              : <span className={`${chip} self-start`}>Price on request</span>}
          </li>
        ))}
        {e.rush.map((r, i) => (
          <li key={`r${i}`} className={`${row} border-b border-dashed border-line py-3.5 text-sm`}>
            <span className="min-w-0">⚡ {r.label}</span>
            <b className="shrink-0 tabular-nums">{money(r.amount, r.currency)}</b>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-4 rounded-lg bg-accent-soft px-4 py-3.5">
        <span className="flex flex-col">
          <span className="font-display text-sm font-bold uppercase tracking-[.06em]">Subtotal</span>
          <span className="text-xs text-muted">{e.lines.length} {e.lines.length === 1 ? "article" : "articles"} · {pieces} pieces</span>
        </span>
        <span className="font-display text-2xl font-bold tabular-nums">{totalsText(e.totals)}</span>
      </div>
    </div>
  );
}

/**
 * Under the price summary (owner 2026-12-09): one calm grey line, no warning box and no word "estimated" for the
 * customer; a subtotal, as shops show at checkout, since shipping and discounts come on the invoice.
 */
export function EstimateNote({ unpriced }: { unpriced: number }) {
  return (
    <p className="m-0 flex gap-1.5 text-[11.5px] text-muted">
      <span aria-hidden>ⓘ</span>
      <span>Shipping costs or discounts, if any, will be shown on your invoice.
      {unpriced > 0 && " Articles without a price are priced on your invoice."}</span>
    </p>
  );
}
