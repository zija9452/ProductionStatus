"use client";

import { useEffect, useState } from "react";
import { invoiceDetails } from "@/app/(staff)/app/billing/actions";
import { History, Section } from "@/components/admin/AdminList";
import { buttonClass } from "@/components/ui/Button";
import type { InvoiceDetail } from "@/lib/billing/queries";
import { lineAmount, lineOrder, STATUS_LABEL } from "@/lib/domain/invoice";
import { money } from "@/lib/domain/prices";

/**
 * One invoice in the side panel (owner 2026-12-10): who it is for, its lines and totals, its payments, and its history
 * (who made it, each payment, newest last). `version` changes after a payment, so it is read again.
 */
export function InvoiceDetails({ code, version, onPdf, onPay }: { code: string; version: number; onPdf: () => void; onPay: (inv: InvoiceDetail) => void }) {
  const [inv, setInv] = useState<InvoiceDetail | null | "none">(null);
  useEffect(() => {
    let live = true;
    invoiceDetails(code).then((r) => live && setInv(r ?? "none")).catch(() => live && setInv("none"));
    return () => { live = false; };
  }, [code, version]);
  if (inv === null) return <p className="m-0 text-sm text-muted">Loading…</p>;
  if (inv === "none") return <p className="m-0 text-sm text-muted">Invoice not found.</p>;
  const m = (c: number) => money(c, inv.currency);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <b className="text-lg">{inv.customer}</b>
          <span className="text-sm text-muted">{inv.date}{inv.orders ? ` · ${inv.orders}` : " · Opening balance"}</span>
        </div>
        <span className="flex flex-col items-end">
          <span className="text-xs font-bold tracking-[.06em] text-muted uppercase">{inv.balance ? "Balance due" : STATUS_LABEL[inv.status]}</span>
          <b className="font-display text-2xl tabular-nums">{m(inv.balance || inv.total)}</b>
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={buttonClass("default", true)} onClick={onPdf}>View PDF</button>
        <a href={`/api/invoice?code=${inv.code}&download=1`} download className={buttonClass("default", true, "no-underline")}>Download</a>
        {inv.balance > 0 && <button type="button" className={buttonClass("primary", true)} onClick={() => onPay(inv)}>Record payment</button>}
      </div>

      <Section title="Lines">
        <table className="w-full border-collapse text-sm">
          <tbody>
            {inv.lines.map((l, i) => (
              <tr key={i} className="border-b border-line">
                <td className="py-2 pr-3 align-top font-mono text-xs font-semibold whitespace-nowrap text-ok">{lineOrder(l).order}</td>
                <td className="py-2 pr-2">{lineOrder(l).text}{l.kind === "kit" && <span className="ml-1.5 text-[11px] text-muted">(kit price)</span>}</td>
                <td className="py-2 text-right whitespace-nowrap text-muted tabular-nums">{l.qty} × {m(l.unit)}</td>
                <td className="py-2 pl-3 text-right font-semibold whitespace-nowrap tabular-nums">{m(lineAmount(l))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="m-0 ml-auto grid w-[260px] grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
          <dt className="font-bold">Total</dt><dd className="m-0 text-right font-bold tabular-nums">{m(inv.total)}</dd>
          {inv.advance > 0 && <><dt className="text-muted">Advance</dt><dd className="m-0 text-right tabular-nums">{m(inv.advance)}</dd></>}
          {inv.paid > 0 && <><dt className="text-muted">Paid</dt><dd className="m-0 text-right tabular-nums">{m(inv.paid)}</dd></>}
          <dt className="font-bold">Balance due</dt><dd className="m-0 text-right font-bold tabular-nums">{m(inv.balance)}</dd>
          {/* Owner 2026-12-10: older unpaid invoices show only here, for Admin (not on the PDF). */}
          {inv.previous > 0 && <>
            <dt className="mt-2 border-t border-line pt-2 text-muted">Previous balance</dt><dd className="m-0 mt-2 border-t border-line pt-2 text-right tabular-nums text-muted">{m(inv.previous)}</dd>
            <dt className="text-muted">Customer owes in all</dt><dd className="m-0 text-right tabular-nums text-muted">{m(inv.balance + inv.previous)}</dd>
          </>}
        </dl>
      </Section>

      <Section title="Payments">
        {!inv.payments.length ? <p className="m-0 text-sm text-muted">No payments yet.</p> : (
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
            {inv.payments.map((p, i) => (
              <li key={i} className="flex justify-between gap-2 border-b border-line py-1.5">
                <span>{p.date}{p.method ? ` · ${p.method}` : ""}</span><b className="tabular-nums">{m(p.amount)}</b>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {inv.note && <Section title="Note"><p className="m-0 text-sm">{inv.note}</p></Section>}

      <Section title="History">
        <History items={inv.history} />
      </Section>
    </>
  );
}
