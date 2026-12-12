"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { billableCurrencies, billableOrders, createInvoice, customerDue, invoiceDraft } from "@/app/(staff)/app/billing/actions";
import { readAmount } from "@/components/billing/BillingView";
import { Button } from "@/components/ui/Button";
import { SelectOrCreate } from "@/components/admin/CatalogForms";
import { MultiPick } from "@/components/ui/MultiPick";
import { ErrorBox, Field, FieldGroup, Input, Note, Select } from "@/components/ui/Field";
import type { BillableOrder } from "@/lib/billing/queries";
import { lineAmount, type InvoiceLine } from "@/lib/domain/invoice";
import { money, type Currency } from "@/lib/domain/prices";

type Customer = { id: string; name: string; currency: Currency; waiting: number };
type Draft = { lines: InvoiceLine[]; subtotal: number; hints: string[]; unpriced: string[] };

/** Like the Shipment form (owner 2026-12-10): tall fields, one under the other, two side by side for amounts. */
const BIG = "h-12 text-[15px]";
const BIG_SEARCH = "h-12! text-[15px]!";
/** A locked amount (owner 2026-12-10): grey box and grey text, so it reads as worked out, not typed. */
const LOCKED = "!cursor-not-allowed !bg-sunken !text-muted !opacity-100";
const LTH = "border-b border-line px-3 py-2 text-left font-bold whitespace-nowrap uppercase";
const LTD = "border-b border-line px-3 py-2 align-top";
const FIT = "w-px whitespace-nowrap";

/**
 * New invoice in the side panel (owner 2026-12-10), entered like a shipment (fields, not the invoice's look; the look
 * is the PDF): Invoice no. (the next number; taken by then → the one after it), Date, Customer, the customer's orders not invoiced yet ticked in a search list, the lines they make (fixed
 * prices; a paired kit at the kit price), Shipping, Discount, Advance (what the customer already paid; owner 2026-12-10: one field; no Payment
 * and no Note; later payments go through Record payment), the totals,
 * and Save. No due date. Once saved, `onDone` opens its PDF.
 */
export function InvoiceForm({ customers, next, today, start, onDone, onCancel, foot }: {
  customers: Customer[]; next: string; today: string; start: { customer?: string; order?: string }; onDone: (code: string, moved: boolean) => void; onCancel: () => void;
  /** The panel's top bar slot (owner 2026-12-10: Cancel / Save there, like Administration's forms); none: under the form. */
  foot?: HTMLElement | null;
}) {
  const [customerId, setCustomerId] = useState(start.customer && customers.some((c) => c.id === start.customer) ? start.customer : "");
  const [date, setDate] = useState(today);
  // Ticked orders, kept whole (the search list shows one page at a time, so a ticked one may not be in it).
  const [picked, setPicked] = useState<BillableOrder[]>([]);
  /** Orders whose invoice lines are open (closed at first). */
  const [openRows, setOpenRows] = useState<string[]>([]);
  // The search list (owner 2026-12-10: 1000+ orders): one page from the server, more as it scrolls.
  const [list, setList] = useState<{ rows: BillableOrder[]; total: number } | null>(null);
  const [pq, setPq] = useState("");
  const [listLoading, setListLoading] = useState(false);
  const [currencies, setCurrencies] = useState<Currency[] | null>(null);
  const [currency, setCurrency] = useState<Currency>("USD");
  const [draftAnswer, setDraft] = useState<Draft | null>(null);
  // The lines could not be made (owner 2026-12-12: say so, never "Loading lines…" for ever).
  const [draftFailed, setDraftFailed] = useState(false);
  /** What the customer still owes on earlier invoices (this currency); shown under Total, not added into it. */
  const [previous, setPrevious] = useState<number | null>(null);
  const [shipping, setShipping] = useState("");
  const [discount, setDiscount] = useState("");
  const [advance, setAdvance] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ask = useRef(0);
  const listAsk = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cust = customers.find((c) => c.id === customerId);
  const codes = picked.map((o) => o.code);

  // The customer's currencies, then the first page of their orders (and the order the panel opened with, ticked).
  useEffect(() => {
    if (!customerId) return;
    let live = true;
    (async () => {
      const cs = (await billableCurrencies(customerId).catch(() => null)) ?? [];
      if (!live) return;
      const own = customers.find((c) => c.id === customerId)?.currency ?? "USD";
      const cur = cs.includes(own) ? own : cs[0] ?? own;
      setCurrencies(cs); setCurrency(cur);
      customerDue({ customerId, currency: cur }).then((v) => live && setPrevious(v ?? 0)).catch(() => {});
      const r = await billableOrders({ customerId, currency: cur }).catch(() => null);
      if (!live) return;
      setList(r ?? { rows: [], total: 0 });
      if (start.order && customerId === start.customer) {
        const one = await billableOrders({ customerId, currency: cur, q: start.order }).catch(() => null);
        const o = one?.rows.find((x) => x.code === start.order);
        if (live && o) setPicked([o]);
      }
    })();
    return () => { live = false; };
  }, [customerId, customers, start.order, start.customer]);

  /** A new search or currency: the first page again (the newest request wins). */
  const search = (q: string, cur: Currency, wait: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const id = ++listAsk.current;
      setListLoading(true);
      const r = await billableOrders({ customerId, currency: cur, q: q.trim() || undefined }).catch(() => null);
      if (id !== listAsk.current) return;
      setListLoading(false);
      if (r) setList(r);
    }, wait);
  };
  const more = async () => {
    if (!list || listLoading || list.rows.length >= list.total) return;
    const id = listAsk.current;
    setListLoading(true);
    const r = await billableOrders({ customerId, currency, q: pq.trim() || undefined, offset: list.rows.length }).catch(() => null);
    setListLoading(false);
    if (r && id === listAsk.current) setList((l) => ({ rows: [...(l?.rows ?? []), ...r.rows.filter((x) => !l?.rows.some((y) => y.code === x.code))], total: r.total }));
  };
  const tick = (ids: string[]) => {
    const known = new Map([...picked, ...(list?.rows ?? [])].map((o) => [o.code, o]));
    setPicked(ids.map((c) => known.get(c)).filter((o): o is BillableOrder => !!o));
  };

  // The lines for the ticked orders, made on the server (kit prices there).
  useEffect(() => {
    if (!customerId || !codes.length) return;
    const id = ++ask.current;
    invoiceDraft({ customerId, orders: codes, currency })
      .then((d) => { if (id === ask.current) { setDraft(d); setDraftFailed(!d); } })
      .catch(() => { if (id === ask.current) setDraftFailed(true); });
    // codes is a fresh array each render: its text decides.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId, codes.join(","), currency]);

  // The lines shown only while orders are ticked (an old answer is never shown for none).
  const draft = customerId && codes.length ? draftAnswer : null;
  const amt = (t: string) => readAmount(t, currency, true);
  const n = (t: string) => { const r = amt(t); return r.ok ? r.cents : 0; };
  const subtotal = draft?.subtotal ?? 0;
  const total = subtotal + n(shipping) - n(discount);
  const balance = total - n(advance);
  const m = (c: number) => money(c, currency);
  const sign = currency === "USD" ? "$" : "Rs";
  /** Numbers only (owner 2026-12-10: no letters): dollars with up to 2 decimals, rupees whole. */
  const digits = (v: string) => {
    const t = v.replace(currency === "PKR" ? /[^\d]/g : /[^\d.]/g, "");
    const [whole, ...rest] = t.split(".");
    return rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole;
  };
  /** An amount in a locked field: "1,234.50" / "1,500", no sign (the label has it). */
  const plain = (cents: number) => `${cents < 0 ? "-" : ""}${m(Math.abs(cents)).replace(/^(\$|Rs )/, "")}`;

  const generate = async () => {
    for (const [label, t] of [["Shipping", shipping], ["Discount", discount], ["Advance", advance]] as const) {
      const r = amt(t);
      if (!r.ok) return setError(`${label}: ${r.error}`);
    }
    setBusy(true); setError(null);
    const r = await createInvoice({
      customerId, orders: codes, currency, issuedOn: date, shipping: n(shipping), discount: n(discount), advance: n(advance),
    });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    onDone(r.data!.code, r.data!.code !== next);
  };

  const buttons = <>
    <Button onClick={onCancel}>Cancel</Button>
    <Button variant="primary" busy={busy} disabled={!codes.length || !draft?.lines.length || !!draft?.unpriced.length || total <= 0 || balance < 0} onClick={generate}>Save</Button>
  </>;
  return (
    <div className="flex flex-col gap-5">
      <Field label="Invoice no.">
        {/* The next free number; taken already when saved (someone else saved first) → the one after it. */}
        <Input className={BIG} value={next} disabled readOnly />
      </Field>
      <Field label="Date"><Input className={BIG} type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      {/* The customer is fixed once an order is ticked, like the Shipment's client. */}
      <SelectOrCreate label="Customer" value={customerId} placeholder="Search a customer…" inputClassName={BIG_SEARCH} disabled={codes.length > 0}
        options={customers.map((c) => ({ id: c.id, name: c.waiting ? `${c.name} (${c.waiting} not invoiced)` : c.name }))}
        onChange={(v) => { setCustomerId(v); setList(null); setCurrencies(null); setPicked([]); setPq(""); setPrevious(null); }}
        note={codes.length > 0 ? <span className="mt-1 block text-xs font-normal text-muted">Locked: orders are added. Remove them to change the customer.</span> : undefined} />
      {currencies && currencies.length > 1 && (
        <Field label="Currency">
          <Select className={BIG} value={currency} disabled={codes.length > 0} onChange={(e) => { const c = e.target.value as Currency; setCurrency(c); search(pq, c, 0); setPrevious(null); customerDue({ customerId, currency: c }).then((v) => setPrevious(v ?? 0)).catch(() => {}); }}>
            {currencies.map((c) => <option key={c} value={c}>{c === "USD" ? "US Dollars ($)" : "Rupees (Rs)"}</option>)}
          </Select>
        </Field>
      )}

      {/* Only once a customer is chosen (owner 2026-12-10: no "Choose the customer first" line). */}
      {cust && <FieldGroup label="Orders to invoice">
        {list === null ? <Note>Loading orders…</Note> : !list.total && !pq.trim() && !codes.length ? (
          <Note>{cust.name} has no orders waiting for an invoice.</Note>
        ) : (
          <>
            {/* Tick orders inside the search list (owner 2026-12-10); searched on the server, 50 at a time, more on
                scroll; no "Add all": each order is picked on purpose. */}
            <MultiPick label="Orders to invoice" value={codes} onChange={tick} inputClassName={BIG}
              placeholder="Search order # or date (09 Dec 2026), then tick…" query={pq} onQuery={(v) => { setPq(v); search(v, currency, 300); }}
              total={list.total} loading={listLoading} onEnd={more}
              options={list.rows.map((o) => ({ id: o.code, name: `${o.code} · ${o.date} · ${o.pieces} pcs${o.unpriced ? " · not priced" : ""}`, note: o.amount }))} />
            {codes.length > 0 && (
              <div className="overflow-x-auto pb-2">
                <table className="w-full border-collapse text-xs">
                  <thead><tr>
                    <th className={`${LTH} ${FIT}`}><span className="sr-only">Lines</span></th>
                    <th className={`${LTH} ${FIT}`}>Order</th><th className={`${LTH} w-full`}>Date</th><th className={`${LTH} ${FIT} text-right`}>Pcs</th>
                    <th className={`${LTH} ${FIT} text-right`}>Amount</th>
                    <th className={`${LTH} ${FIT}`}><button type="button" onClick={() => setPicked([])} className="cursor-pointer font-normal normal-case text-accent">Clear all</button></th>
                  </tr></thead>
                  <tbody>
                    {picked.map((o) => {
                      // This order's invoice lines (owner 2026-12-10: inside the order, closed until ▾ is clicked); a kit of two
                      // orders sits under the first one.
                      const mine = draft?.lines.filter((l) => l.orderCode === o.code) ?? [];
                      const billed = mine.reduce((n, l) => n + lineAmount(l), 0);
                      const isOpen = openRows.includes(o.code);
                      const flip = () => setOpenRows((r) => (isOpen ? r.filter((c) => c !== o.code) : [...r, o.code]));
                      return (
                        <Fragment key={o.code}>
                          <tr className="cursor-pointer hover:bg-sunken" onClick={flip}>
                            <td className={`${LTD} ${FIT}`}>
                              <button type="button" aria-expanded={isOpen} aria-label={isOpen ? `Hide ${o.code} lines` : `Show ${o.code} lines`}
                                onClick={(e) => { e.stopPropagation(); flip(); }} className="grid size-6 cursor-pointer place-items-center text-muted hover:text-ink">
                                <svg aria-hidden viewBox="0 0 24 24" className={`size-4 transition-transform ${isOpen ? "" : "-rotate-90"}`} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                              </button>
                            </td>
                            <td className={`${LTD} ${FIT} font-mono font-semibold text-ok`}>{o.code}</td>
                            <td className={`${LTD} w-full`}>{o.date}{o.unpriced ? <span className="block text-[#c5221f]">{o.unpriced} not priced</span> : null}</td>
                            <td className={`${LTD} ${FIT} text-right tabular-nums`}>{o.pieces}</td>
                            {/* The amount as invoiced (kit prices applied) once the lines are in; else its price summary's. */}
                            <td className={`${LTD} ${FIT} text-right font-semibold tabular-nums`}>{draft ? m(billed) : o.amount}</td>
                            <td className={`${LTD} ${FIT} text-right`}>
                              <button type="button" aria-label={`Remove ${o.code}`} onClick={(e) => { e.stopPropagation(); setPicked((t) => t.filter((x) => x.code !== o.code)); }}
                                className="keep-round grid size-6 cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink">✕</button>
                            </td>
                          </tr>
                          {isOpen && (
                            <tr>
                              <td colSpan={6} className="border-b border-line bg-sunken/40 px-3 py-2">
                                {!draft ? <span className={draftFailed ? "text-bad" : "text-muted"}>{draftFailed ? "Couldn't load the lines. Untick it and tick it again." : "Loading lines…"}</span> : !mine.length ? <span className="text-muted">Billed in a kit with another order.</span> : (
                                  <table className="w-full border-collapse">
                                    <tbody>
                                      {mine.map((l, i) => (
                                        <tr key={i} className="[&:not(:last-child)>td]:border-b [&>td]:border-line/70">
                                          <td className="w-full py-1.5 pr-2">{l.description}{l.kind === "kit" && <span className="ml-1.5 font-semibold text-[#1967d2]">Kit price</span>}</td>
                                          <td className="py-1.5 pl-2 text-right whitespace-nowrap tabular-nums">{l.qty} × {m(l.unit)}</td>
                                          <td className="py-1.5 pl-3 text-right font-semibold whitespace-nowrap tabular-nums">{m(lineAmount(l))}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                )}
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </FieldGroup>}

      {draft?.hints.map((h) => <Note key={h}>ⓘ {h}</Note>)}
      {!!draft?.unpriced.length && <ErrorBox>{draft.unpriced.join(", ")} has articles with no price, so it can&apos;t be invoiced yet.</ErrorBox>}

      {/* The amounts and totals come by themselves once an order is ticked (owner 2026-12-10). */}
      {/* One under another (owner 2026-12-10): Subtotal (locked), Shipping, Discount, Advance, then Total (locked; what is
          left to pay after the advance). Amounts take numbers only. */}
      {codes.length > 0 && <>
      <Field label={`Subtotal (${sign})`}><Input className={`${BIG} ${LOCKED}`} value={plain(subtotal)} disabled readOnly /></Field>
      <Field label={`Shipping (${sign})`} optional><Input className={BIG} inputMode="decimal" placeholder="0" value={shipping} onChange={(e) => setShipping(digits(e.target.value))} /></Field>
      <Field label={`Discount (${sign})`} optional><Input className={BIG} inputMode="decimal" placeholder="0" value={discount} onChange={(e) => setDiscount(digits(e.target.value))} /></Field>
      <Field label={`Advance (${sign})`} optional><Input className={BIG} inputMode="decimal" placeholder="0" value={advance} onChange={(e) => setAdvance(digits(e.target.value))} /></Field>
      <Field label={`Total (${sign})`}><Input className={`${BIG} ${LOCKED} font-bold ${balance < 0 ? "!text-[#c5221f]" : ""}`} value={plain(balance)} disabled readOnly /></Field>
      {/* Owner 2026-12-10: the old unpaid balance and what the customer owes in all, under this invoice's own total. */}
      {!!previous && <>
        <Field label={`Previous balance (${sign})`}><Input className={`${BIG} ${LOCKED}`} value={plain(previous)} disabled readOnly /></Field>
        <Field label={`Total amount due (${sign})`}><Input className={`${BIG} ${LOCKED} font-bold`} value={plain(balance + previous)} disabled readOnly /></Field>
      </>}
      {balance < 0 && <ErrorBox>The discount and advance are more than the subtotal and shipping.</ErrorBox>}
      </>}

      {error && <ErrorBox>{error}</ErrorBox>}
      {/* In the panel's top bar (owner 2026-12-10), beside ✕; under the form when there is no slot. */}
      {foot ? createPortal(buttons, foot) : <div className="flex justify-end gap-2">{buttons}</div>}
    </div>
  );
}
