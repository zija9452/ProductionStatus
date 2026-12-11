"use client";

import { useRef, useState, type ReactNode } from "react";
import { awaitingRows, myInvoices, myProofs } from "@/app/(portal)/portal/[tab]/actions";
import { PayProof, type Due } from "@/components/portal/PayProof";
import { OpenToggle, PaidWhen, rowToggle } from "@/components/billing/PaidWhen";
import { buttonClass } from "@/components/ui/button-class";
import { fillScreen } from "@/components/ui/fill-screen";
import { Select } from "@/components/ui/Field";
import { FilterChips, SearchBox } from "@/components/ui/ListControls";
import { PdfViewer } from "@/components/ui/PdfViewer";
import { MoreNote, useEndReached } from "@/components/ui/ScrollMore";
import type { AwaitingRow, DateRange } from "@/lib/admin/queries";
import type { InvoiceRow, ProofRow } from "@/lib/billing/queries";
import { STATUS_LABEL, type InvoiceStatus } from "@/lib/domain/invoice";
import { money } from "@/lib/domain/prices";

const PILL: Record<InvoiceStatus, string> = { paid: "bg-[#e6f4ea] text-[#137333]", partly: "bg-[#e8f0fe] text-[#1967d2]", unpaid: "bg-[#fce8e6] text-[#c5221f]" };
const Status = ({ s }: { s: InvoiceStatus }) => <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap ${PILL[s]}`}>{STATUS_LABEL[s]}</span>;

const RANGES: { key: DateRange; label: string }[] = [
  { key: "month", label: "This month" }, { key: "3m", label: "Last 3 months" }, { key: "year", label: "This year" }, { key: "all", label: "All" },
];

type Tab = "invoices" | "awaiting";

/** A sent payment's state (owner 2026-12-10): waiting for J&S to check the bank, received, or not received. */
const PROOF: Record<ProofRow["status"], [string, string]> = {
  review: ["Under review", "bg-[#fff1cc] text-[#8a5a00]"], received: ["Received", "bg-[#e6f4ea] text-[#137333]"], rejected: ["Not received", "bg-[#fce8e6] text-[#c5221f]"],
};
const ProofPill = ({ s }: { s: ProofRow["status"] }) => <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap ${PROOF[s][1]}`}>{PROOF[s][0]}</span>;

/**
 * Computers (owner 2026-12-10): the total card fills the screen's height and stays; only the list beside it scrolls.
 * Phones and tablets: one column, the page scrolls as before.
 */
const SPLIT = "grid items-start gap-4 min-[1100px]:grid-cols-[300px_minmax(0,1fr)] min-[1100px]:items-stretch";
const LIST = "flex min-w-0 flex-col min-[1100px]:min-h-0 min-[1100px]:overflow-y-auto min-[1100px]:pr-1";
/**
 * The search and date chips stay at the top while the list scrolls (owner 2026-12-11: at row 100 they still need to
 * search). Phones: under the 56px phone header; tablets: under the 48px top bar (the page scrolls); computers: at the
 * top of the list's own scroll box.
 */
const BAR = "sticky top-0 z-10 bg-surface py-1 phone:top-14 min-[821px]:max-[1099px]:top-12";

const th = "border-b border-line px-3 py-2.5 text-left text-xs font-bold tracking-[.04em] text-muted uppercase";
const td = "border-b border-line px-3 py-3 align-middle";

/**
 * The tab's summary (owner 2026-12-09, like a statement's): label, the amount, how many orders and pieces, one note;
 * soft gold like the price summary's Subtotal. On a computer it stands on the left of the list.
 */
function Total({ label, amount, sub, note, action }: { label: string; amount: string; sub: string; note: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-[#f0dca8] bg-[#fff6e0] p-5 max-sm:p-4 min-[1100px]:h-full">
      <span className="text-xs font-bold tracking-[.06em] text-[#8a5a00] uppercase">{label}</span>
      <span className="font-display text-3xl font-bold tabular-nums max-sm:text-2xl">{amount}</span>
      <span className="text-[13px] font-semibold text-ink/70">{sub}</span>
      {action}
      <span className="mt-2 flex gap-1.5 border-t border-[#f0dca8] pt-2.5 text-[12.5px] text-muted min-[1100px]:mt-auto"><span aria-hidden>ⓘ</span><span>{note}</span></span>
    </div>
  );
}

/**
 * The customer's Invoices page (owner 2026-12-09), like a real billing page: two tabs, "Invoices" (the bills we issue,
 * often one for several orders) and "Not invoiced yet" (orders sent, no invoice yet; owner 2026-12-09: "Pending"/"Unpaid" is for invoices not paid). Each tab has its total on top and
 * its documents in a list, each opened (View, like a PDF) or downloaded.
 */
/**
 * `first`: the first page from the server; `count` and `awaitingTotal`: every order awaiting an invoice (the badge and
 * the total card don't change with the search). Like the other lists (owner 2026-12-09): the search (order number) and
 * the date chips run on the server, 50 rows at a time, the next ones load as the list is scrolled to its end.
 */
export function InvoicesView({ first, count, pieces, awaitingTotal, invoices, invoiceCount, owed, proofs, due }: {
  first: { rows: AwaitingRow[]; total: number }; count: number; pieces: number; awaitingTotal: string;
  invoices: { rows: InvoiceRow[]; total: number }; invoiceCount: number; owed: { text: string; count: number }; proofs: { rows: ProofRow[]; total: number };
  /** What they owe per currency, sent with the page so the slip form opens with the amount already in (owner 2026-12-10). */
  due: Due[];
}) {
  const [tab, setTab] = useState<Tab>("invoices");
  // Send payment slip (owner 2026-12-10): from the Balance due card only (no Pay on each invoice); oldest first.
  const [paying, setPaying] = useState<null | { invoice?: InvoiceRow }>(null);
  const [sent, setSent] = useState(proofs);
  /** After sending a slip: the newest ones again (the card shows the latest one's state). */
  const refreshSent = async () => { const r = await myProofs({}).catch(() => null); if (r) setSent(r); };
  const [open, setOpen] = useState<string | null>(null);
  /** Invoices opened with ">" to see when they were paid (owner 2026-12-10). */
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set());
  const flip = (id: string) => setShown((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const [inv, setInv] = useState(invoices);
  const [invLoading, setInvLoading] = useState(false);
  // Search and date chips on Invoices too (owner 2026-12-10), "This month" first like "Not Invoiced Yet".
  const [invQ, setInvQ] = useState("");
  const [invRange, setInvRange] = useState<DateRange>("month");
  const invTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const invAsk = useRef(0);
  const reloadInvoices = (nq: string, nr: DateRange, wait: number) => {
    if (invTimer.current) clearTimeout(invTimer.current);
    invTimer.current = setTimeout(async () => {
      const id = ++invAsk.current;
      setInvLoading(true);
      const r = await myInvoices({ q: nq.trim() || undefined, range: nr, offset: 0 }).catch(() => null);
      if (id !== invAsk.current) return;
      setInvLoading(false);
      if (r) setInv(r);
    }, wait);
  };
  const moreInvoices = async () => {
    if (invLoading) return;
    const id = invAsk.current;
    setInvLoading(true);
    const r = await myInvoices({ q: invQ.trim() || undefined, range: invRange, offset: inv.rows.length }).catch(() => null);
    setInvLoading(false);
    if (r && id === invAsk.current) setInv((l) => ({ rows: [...l.rows, ...r.rows.filter((x) => !l.rows.some((y) => y.id === x.id))], total: r.total }));
  };
  const invNone = !invQ.trim() && invRange === "month" ? "No invoices this month" : "No invoices match";
  const { endRef: invEndRef } = useEndReached<HTMLDivElement>(tab === "invoices" && inv.rows.length < inv.total ? moreInvoices : undefined, inv.rows.length);
  const [q, setQ] = useState("");
  // Owner 2026-12-09: "This month" first and chosen at the start (the server sends that page first too).
  const [range, setRange] = useState<DateRange>("month");
  const [list, setList] = useState(first);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ask = useRef(0);
  const awaiting = list.rows;
  /** A new search or chip: the first page again (the newest request wins). */
  const reload = (nq: string, nr: DateRange, wait: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const id = ++ask.current;
      setLoading(true);
      const r = await awaitingRows({ q: nq.trim() || undefined, range: nr, offset: 0 }).catch(() => null);
      if (id !== ask.current) return;
      setLoading(false);
      if (r) setList(r);
    }, wait);
  };
  const next = async () => {
    if (loading) return;
    const id = ask.current;
    setLoading(true);
    const r = await awaitingRows({ q: q.trim() || undefined, range, offset: awaiting.length }).catch(() => null);
    setLoading(false);
    if (r && id === ask.current) setList((l) => ({ rows: [...l.rows, ...r.rows.filter((x) => !l.rows.some((y) => y.code === x.code))], total: r.total }));
  };
  const { endRef } = useEndReached<HTMLDivElement>(awaiting.length < list.total ? next : undefined, awaiting.length);
  const filtered = q.trim() !== "" || range !== "all";
  const none = !q.trim() && range === "month" ? "No orders this month" : "No orders match";
  // Two tabs (owner 2026-12-10): no "Payments sent" tab; the latest slip's state shows on the Balance due card.
  const tabs: [Tab, string, number][] = [["invoices", "Invoices", invoiceCount], ["awaiting", "Not Invoiced Yet", count]];
  const latest = sent.rows[0];
  return (
    <div className="flex flex-col gap-5">
      <nav aria-label="Invoices" role="tablist" className="flex gap-0.5 overflow-x-auto border-b border-line">
        {tabs.map(([k, label, n]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`flex cursor-pointer items-center gap-2 border-b-[3px] bg-transparent px-3.5 py-2.5 text-sm whitespace-nowrap ${tab === k ? "border-brand font-semibold text-ink" : "border-transparent font-medium text-muted hover:text-ink"}`}>
            {label}
            {n > 0 && <span className="rounded-full bg-sunken px-2 py-0.5 text-[11px] font-bold">{n}</span>}
          </button>
        ))}
      </nav>

      {tab === "invoices" ? (
        !invoiceCount ? (
          <div role="tabpanel" aria-label="Invoices" className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center max-sm:px-4 max-sm:py-8">
            <b>No invoices yet</b>
            <span className="max-w-[420px] text-sm text-muted">We send the invoice after we review your orders. Orders without an invoice yet are under “Not Invoiced Yet”.</span>
          </div>
        ) : (
        <div role="tabpanel" aria-label="Invoices" ref={fillScreen} className={SPLIT}>
          <Total label="Balance due" amount={owed.text} sub={`${owed.count} ${owed.count === 1 ? "invoice" : "invoices"} to pay`}
            note={owed.count ? "Paid us? Send the payment slip and we'll confirm it." : "All your invoices are paid. Thank you!"}
            action={<>
              {owed.count > 0 && <button type="button" className={buttonClass("primary", false, "mt-3 w-full justify-center")} onClick={() => setPaying({})}>Send payment slip</button>}
              {/* The last slip sent, until we receive it (owner 2026-12-10: no Payments tab, just its state here). */}
              {latest && latest.status !== "received" && (
                <span className="mt-2 flex flex-wrap items-center gap-1.5 text-[12.5px]">
                  <ProofPill s={latest.status} /><span className="text-muted">{money(latest.amount, latest.currency)} sent {latest.date}</span>
                  {latest.status === "rejected" && latest.reason && <span className="basis-full text-[#c5221f]">{latest.reason}</span>}
                </span>
              )}
            </>} />
          <div className={`${LIST} gap-3`}>
            <div className={`${BAR} flex flex-wrap items-center gap-2.5 max-sm:flex-nowrap`}>
              <div className="min-w-[220px] flex-1 max-sm:min-w-0"><SearchBox value={invQ} onChange={(v) => { setInvQ(v); reloadInvoices(v, invRange, 300); }} placeholder="Search invoices..." /></div>
              <div className="max-sm:hidden"><FilterChips options={RANGES} value={invRange} onChange={(k) => { setInvRange(k); reloadInvoices(invQ, k, 0); }} /></div>
              <Select aria-label="Date" value={invRange} onChange={(e) => { const k = e.target.value as DateRange; setInvRange(k); reloadInvoices(invQ, k, 0); }}
                className="hidden w-auto shrink-0 max-sm:block">
                {RANGES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
              </Select>
            </div>
            {!inv.rows.length ? (
              <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-line bg-surface px-6 py-10 text-center">
                <b>{invLoading ? "Searching…" : invNone}</b>
                {!invLoading && <span className="text-sm text-muted">{invQ.trim() ? "Try another invoice or order number, or date (09 Dec 2026)." : "Choose \u201cAll\u201d to see older ones."}</span>}
              </div>
            ) : <>
            <ul className="m-0 hidden list-none flex-col gap-3 p-0 max-sm:flex">
              {inv.rows.map((r) => (
                <li key={r.id} onClick={rowToggle(() => flip(r.id))} className={`flex cursor-pointer flex-col gap-3 rounded-xl border bg-surface p-4 ${shown.has(r.id) ? "border-brand/40" : "border-line"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex min-w-0 items-start gap-1"><OpenToggle open={shown.has(r.id)} code={r.code} onClick={() => flip(r.id)} />
                      <span className="flex min-w-0 flex-col gap-0.5"><b className="whitespace-nowrap">{r.code}</b><span className="text-xs text-muted">{r.date}{r.orders ? ` · ${r.orders}` : ""}</span></span></span>
                    <span className="flex shrink-0 flex-col items-end"><b className="text-lg tabular-nums">{money(r.total, r.currency)}</b>{r.balance > 0 && <span className="text-xs text-muted">Due {money(r.balance, r.currency)}</span>}</span>
                  </div>
                  <span className="self-start"><Status s={r.status} /></span>
                  {shown.has(r.id) && <PaidWhen r={r} />}
                  <div className="grid gap-2">
                    <button type="button" className={buttonClass("default", false, "w-full justify-center")} onClick={() => setOpen(r.code)}>View</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="overflow-x-auto rounded-xl border border-line bg-surface max-sm:hidden min-[1100px]:flex-[1_0_auto]">
              <table className="w-full min-w-[600px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className={`${th} w-10 !pr-0`}><span className="sr-only">Paid when</span></th><th className={th}>Invoice</th><th className={th}>Date</th><th className={th}>Orders</th><th className={`${th} text-right`}>Total</th>
                    <th className={`${th} text-right`}>Balance due</th><th className={th}>Status</th><th className={`${th} text-right`}><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                {inv.rows.map((r) => (
                  <tbody key={r.id} onClick={rowToggle(() => flip(r.id))}
                    className={`cursor-pointer border-b border-line last:border-b-0 [&_td]:border-b-0 ${shown.has(r.id) ? "bg-sunken/50" : "hover:bg-sunken/60"}`}>
                    <tr>
                      <td className={`${td} !pr-0`}><OpenToggle open={shown.has(r.id)} code={r.code} onClick={() => flip(r.id)} /></td>
                      <td className={td}><button type="button" onClick={() => setOpen(r.code)} className="cursor-pointer bg-transparent p-0 font-semibold whitespace-nowrap text-ink hover:underline">{r.code}</button></td>
                      <td className={`${td} whitespace-nowrap text-muted`}>{r.date}</td>
                      <td className={`${td} max-w-[180px] truncate text-muted`} title={r.orders}>{r.orders || "Opening balance"}</td>
                      <td className={`${td} text-right font-semibold tabular-nums`}>{money(r.total, r.currency)}</td>
                      <td className={`${td} text-right tabular-nums`}>{money(r.balance, r.currency)}</td>
                      <td className={td}><Status s={r.status} /></td>
                      <td className={`${td} text-right whitespace-nowrap`}>
                        <span className="inline-flex gap-1.5">
                          <button type="button" className={buttonClass("default", true)} onClick={() => setOpen(r.code)}>View</button>
                        </span>
                      </td>
                    </tr>
                    {shown.has(r.id) && <tr><td className={td} /><td className={`${td} !pt-0 !pb-3.5`} colSpan={7}><PaidWhen r={r} /></td></tr>}
                    </tbody>
                  ))}
              </table>
            </div>
            {inv.rows.length < inv.total && <div ref={invEndRef} className="py-2 text-center text-xs text-muted"><MoreNote count={inv.rows.length} total={inv.total} /></div>}
            </>}
          </div>
        </div>
        )
      ) : (
        // On a computer the summary on the left, the search and list on the right (owner 2026-12-09); smaller screens: one column.
        <div role="tabpanel" aria-label="Not Invoiced Yet" ref={count > 0 ? fillScreen : undefined} className={count > 0 ? SPLIT : "flex flex-col gap-4"}>
          {/* The total only once there is something to add up (owner 2026-12-09: not a second empty message). */}
          {count > 0 && <Total label="Not Invoiced Yet" amount={awaitingTotal}
            sub={`${count} ${count === 1 ? "order" : "orders"} · ${pieces} ${pieces === 1 ? "piece" : "pieces"}`}
            note="We'll send your invoice soon. Shipping or discounts, if any, will be shown on it." />}
          <div className={`${LIST} gap-4`}>
          {/* Search and date chips once there are orders (owner 2026-12-09: 1000+ rows). */}
          {count > 0 && (
            // Phones (owner 2026-12-09: mobile friendly): search and a date dropdown on one line; bigger screens: the chips.
            <div className={`${BAR} flex flex-wrap items-center gap-2.5 max-sm:flex-nowrap`}>
              <div className="min-w-[220px] flex-1 max-sm:min-w-0"><SearchBox value={q} onChange={(v) => { setQ(v); reload(v, range, 300); }} placeholder="Search orders..." /></div>
              <div className="max-sm:hidden"><FilterChips options={RANGES} value={range} onChange={(k) => { setRange(k); reload(q, k, 0); }} /></div>
              <Select aria-label="Date" value={range} onChange={(e) => { const k = e.target.value as DateRange; setRange(k); reload(q, k, 0); }}
                className="hidden w-auto shrink-0 max-sm:block">
                {RANGES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
              </Select>
            </div>
          )}
          {count > 0 && !awaiting.length ? (
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-line bg-surface px-6 py-10 text-center">
              <b>{loading ? "Searching…" : none}</b>
              {!loading && filtered && <span className="text-sm text-muted">Try another order number or date.</span>}
            </div>
          ) : !awaiting.length ? (
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center max-sm:px-4 max-sm:py-8">
              <b>All your orders are invoiced</b>
              <span className="max-w-[420px] text-sm text-muted">When you send an order, its price summary shows here until we invoice it.</span>
            </div>
          ) : (
            <>
            {/* Phones (owner 2026-12-09: every device): one card per order, the actions full width. */}
            <ul className="m-0 hidden list-none flex-col gap-3 p-0 max-sm:flex">
              {awaiting.map((r) => (
                <li key={r.code} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <b>{r.code}</b>
                      <span className="text-xs text-muted">{r.date} · {r.articles} {r.articles === 1 ? "article" : "articles"} · {r.pieces} pcs</span>
                    </span>
                    <b className="shrink-0 text-lg tabular-nums">{r.amount}</b>
                  </div>
                  <span className="self-start rounded-full bg-[#fff1cc] px-2.5 py-1 text-[11.5px] font-semibold text-[#8a5a00]">Not Invoiced</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" className={buttonClass("default", false, "w-full justify-center")} onClick={() => setOpen(r.code)}>View</button>
                    <a href={`/api/price-summary?code=${r.code}&download=1`} download className={buttonClass("default", false, "w-full justify-center no-underline")}>Download</a>
                  </div>
                </li>
              ))}
            </ul>
            {/* Tablets and computers: the list as a table. */}
            <div className="overflow-x-auto rounded-xl border border-line bg-surface max-sm:hidden min-[1100px]:flex-[1_0_auto]">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className={th}>Order</th><th className={th}>Date</th><th className={`${th} !text-center`}>Articles</th><th className={`${th} !text-center`}>Pieces</th>
                    <th className={`${th} text-right`}>Amount</th><th className={th}>Status</th><th className={`${th} text-right`}><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {awaiting.map((r) => (
                    <tr key={r.code} className="hover:bg-sunken/60 [&:last-child>td]:border-b-0">
                      <td className={td}><button type="button" onClick={() => setOpen(r.code)} className="cursor-pointer bg-transparent p-0 font-semibold whitespace-nowrap text-ink hover:underline">{r.code}</button></td>
                      <td className={`${td} text-muted`}>{r.date}</td>
                      <td className={`${td} text-center tabular-nums text-muted`}>{r.articles}</td>
                      <td className={`${td} text-center tabular-nums text-muted`}>{r.pieces}</td>
                      <td className={`${td} text-right font-semibold tabular-nums`}>{r.amount}</td>
                      <td className={td}><span className="rounded-full bg-[#fff1cc] px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap text-[#8a5a00]">Not Invoiced</span></td>
                      <td className={`${td} text-right whitespace-nowrap`}>
                        <span className="inline-flex gap-1.5">
                          <button type="button" className={buttonClass("default", true)} onClick={() => setOpen(r.code)}>View</button>
                          <a href={`/api/price-summary?code=${r.code}&download=1`} download className={buttonClass("default", true, "no-underline")}>Download</a>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {awaiting.length < list.total && <div ref={endRef} className="py-2 text-center text-xs text-muted"><MoreNote count={awaiting.length} total={list.total} /></div>}
            </>
          )}
          </div>
        </div>
      )}
      {paying && <PayProof due={due} invoice={paying.invoice} onClose={() => setPaying(null)} onSent={() => { setPaying(null); void refreshSent(); }} />}
      {open && (open.startsWith("INV-")
        ? <PdfViewer url={`/api/invoice?code=${open}`} title={`Invoice ${open}`} onClose={() => setOpen(null)} />
        : <PdfViewer url={`/api/price-summary?code=${open}`} title={`Price summary ${open}`} onClose={() => setOpen(null)} />)}
    </div>
  );
}
