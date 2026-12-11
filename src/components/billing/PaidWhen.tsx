import type { MouseEvent } from "react";
import type { InvoiceRow } from "@/lib/billing/queries";
import { money } from "@/lib/domain/prices";

/**
 * A click anywhere on the invoice's row or card opens it (owner 2026-12-10: the whole row, not only the ">"), except
 * on its own buttons and links (View, Download, the invoice no.), or while selecting text.
 */
export const rowToggle = (fn: () => void) => (e: MouseEvent) => {
  if ((e.target as HTMLElement).closest("a, button, input, select, label")) return;
  if (window.getSelection()?.toString()) return;
  fn();
};

/** The ">" on each invoice (owner 2026-12-10): turns down when open. */
export function OpenToggle({ open, code, onClick }: { open: boolean; code: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} aria-label={`${open ? "Hide" : "Show"} when ${code} was paid`}
      className={`grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors ${open ? "border-brand/30 bg-brand/10 text-brand" : "border-transparent bg-transparent text-muted hover:bg-sunken hover:text-ink"}`}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className={`transition-transform duration-200 ${open ? "rotate-90" : ""}`}>
        <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

const Dot = ({ c }: { c: string }) => <span aria-hidden className={`relative z-[1] mt-1 size-2.5 shrink-0 rounded-full ring-4 ring-surface ${c}`} />;

/**
 * When the invoice was paid (owner 2026-12-10): a small timeline, the advance first, then each payment with its date;
 * "Not paid yet" when nothing came in. Under it a bar of how much is paid and what is still due.
 */
export function PaidWhen({ r }: { r: InvoiceRow }) {
  const got = r.advance + r.paidOn.reduce((n, p) => n + p.amount, 0);
  // Round down: 99.74% must not show as "100% paid" while money is still due.
  const pct = r.balance > 0 ? Math.min(99, Math.floor(r.total > 0 ? (got / r.total) * 100 : 0)) : 100;
  if (!got) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-[#f6c7c2] bg-[#fef3f2] px-4 py-3 text-[13px]">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fce8e6] text-base font-bold text-[#c5221f]">!</span>
        <span className="flex flex-col"><b className="text-[#c5221f]">Not paid yet</b><span className="text-muted">Nothing received on this invoice. Due {money(r.balance, r.currency)}</span></span>
      </div>
    );
  }
  return (
    <div className="flex max-w-[560px] flex-col gap-3 rounded-xl border border-line bg-surface px-4 py-3.5 text-[13px] shadow-[0_1px_2px_rgba(0,0,0,.04)]">
      <span className="text-[11px] font-bold tracking-[.06em] text-muted uppercase">Payment history</span>
      <ol className="relative m-0 flex list-none flex-col gap-2.5 p-0 before:absolute before:top-2 before:bottom-2 before:left-[4.5px] before:w-px before:bg-line">
        {r.advance > 0 && (
          <li className="flex items-start gap-3"><Dot c="bg-[#1967d2]" />
            <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4"><span className="text-muted">Advance, before the invoice</span><b className="tabular-nums">{money(r.advance, r.currency)}</b></span>
          </li>
        )}
        {r.paidOn.map((p, i) => (
          <li key={i} className="flex items-start gap-3"><Dot c="bg-[#137333]" />
            <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4"><span>Paid on <b>{p.date}</b></span><b className="tabular-nums">{money(p.amount, r.currency)}</b></span>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-1.5 border-t border-line pt-2.5">
        <div className="h-1.5 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Paid">
          <div className={`h-full rounded-full ${r.balance > 0 ? "bg-[#1967d2]" : "bg-[#137333]"}`} style={{ width: `${pct}%` }} />
        </div>
        <span className="flex flex-wrap justify-between gap-x-4 text-[12.5px]">
          <span className="text-muted">{pct}% paid · {money(got, r.currency)} of {money(r.total, r.currency)}</span>
          {r.balance > 0 ? <span className="text-muted">Still due <b className="text-[#c5221f] tabular-nums">{money(r.balance, r.currency)}</b></span> : <b className="text-[#137333]">Fully paid ✓</b>}
        </span>
      </div>
    </div>
  );
}
