import { money, type Currency, type SizePrice } from "@/lib/domain/prices";

/**
 * A price list item's prices (owner 2026-12-09): the normal price first, its Oversize prices underneath, each
 * "size … price" on its own line. Admin's list and the customer's price list.
 */
export function PriceLines({ r }: { r: { price: number; sizePrices: SizePrice[]; currency: Currency } }) {
  return (
    <span className="grid grid-cols-[auto_auto] justify-start gap-x-3 gap-y-0.5 tabular-nums">
      <span className="font-semibold">Normal</span><span className="text-right font-semibold">{money(r.price, r.currency)}</span>
      {r.sizePrices.map((x) => (
        <span key={x.size} className="contents"><span>{x.size}</span><span className="text-right">{money(x.price, r.currency)}</span></span>
      ))}
    </span>
  );
}

/** One line each (a kit's two pieces, their fabrics), so the Item and Fabric lines of a kit sit side by side. */
export function Lines({ lines }: { lines: string[] }) {
  return <span className="flex flex-col gap-0.5">{lines.map((l, i) => <span key={i}>{l}</span>)}</span>;
}
