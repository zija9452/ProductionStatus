"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { billingList, createSlipUpload, customerDue, invoiceFormData, recordPayment } from "@/app/(staff)/app/billing/actions";
import { FilePicker, uploadPicked, type PickedUpload } from "@/components/ui/FilePicker";
import { SLIP_ACCEPT } from "@/lib/billing/slip";
import { InvoiceDetails } from "@/components/billing/InvoiceDetails";
import { OpenToggle, PaidWhen, rowToggle } from "@/components/billing/PaidWhen";
import { InvoiceForm } from "@/components/billing/InvoiceForm";
import { ProofCheck } from "@/components/billing/ProofCheck";
import { DetailPanel } from "@/components/ui/DataTable";
import { fillScreen } from "@/components/ui/fill-screen";
import { Button, buttonClass } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorBox, Field, Input, Note, Select } from "@/components/ui/Field";
import { FilterChips, SearchBox } from "@/components/ui/ListControls";
import { PdfViewer } from "@/components/ui/PdfViewer";
import { MoreNote, useEndReached } from "@/components/ui/ScrollMore";
import { useToast } from "@/components/ui/Toast";
import type { DateRange } from "@/lib/admin/queries";
import type { BillableOrder, BillingCards, InvoiceRow, PaymentRow, ProofRow } from "@/lib/billing/queries";
import { STATUS_LABEL, type InvoiceStatus } from "@/lib/domain/invoice";
import { money, priceInput } from "@/lib/domain/prices";
import { readAmount } from "@/components/billing/amount";
export { readAmount };

const RANGES: { key: DateRange; label: string }[] = [
  { key: "month", label: "This month" }, { key: "3m", label: "Last 3 months" }, { key: "year", label: "This year" }, { key: "all", label: "All" },
];
type Tab = "invoices" | "orders" | "payments" | "proofs";
type Page<T> = { rows: T[]; total: number };
export type BillingFirst = { invoices: Page<InvoiceRow>; orders: Page<BillableOrder>; payments: Page<PaymentRow>; proofs: Page<ProofRow> };

const th = "border-b border-line px-3 py-2.5 text-left text-xs font-bold tracking-[.04em] text-muted uppercase";
const td = "border-b border-line px-3 py-3 align-middle";

const PILL: Record<InvoiceStatus | "not", string> = {
  paid: "bg-[#e6f4ea] text-[#137333]", partly: "bg-[#e8f0fe] text-[#1967d2]", unpaid: "bg-[#fce8e6] text-[#c5221f]", not: "bg-[#fff1cc] text-[#8a5a00]",
};
const Pill = ({ s }: { s: InvoiceStatus | "not" }) => (
  <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap ${PILL[s]}`}>{s === "not" ? "Not invoiced" : STATUS_LABEL[s]}</span>
);

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-line bg-surface p-4">
      <span className="text-xs font-bold tracking-[.06em] text-muted uppercase">{label}</span>
      <span className="truncate font-display text-2xl font-bold tabular-nums max-sm:text-xl">{value}</span>
      {sub && <span className="text-xs text-muted">{sub}</span>}
    </div>
  );
}

const Empty = ({ title, note }: { title: string; note?: string }) => (
  <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-line bg-surface px-6 py-10 text-center max-sm:px-4">
    <b>{title}</b>{note && <span className="max-w-[420px] text-sm text-muted">{note}</span>}
  </div>
);

/**
 * Billing (owner 2026-12-10): total cards, then three tabs, "Invoices", "Not invoiced yet" and "Payments", each searched
 * on the server with date chips, 50 rows at a time. Every customer's (Admin → Billing) or one customer's (its Billing
 * tab: `customerId`). An invoice opens in a side panel (details, payments, history), as its PDF, or is paid.
 * "+ New invoice" opens the form in a side panel; once generated, its PDF opens (owner 2026-12-10).
 */
type Side = { kind: "new"; start: { customer?: string; order?: string } } | { kind: "invoice"; code: string } | { kind: "proof"; proof: ProofRow } | null;
type FormData = Awaited<ReturnType<typeof invoiceFormData>>;

export function BillingView({ customerId, cards, first, extra }: { customerId?: string; cards: BillingCards; first: BillingFirst; extra?: ReactNode }) {
  const toast = useToast();
  const [side, setSide] = useState<Side>(null);
  const [full, setFull] = useState(false);
  const [form, setForm] = useState<FormData | null>(null);
  const [ver, setVer] = useState(0);
  /** The new invoice panel's top bar slot, where its Cancel / Save go (owner 2026-12-10: like Administration's forms). */
  const [foot, setFoot] = useState<HTMLSpanElement | null>(null);
  const openNew = (start: { customer?: string; order?: string }) => {
    setSide({ kind: "new", start });
    // The customers are read each time, so one added a moment ago is there.
    setForm(null);
    invoiceFormData().then(setForm).catch(() => toast("Could not load the form. Check the connection and try again."));
  };
  const [tab, setTab] = useState<Tab>("invoices");
  const [q, setQ] = useState("");
  // "This month" first (owner 2026-12-10, like the customer's Invoices); the server sends that page first too.
  const [range, setRange] = useState<DateRange>("month");
  const [lists, setLists] = useState(first);
  const [loading, setLoading] = useState(false);
  // After a save the page sends new first pages: show them when no search or date is on (else the search runs again).
  const [given, setGiven] = useState(first);
  if (given !== first) {
    setGiven(first);
    if (!q.trim() && range === "month") setLists(first);
  }
  const [open, setOpen] = useState<string | null>(null);
  const [paying, setPaying] = useState<InvoiceRow | null>(null);
  /** Invoices opened with ">" to see when they were paid (owner 2026-12-10). */
  const [paidOpen, setPaidOpen] = useState<ReadonlySet<string>>(new Set());
  const flip = (id: string) => setPaidOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ask = useRef(0);
  const shown = lists[tab].rows.length, total = lists[tab].total;

  const load = async (t: Tab, nq: string, nr: DateRange, offset: number) => {
    const id = ++ask.current;
    setLoading(true);
    const r = await billingList(t, { customerId, q: nq.trim() || undefined, range: nr, offset }).catch(() => null);
    if (id !== ask.current) return;
    setLoading(false);
    if (!r) return;
    setLists((l) => ({ ...l, [t]: offset ? { rows: [...l[t].rows, ...r.rows], total: r.total } : { rows: r.rows, total: r.total } }));
  };
  const reload = (t: Tab, nq: string, nr: DateRange, wait: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void load(t, nq, nr, 0), wait);
  };
  const { endRef } = useEndReached<HTMLDivElement>(shown < total && !loading ? () => void load(tab, q, range, shown) : undefined, shown);
  const switchTab = (t: Tab) => { setTab(t); reload(t, q, range, 0); };

  // "To check" (owner 2026-12-10): customers' payment proofs waiting; its count stays in sight.
  const tabs: [Tab, string, number?][] = [["invoices", "Invoices"], ["proofs", "To check", lists.proofs.total], ["orders", "Not invoiced yet"], ["payments", "Payments"]];
  const searchHint = tab === "invoices" ? "Search invoice, order, customer or date (09 Dec 2026)..." : tab === "orders" ? "Search order, customer or date (09 Dec 2026)..." : "Search invoice, customer or date...";
  const who = !customerId;
  // Empty lists (owner 2026-12-10): a search that finds nothing says so (not "Every order is invoiced").
  const searching = q.trim() !== "";
  const when = range === "month" ? " this month" : range === "3m" ? " in the last 3 months" : range === "year" ? " this year" : "";
  const none = (what: "invoices" | "orders" | "payments") =>
    searching ? `No ${what === "orders" ? "orders" : what} match “${q.trim()}”${when}` : `No ${what === "orders" ? "orders waiting for an invoice" : what}${when}`;
  const hint = (what: string) => (searching ? `Check the spelling, or try another ${what} number, customer or date.` : range !== "all" ? "Choose “All” to see older ones." : undefined);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
        <Card label="Not invoiced yet" value={cards.notInvoiced.text} sub={`${cards.notInvoiced.count} ${cards.notInvoiced.count === 1 ? "order" : "orders"}`} />
        <Card label="Unpaid" value={cards.unpaid.text} sub={`${cards.unpaid.count} ${cards.unpaid.count === 1 ? "invoice" : "invoices"} with a balance`} />
        <Card label="Paid this month" value={cards.paidThisMonth.text} />
      </div>

      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line">
        <nav aria-label="Billing" role="tablist" className="flex gap-0.5 overflow-x-auto">
          {tabs.map(([k, label, n]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => switchTab(k)}
              className={`flex cursor-pointer items-center gap-2 border-b-[3px] bg-transparent px-3.5 py-2.5 text-sm whitespace-nowrap ${tab === k ? "border-brand font-semibold text-ink" : "border-transparent font-medium text-muted hover:text-ink"}`}>
              {label}
              {!!n && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-brand-ink">{n}</span>}
            </button>
          ))}
        </nav>
        <div className="flex gap-2 pb-2">
          {extra}
          <button type="button" className={buttonClass("primary")} onClick={() => openNew({ customer: customerId })}>+ New invoice</button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 max-sm:flex-nowrap">
        <div className="min-w-[220px] flex-1 max-sm:min-w-0"><SearchBox value={q} onChange={(v) => { setQ(v); reload(tab, v, range, 300); }} placeholder={searchHint} /></div>
        <div className={tab === "proofs" ? "hidden" : "max-sm:hidden"}><FilterChips options={RANGES} value={range} onChange={(k) => { setRange(k); reload(tab, q, k, 0); }} /></div>
        <Select aria-label="Date" value={range} onChange={(e) => { const k = e.target.value as DateRange; setRange(k); reload(tab, q, k, 0); }} className={`hidden w-auto shrink-0 ${tab === "proofs" ? "" : "max-sm:block"}`}>
          {RANGES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
        </Select>
      </div>

      {/* The list reaches the screen's bottom and scrolls inside (owner 2026-12-10), computers only. */}
      <div ref={fillScreen} className="flex min-w-0 flex-col gap-3 min-[1100px]:min-h-0 min-[1100px]:overflow-y-auto min-[1100px]:pr-1">
      {tab === "invoices" && (lists.invoices.rows.length === 0 ? <Empty title={loading ? "Searching…" : none("invoices")} note={loading ? undefined : hint("invoice")} /> : (
        <>
          <ul className="m-0 hidden list-none flex-col gap-3 p-0 max-sm:flex">
            {lists.invoices.rows.map((r) => (
              <li key={r.id} onClick={rowToggle(() => flip(r.id))} className={`flex cursor-pointer flex-col gap-2.5 rounded-xl border bg-surface p-4 ${paidOpen.has(r.id) ? "border-brand/40" : "border-line"}`}>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex min-w-0 items-start gap-1"><OpenToggle open={paidOpen.has(r.id)} code={r.code} onClick={() => flip(r.id)} />
                    <span className="flex min-w-0 flex-col gap-0.5"><button type="button" onClick={() => setSide({ kind: "invoice", code: r.code })} className="cursor-pointer self-start bg-transparent p-0 text-left font-bold whitespace-nowrap text-ink">{r.code}</button><span className="text-xs text-muted">{who ? `${r.customer} · ` : ""}{r.date}</span></span></span>
                  <span className="flex flex-col items-end"><b className="tabular-nums">{money(r.total, r.currency)}</b><span className="text-xs text-muted">Due {money(r.balance, r.currency)}</span></span>
                </div>
                <Pill s={r.status} />
                {paidOpen.has(r.id) && <PaidWhen r={r} />}
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" className={buttonClass("default", true, "justify-center")} onClick={() => setOpen(r.code)}>View</button>
                  <button type="button" disabled={!r.balance} className={buttonClass("default", true, "justify-center")} onClick={() => setPaying(r)}>Payment</button>
                </div>
              </li>
            ))}
          </ul>
          <div className="overflow-x-auto rounded-xl border border-line bg-surface max-sm:hidden min-[1100px]:flex-[1_0_auto]">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead><tr>
                <th className={`${th} w-10 !pr-0`}><span className="sr-only">Paid when</span></th><th className={th}>Invoice</th>{who && <th className={th}>Customer</th>}<th className={th}>Date</th><th className={th}>Orders</th>
                <th className={`${th} text-right`}>Total</th><th className={`${th} text-right`}>Balance due</th><th className={th}>Status</th><th className={th}><span className="sr-only">Actions</span></th>
              </tr></thead>
              {lists.invoices.rows.map((r) => (
                <tbody key={r.id} onClick={rowToggle(() => flip(r.id))}
                  className={`cursor-pointer border-b border-line last:border-b-0 [&_td]:border-b-0 ${paidOpen.has(r.id) ? "bg-sunken/50" : "hover:bg-sunken/60"}`}>
                  <tr>
                    <td className={`${td} !pr-0`}><OpenToggle open={paidOpen.has(r.id)} code={r.code} onClick={() => flip(r.id)} /></td>
                    <td className={td}><button type="button" onClick={() => setSide({ kind: "invoice", code: r.code })} className="cursor-pointer bg-transparent p-0 font-semibold whitespace-nowrap text-ink hover:underline">{r.code}</button></td>
                    {who && <td className={td}>{r.customer}</td>}
                    <td className={`${td} whitespace-nowrap text-muted`}>{r.date}</td>
                    <td className={`${td} max-w-[200px] truncate text-muted`} title={r.orders}>{r.orders || "Opening balance"}</td>
                    <td className={`${td} text-right font-semibold tabular-nums`}>{money(r.total, r.currency)}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(r.balance, r.currency)}</td>
                    <td className={td}><Pill s={r.status} /></td>
                    <td className={`${td} text-right whitespace-nowrap`}>
                      <span className="inline-flex gap-1.5">
                        <button type="button" className={buttonClass("default", true)} onClick={() => setOpen(r.code)}>View</button>
                        <button type="button" disabled={!r.balance} className={buttonClass("default", true)} onClick={() => setPaying(r)}>Record payment</button>
                      </span>
                    </td>
                  </tr>
                  {paidOpen.has(r.id) && <tr><td className={td} /><td className={`${td} !pt-0 !pb-3.5`} colSpan={who ? 8 : 7}><PaidWhen r={r} /></td></tr>}
                  </tbody>
                ))}
            </table>
          </div>
        </>
      ))}

      {tab === "orders" && (lists.orders.rows.length === 0 ? <Empty title={loading ? "Searching…" : none("orders")} note={loading ? undefined : hint("order")} /> : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface min-[1100px]:flex-[1_0_auto]">
          <table className="w-full min-w-[520px] border-collapse text-sm">
            <thead><tr>
              <th className={th}>Order</th>{who && <th className={th}>Customer</th>}<th className={th}>Date</th><th className={`${th} text-right`}>Pieces</th>
              <th className={`${th} text-right`}>Amount</th><th className={th}>Status</th><th className={th}><span className="sr-only">Actions</span></th>
            </tr></thead>
            <tbody>
              {lists.orders.rows.map((r) => (
                <tr key={r.code} className="hover:bg-sunken/60 [&:last-child>td]:border-b-0">
                  <td className={`${td} font-semibold`}>{r.code}</td>
                  {who && <td className={td}>{r.customer}</td>}
                  <td className={`${td} whitespace-nowrap text-muted`}>{r.date}</td>
                  <td className={`${td} text-right tabular-nums text-muted`}>{r.pieces}</td>
                  <td className={`${td} text-right font-semibold tabular-nums`}>{r.amount}{r.unpriced > 0 && <span className="block text-[11px] font-normal text-muted">{r.unpriced} not priced</span>}</td>
                  <td className={td}><Pill s="not" /></td>
                  <td className={`${td} text-right`}>
                    {/* Owner 2026-12-10: View (the order's price summary PDF), not "Invoice"; invoices are made with "+ New invoice". */}
                    <button type="button" className={buttonClass("default", true)} onClick={() => setOpen(r.code)}>View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {tab === "proofs" && (lists.proofs.rows.length === 0 ? <Empty title={loading ? "Searching…" : searching ? `No payments match “${q.trim()}”` : "No payments to check"} note={loading || searching ? undefined : "When a customer sends a payment slip, it shows here."} /> : (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {lists.proofs.rows.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => setSide({ kind: "proof", proof: r })}
                className="flex w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-line bg-surface px-4 py-3 text-left hover:bg-sunken/60">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <b>{who ? r.customer : money(r.amount, r.currency)}</b>
                  <span className="text-xs text-muted">Paid {r.date}{r.reference ? ` · Ref ${r.reference}` : ""} · sent {r.sentAt}{r.invoices.length ? ` · ${r.invoices.join(", ")}` : ""}</span>
                </span>
                {who && <b className="tabular-nums">{money(r.amount, r.currency)}</b>}
                <span className={buttonClass("primary", true)}>Check</span>
              </button>
            </li>
          ))}
        </ul>
      ))}

      {tab === "payments" && (lists.payments.rows.length === 0 ? <Empty title={loading ? "Searching…" : none("payments")} note={loading ? undefined : hint("payment")} /> : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface min-[1100px]:flex-[1_0_auto]">
          <table className="w-full min-w-[520px] border-collapse text-sm">
            <thead><tr>
              <th className={th}>Date</th><th className={th}>Invoice</th>{who && <th className={th}>Customer</th>}<th className={`${th} text-right`}>Amount</th>
            </tr></thead>
            <tbody>
              {lists.payments.rows.map((r) => (
                <tr key={r.id} className="hover:bg-sunken/60 [&:last-child>td]:border-b-0">
                  <td className={`${td} whitespace-nowrap text-muted`}>{r.date}</td>
                  <td className={td}><button type="button" onClick={() => setSide({ kind: "invoice", code: r.invoice })} className="cursor-pointer bg-transparent p-0 font-semibold text-ink hover:underline">{r.invoice}</button></td>
                  {who && <td className={td}>{r.customer}</td>}
                  <td className={`${td} text-right font-semibold tabular-nums`}>{money(r.amount, r.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {shown < total && <div ref={endRef} className="py-2 text-center text-xs text-muted"><MoreNote count={shown} total={total} /></div>}
      </div>
      {open && (open.startsWith("OR-") || open.startsWith("SR-")
        ? <PdfViewer url={`/api/price-summary?code=${open}`} title={`Price summary ${open}`} onClose={() => setOpen(null)} />
        : <PdfViewer url={`/api/invoice?code=${open}`} title={`Invoice ${open}`} onClose={() => setOpen(null)} />)}
      {side && (
        <DetailPanel wide browse={false} full={full} onToggleFull={() => setFull(!full)} onClose={() => { setSide(null); setFull(false); }}
          titleExtra={side.kind === "new" && form ? <span ref={setFoot} className="flex items-center gap-2" /> : undefined}
          title={side.kind === "new" ? "New invoice" : side.kind === "proof" ? "Check payment" : `Invoice ${side.code}`}>
          {side.kind === "proof" ? (
            <ProofCheck key={side.proof.id} proof={side.proof} onDone={() => { setSide(null); setVer((v) => v + 1); reload(tab, q, range, 0); }} />
          ) : side.kind === "new" ? (
            !form ? <p className="m-0 text-sm text-muted">Loading…</p> : (
              <InvoiceForm key={`${side.start.customer ?? ""}-${side.start.order ?? ""}`} foot={foot} customers={form.customers} next={form.next} today={form.today} start={side.start}
                onCancel={() => setSide(null)}
                onDone={(code, moved) => {
                  setSide(null); setOpen(code); reload(tab, q, range, 0);
                  // Someone saved the shown number first: this one took the next (owner 2026-12-10: never stop).
                  toast(moved ? `${form.next} was taken just now, so this invoice is ${code}` : `Invoice ${code} saved`);
                }} />
            )
          ) : (
            <InvoiceDetails code={side.code} version={ver} onPdf={() => setOpen(side.code)} onPay={(inv) => setPaying(inv)} />
          )}
        </DetailPanel>
      )}
      {paying && <PaymentDialog inv={paying} onClose={() => setPaying(null)} onDone={() => { setPaying(null); setVer((v) => v + 1); reload(tab, q, range, 0); }} />}
    </div>
  );
}


/**
 * Record a payment (owner 2026-12-10: part payments). It pays the customer's oldest unpaid invoice first, so an old
 * balance is cleared first; at most what the customer owes in all. The amount starts at this invoice's balance.
 */
function PaymentDialog({ inv, onClose, onDone }: { inv: InvoiceRow; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [due, setDue] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    customerDue({ customerId: inv.customerId, currency: inv.currency }).then((v) => live && setDue(v)).catch(() => {});
    return () => { live = false; };
  }, [inv.customerId, inv.currency]);
  const [amount, setAmount] = useState(priceInput(inv.balance, inv.currency));
  const [paidOn, setPaidOn] = useState(() => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date()));
  // A payment slip instead of a method (owner 2026-12-10), optional; uploaded when saving.
  const [slip, setSlip] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    const a = readAmount(amount, inv.currency);
    if (!a.ok) return setError(a.error);
    setBusy(true); setError(null);
    let file: PickedUpload | undefined;
    if (slip) {
      const up = await uploadPicked(slip, (t) => createSlipUpload({ invoiceId: inv.id, ...t }), setProgress);
      setProgress(null);
      if (!up.ok) { setBusy(false); return setError(up.error); }
      file = up.data;
    }
    const r = await recordPayment({ invoiceId: inv.id, amount: a.cents, paidOn, file, note: note || undefined });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    const paid = r.data?.paid ?? [];
    toast(paid.length > 1 ? `Payment saved: ${paid.join(", ")}` : `Payment saved on ${paid[0]?.split(" ")[0] ?? inv.code}`);
    onDone();
  };
  return (
    <Dialog title={`Record payment · ${inv.code}`} onClose={onClose}>
      <p className="m-0 text-sm text-muted">{inv.customer} · This invoice <b className="text-ink">{money(inv.balance, inv.currency)}</b>
        {due != null && due > inv.balance && <> · Owes in all <b className="text-ink">{money(due, inv.currency)}</b></>}</p>
      {due != null && due > inv.balance && <Note>The payment clears the oldest unpaid invoice first, then the next.</Note>}
      <Field label={`Amount (${inv.currency === "USD" ? "$" : "Rs"})`}><Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
      <Field label="Date"><Input type="date" value={paidOn} onChange={(e) => setPaidOn(e.target.value)} /></Field>
      <Field label="Payment slip" optional><FilePicker accept={SLIP_ACCEPT} label="Add photo or PDF" picked={slip} onPick={setSlip} progress={progress} /></Field>
      <Field label="Note" optional><Input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} /></Field>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" busy={busy} onClick={save}>{progress != null ? "Uploading…" : "Save payment"}</Button>
      </div>
    </Dialog>
  );
}

