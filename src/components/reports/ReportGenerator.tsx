"use client";

import { useRef, useState, type ReactNode } from "react";
import { customerBoxes, pendingCustomerList, shipmentPlanOrders, shippedCustomers } from "@/app/(staff)/app/reports/actions";
import { SelectOrCreate } from "@/components/admin/CatalogForms";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorBox, Input } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Loaders";
import { PdfViewer } from "@/components/ui/PdfViewer";
import { buttonClass } from "@/components/ui/button-class";
import { dayLabel } from "@/lib/domain/request";
import { checkRange, daysIn, PDF_MAX_DAYS, todayPk } from "@/lib/domain/report-range";
import type { ReportBoxOption } from "@/lib/reports/shipment-report";
import type { ShipmentPlanData } from "@/lib/reports/shipment-plan";
import { PlanSummary, ShipmentPlanPicker } from "./ShipmentPlanPicker";
import { matchesSearch } from "@/lib/domain/search";

type Format = "pdf" | "xlsx";
type Report = "shipment" | "pending" | "plan";

/** One numbered step: its number (✓ once done), title and hint, then its choices. Greyed until it can be used. */
function Step({ n, title, hint, done, off, children }: { n: number; title: string; hint?: ReactNode; done?: boolean; off?: boolean; children: ReactNode }) {
  return (
    <section className={`grid grid-cols-[36px_minmax(0,1fr)] gap-x-4 transition-opacity ${off ? "pointer-events-none opacity-40" : ""}`} inert={off}>
      <span aria-hidden className={`keep-round grid size-9 place-items-center rounded-full text-sm font-bold ${
        done ? "bg-ok text-white" : off ? "bg-sunken text-muted" : "bg-ink text-bg"}`}>{done ? "✓" : n}</span>
      <div className="flex min-w-0 flex-col gap-3 pt-1.5">
        <div>
          <h3 className="m-0 text-[15px] font-bold">{title}</h3>
          {hint && <p className="m-0 mt-0.5 text-xs text-muted">{hint}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

/** A big choice tile (icon, name, one line): the report and the output. */
function Choice({ on, icon, title, line, onClick, disabled }: { on: boolean; icon: string; title: string; line: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick}
      className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-md border-2 px-4 py-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
        on ? "border-brand bg-accent-soft" : "border-line bg-surface hover:border-muted"}`}>
      <span aria-hidden className="text-2xl leading-none">{icon}</span>
      <span className="min-w-0">
        <b className="block text-sm">{title}</b>
        <span className="block text-xs text-muted">{line}</span>
      </span>
    </button>
  );
}

/**
 * Generate report (owner 2026-11-21): one roomy pop-up, step by step: the report, the From–To dates,
 * the customer (only those sent a box in the range, a search dropdown), its boxes (all, some or one; "SH-00001 · Box # 4",
 * searchable); or Pending orders for all customers or the picked ones. Then Show PDF or Download Excel at the bottom,
 * by a summary of the choice.
 */
export function ReportGenerator() {
  const [open, setOpen] = useState(false);
  const [viewer, setViewer] = useState<{ url: string; title: string } | null>(null);
  const [report, setReport] = useState<Report>("shipment");
  const [from, setFrom] = useState(todayPk());
  const [to, setTo] = useState(todayPk());
  const [customers, setCustomers] = useState<{ id: string; name: string }[] | null>(null);
  const [customerId, setCustomerId] = useState("");
  const [boxes, setBoxes] = useState<ReportBoxOption[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [findBox, setFindBox] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<"customers" | "boxes" | "pending" | "plan" | null>(null);
  // Pending orders (owner 2026-11-21): all customers, or one or more picked.
  const [pendingList, setPendingList] = useState<{ id: string; name: string }[] | null>(null);
  const [pendingAll, setPendingAll] = useState(true);
  const [pendingPicked, setPendingPicked] = useState<string[]>([]);
  // Shipment plan (owner 2026-11-28): the pending orders by section, and the ones picked ("Add").
  const [plan, setPlan] = useState<ShipmentPlanData | null>(null);
  const [planPicked, setPlanPicked] = useState<Set<string>>(new Set());
  // Only the latest answer counts (dates changed while the last one was loading).
  const ask = useRef(0);

  const loadCustomers = async (f: string, t: string) => {
    setCustomers(null); setCustomerId(""); setBoxes(null); setPicked(new Set()); setError(null); setFindBox("");
    const range = checkRange(f, t);
    if (!range.ok) { setError(range.error); return; }
    const n = ++ask.current;
    setLoading("customers");
    try {
      const r = await shippedCustomers(f, t);
      if (n !== ask.current) return;
      if (r.ok) setCustomers(r.data); else setError(r.error);
    } catch { if (n === ask.current) setError("Could not load. Check the internet and try again."); }
    finally { if (n === ask.current) setLoading(null); }
  };
  const setRange = (f: string, t: string) => { setFrom(f); setTo(t); void loadCustomers(f, t); };
  const loadBoxes = async (id: string) => {
    setCustomerId(id); setBoxes(null); setPicked(new Set()); setError(null); setFindBox("");
    const n = ++ask.current;
    setLoading("boxes");
    try {
      const r = await customerBoxes(from, to, id);
      if (n !== ask.current) return;
      // Every box picked to start with (the usual report is all of them).
      if (r.ok) { setBoxes(r.data); setPicked(new Set(r.data.map((b) => b.id))); } else setError(r.error);
    } catch { if (n === ask.current) setError("Could not load. Check the internet and try again."); }
    finally { if (n === ask.current) setLoading(null); }
  };

  const loadPending = async () => {
    setError(null);
    setLoading("pending");
    try {
      const r = await pendingCustomerList();
      if (r.ok) setPendingList(r.data); else setError(r.error);
    } catch { setError("Could not load. Check the internet and try again."); }
    finally { setLoading(null); }
  };
  const loadPlan = async () => {
    setError(null);
    setLoading("plan");
    try {
      const r = await shipmentPlanOrders();
      if (r.ok) { setPlan(r.data); setPlanPicked(new Set()); } else setError(r.error);
    } catch { setError("Could not load. Check the internet and try again."); }
    finally { setLoading(null); }
  };
  const pickReport = (r: Report) => {
    setReport(r); setError(null);
    if (r === "pending" && !pendingList) void loadPending();
    if (r === "plan" && !plan) void loadPlan();
  };

  const start = () => { setOpen(true); if (!customers) void loadCustomers(from, to); };
  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const all = !!boxes?.length && picked.size === boxes.length;

  const rangeOk = checkRange(from, to).ok;
  const days = rangeOk ? daysIn(from, to) : 0;
  const pdfTooLong = days > PDF_MAX_DAYS;
  const customerName = customers?.find((c) => c.id === customerId)?.name ?? "";
  const shownBoxes = (boxes ?? []).filter((b) => {
    const f = findBox.trim().toLowerCase();
    return !f || matchesSearch(f, [b.code], [`box # ${b.boxNo}`], ["SH"]) || String(b.boxNo) === f;
  });
  const isShipment = report === "shipment";
  const isPlan = report === "plan";
  const planReady = isPlan && planPicked.size > 0 && !loading;
  const pendingReady = report === "pending" && !!pendingList?.length && (pendingAll || pendingPicked.length > 0) && !loading;
  const ready = isShipment ? !!customerId && picked.size > 0 && !loading : isPlan ? planReady : pendingReady;
  const pendingNames = pendingPicked.map((id) => pendingList?.find((c) => c.id === id)?.name ?? "");
  const rangeText = from === to ? dayLabel(from) : `${dayLabel(from)} – ${dayLabel(to)}`;

  const generate = (format: Format) => {
    if (!ready) return;
    let url: string, title: string;
    if (isShipment) {
      if (!boxes || (format === "pdf" && pdfTooLong)) return;
      // Boxes in their list order, so the report reads the same.
      const ids = boxes.filter((b) => picked.has(b.id)).map((b) => b.id);
      url = `/api/reports/shipments?${new URLSearchParams({ format, from, to, customer: customerId, boxes: ids.join(",") })}`;
      title = `Shipment report · ${customerName} · ${rangeText}`;
    } else if (isPlan) {
      // Order codes, not ids: a long plan still fits in the link.
      const codes = (plan?.customers ?? []).flatMap((c) => c.orders.filter((o) => planPicked.has(o.id)).map((o) => o.code));
      url = `/api/reports/shipment-plan?${new URLSearchParams({ format, orders: codes.join(",") })}`;
      title = `Shipment plan · ${codes.length} order${codes.length === 1 ? "" : "s"}`;
    } else {
      url = `/api/reports/pending?${new URLSearchParams({ format, customers: pendingAll ? "all" : pendingPicked.join(",") })}`;
      title = `Pending order list · ${pendingAll ? "All customers" : pendingNames.join(", ")}`;
    }
    if (format === "xlsx") {
      // A file download, not a page: the browser saves it and the pop-up stays.
      const a = document.createElement("a");
      a.href = url; a.download = "";
      a.click();
      return;
    }
    setViewer({ url, title });
    setOpen(false);
  };

  return (
    <>
      <button type="button" onClick={start} className={buttonClass("primary", false, "self-start")}>📄 Generate report</button>
      {viewer && <PdfViewer url={viewer.url} title={viewer.title} onClose={() => { setViewer(null); setOpen(true); }} />}
      {open && (
        <Dialog title="Generate report" onClose={() => setOpen(false)} wide="xl">

          <div className="flex flex-col gap-8 py-2">
            <Step n={1} title="Report" done>
              <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
                <Choice on={isShipment} icon="📦" title="Shipment report" line="Boxes sent to a customer, with their orders" onClick={() => pickReport("shipment")} />
                <Choice on={report === "pending"} icon="⏳" title="Pending orders" line="Every order from Admin to Packed, by customer" onClick={() => pickReport("pending")} />
                <Choice on={isPlan} icon="🚚" title="Shipment plan" line="Orders to send to Packing, with their weight" onClick={() => pickReport("plan")} />
              </div>
            </Step>

            {isPlan && (
              <>
                <Step n={2} title="Pick the orders" done={planPicked.size > 0}
                  hint={plan ? <>Choose customers in each section, then tick “Add” on the orders to send. <button type="button" onClick={() => void loadPlan()} className="cursor-pointer text-accent">Reload</button></> : undefined}>
                  {loading === "plan" ? <Loading text="Finding pending orders…" />
                    : plan && !plan.customers.length ? <Empty text="No pending orders right now." />
                    : plan && <ShipmentPlanPicker customers={plan.customers} picked={planPicked} setPicked={setPlanPicked} />}
                </Step>
                <Step n={3} title="Plan" off={!plan} done={planPicked.size > 0} hint="Weight from Ready Garment Weight; ≈ for partly shipped orders (average per piece × pieces left).">
                  {plan && <PlanSummary customers={plan.customers} picked={planPicked} />}
                </Step>
              </>
            )}

            {report === "pending" && (
              <Step n={2} title="Customers" done={pendingReady}
                hint={pendingList ? `${pendingList.length} customer${pendingList.length === 1 ? "" : "s"} with pending orders · the list is as it is right now` : undefined}>
                {loading === "pending" ? <Loading text="Finding customers…" />
                  : pendingList && !pendingList.length ? <Empty text="No pending orders right now." />
                  : pendingList && (
                    <div className="flex flex-col gap-3">
                      <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                        <Choice on={pendingAll} icon="👥" title="All customers" line={`All ${pendingList.length} customers`} onClick={() => setPendingAll(true)} />
                        <Choice on={!pendingAll} icon="👤" title="Choose customers" line="One or more" onClick={() => setPendingAll(false)} />
                      </div>
                      {!pendingAll && (
                        <>
                          {/* Pick one at a time from the search dropdown; each picked one shows as a chip to take off. */}
                          <SelectOrCreate label="" value="" options={pendingList.filter((c) => !pendingPicked.includes(c.id))}
                            placeholder={pendingPicked.length ? "Add another customer" : "Search or choose a customer"} inputClassName="h-11 text-[15px]"
                            onChange={(id) => setPendingPicked((p) => (p.includes(id) ? p : [...p, id]))} />
                          {pendingPicked.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                              {pendingPicked.map((id, i) => (
                                <span key={id} className="keep-round inline-flex items-center gap-1.5 rounded-full border border-brand bg-accent-soft py-1 pr-1.5 pl-3 text-sm font-medium">
                                  {pendingNames[i]}
                                  <button type="button" aria-label={`Remove ${pendingNames[i]}`} onClick={() => setPendingPicked((p) => p.filter((x) => x !== id))}
                                    className="keep-round grid size-5 cursor-pointer place-items-center rounded-full text-xs text-muted hover:bg-sunken hover:text-ink">✕</button>
                                </span>
                              ))}
                              <button type="button" onClick={() => setPendingPicked([])} className="cursor-pointer text-xs text-accent">Clear all</button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
              </Step>
            )}

            {isShipment && (
              <>
                <Step n={2} title="Date range" hint="The day the box was shipped." done={rangeOk}>
                  <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">From date
                      <Input type="date" className="h-11 text-[15px]" value={from} max={to} onChange={(e) => setRange(e.target.value, to)} />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">To date
                      <Input type="date" className="h-11 text-[15px]" value={to} min={from} max={todayPk()} onChange={(e) => setRange(from, e.target.value)} />
                    </label>
                  </div>
                  {/* A long range (owner 2026-11-21): no PDF, the Excel instead. */}
                  {pdfTooLong && <p className="m-0 text-sm text-warn">More than {PDF_MAX_DAYS} days: PDF is off for this range, download the Excel.</p>}
                </Step>

                <Step n={3} title="Customer" off={!rangeOk} done={!!customerId}
                  hint={customers ? `${customers.length} customer${customers.length === 1 ? "" : "s"} shipped ${rangeText.includes("–") ? "from " : "on "}${rangeText}` : undefined}>
                  {loading === "customers" ? <Loading text="Finding customers…" />
                    : customers && !customers.length ? <Empty text={`Nothing was shipped ${from === to ? "on" : "from"} ${rangeText}. Try another date range.`} />
                    : customers && (
                      // The same search dropdown as Styles (owner 2026-11-21): one field however many customers there are.
                      <div>
                        <SelectOrCreate label="" value={customerId} options={customers} placeholder="Search or choose the customer"
                          inputClassName="h-11 text-[15px]" onChange={(id) => { if (id !== customerId) void loadBoxes(id); }} />
                      </div>
                    )}
                </Step>

                <Step n={4} title="Boxes" off={!customerId} done={picked.size > 0}
                  hint={boxes ? `${picked.size} of ${boxes.length} picked · pick all, some or just one` : "Choose a customer first."}>
                  {loading === "boxes" ? <Loading text="Finding boxes…" /> : boxes && (
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                          <input type="checkbox" className="size-[18px] accent-[var(--color-brand)]" checked={all}
                            onChange={() => setPicked(all ? new Set() : new Set(boxes.map((b) => b.id)))} />
                          All boxes ({boxes.length})
                        </label>
                        {boxes.length > 6 && <Input type="search" placeholder="Search SH # or box #" className="ml-auto h-10 w-[220px] max-sm:w-full" value={findBox} onChange={(e) => setFindBox(e.target.value)} />}
                      </div>
                      <div className="max-h-[260px] overflow-y-auto rounded-md border border-line">
                        {shownBoxes.map((b) => (
                          <label key={b.id} className={`flex cursor-pointer items-center gap-3 border-b border-line px-3.5 py-3 text-sm last:border-b-0 ${picked.has(b.id) ? "bg-accent-soft/60" : "hover:bg-sunken"}`}>
                            <input type="checkbox" className="size-[18px] accent-[var(--color-brand)]" checked={picked.has(b.id)} onChange={() => toggle(b.id)} />
                            <span className="font-mono font-semibold">{b.code}</span>
                            <span>· Box # {b.boxNo}</span>
                            <span className="ml-auto text-xs text-muted">{dayLabel(b.date)} · {b.courier}</span>
                          </label>
                        ))}
                        {!shownBoxes.length && <p className="m-0 p-3.5 text-sm text-muted">No box matches “{findBox}”.</p>}
                      </div>
                    </div>
                  )}
                </Step>

              </>
            )}
          </div>

          {error && <ErrorBox>{error}</ErrorBox>}
          {/* Stays in sight at the bottom: what will be made, and the button. */}
          <div className="sticky bottom-0 -mx-7 flex flex-wrap items-center gap-3 border-t border-line bg-surface px-7 py-4 max-sm:-mx-4 max-sm:px-4">
            <p className="m-0 min-w-0 flex-1 text-sm text-muted">
              {isShipment && customerId && boxes
                ? <><b className="text-ink">{customerName}</b> · {picked.size} box{picked.size === 1 ? "" : "es"} · {rangeText}</>
                : planReady && plan
                  ? <><b className="text-ink">Shipment plan</b> · {planPicked.size} order{planPicked.size === 1 ? "" : "s"}</>
                : pendingReady
                  ? <><b className="text-ink">Pending orders</b> · {pendingAll ? `All ${pendingList?.length} customers` : `${pendingPicked.length} customer${pendingPicked.length === 1 ? "" : "s"}`}</>
                  : "Finish the steps to make the report."}
            </p>
            {/* Both outputs as buttons (owner 2026-11-21); ✕ on top closes, so no Cancel. */}
            <button type="button" onClick={() => generate("xlsx")} disabled={!ready} className={buttonClass()}>⬇ Download Excel</button>
            <button type="button" onClick={() => generate("pdf")} disabled={!ready || (isShipment && pdfTooLong)} className={buttonClass("primary")}
              title={isShipment && pdfTooLong ? `PDF up to ${PDF_MAX_DAYS} days: download the Excel` : undefined}>📄 Show PDF</button>
          </div>
        </Dialog>
      )}
    </>
  );
}

const Loading = ({ text }: { text: string }) => <span className="flex items-center gap-2.5 py-2 text-sm text-muted"><Spinner className="size-5" /> {text}</span>;
const Empty = ({ text }: { text: string }) => <p className="m-0 rounded-md bg-sunken px-4 py-3 text-sm text-muted">{text}</p>;
