"use client";

import { useMemo, useState } from "react";
import { SelectOrCreate } from "@/components/admin/CatalogForms";
import { Input } from "@/components/ui/Field";
import { dayLabel } from "@/lib/domain/request";
import { approvalLabel, kgLabel, pickPlan, PLAN_SECTIONS, type PlanCustomer, type PlanOrder } from "@/lib/domain/shipment-plan";
import { matchesSearch } from "@/lib/domain/search";

type Props = { customers: PlanCustomer[]; picked: Set<string>; setPicked: (f: (s: Set<string>) => Set<string>) => void };

/**
 * Shipment plan picker (owner 2026-11-28, from their sketch): the four sections one under another. In each, the
 * customers with orders there (a search dropdown, one or more, each a chip; many customers, so no buttons), then their orders with "Add" (not ticked: Admin ticks
 * what goes). An order sits in one section only, so one picked above never shows again below.
 */
export function ShipmentPlanPicker({ customers, picked, setPicked }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {PLAN_SECTIONS.map((s, i) => <Section key={s.key} n={i + 1} section={s} customers={customers} picked={picked} setPicked={setPicked} />)}
    </div>
  );
}

function Section({ n, section, customers, picked, setPicked }: Props & { n: number; section: (typeof PLAN_SECTIONS)[number] }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [find, setFind] = useState("");
  const here = useMemo(() => customers.map((c) => ({ ...c, orders: c.orders.filter((o) => o.section === section.key) })).filter((c) => c.orders.length), [customers, section.key]);
  const count = here.reduce((a, c) => a + c.orders.length, 0);
  const remaining = section.key === "remaining";
  const f = find.trim().toLowerCase();
  // Remaining: a search finds orders across all customers, even before one is chosen.
  const shown = here.filter((c) => chosen.includes(c.customerId) || (remaining && f))
    .map((c) => ({ ...c, orders: c.orders.filter((o) => matchesSearch(f, [o.code], [o.name, c.name, o.style, o.fabric], ["OR"])) }))
    .filter((c) => c.orders.length);

  // Choosing customers shows their orders here, not ticked (owner 2026-11-28: Admin ticks them); taking one off unticks them.
  const choose = (list: PlanCustomer[], on: boolean) => {
    const ids = list.map((c) => c.customerId);
    setChosen((x) => (on ? [...x, ...ids.filter((id) => !x.includes(id))] : x.filter((id) => !ids.includes(id))));
    setPicked((s) => { const next = new Set(s); if (!on) for (const c of list) for (const o of c.orders) next.delete(o.id); return next; });
  };
  const left = here.filter((c) => !chosen.includes(c.customerId));
  const toggle = (id: string) => setPicked((s) => { const next = new Set(s); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const pickedHere = here.reduce((a, c) => a + c.orders.filter((o) => picked.has(o.id)).length, 0);

  return (
    <section className="rounded-md border border-line">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line bg-sunken/60 px-4 py-2.5">
        <h4 className="m-0 text-sm font-bold">{n} · {section.title}</h4>
        <span className="text-xs text-muted">{section.hint}</span>
        <span className="ml-auto text-xs font-semibold">{pickedHere ? `${pickedHere} of ${count} picked` : `${count} order${count === 1 ? "" : "s"}`}</span>
      </header>
      <div className="flex flex-col gap-3 p-4">
        {!here.length ? <p className="m-0 text-sm text-muted">No orders here right now.</p> : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-[240px] flex-1">
                <SelectOrCreate label="" value="" options={left.map((c) => ({ id: c.customerId, name: `${c.name} · ${c.orders.length} order${c.orders.length === 1 ? "" : "s"}` }))}
                  placeholder={left.length ? (chosen.length ? "Add another customer" : "Search or choose customers") : "All customers chosen"} inputClassName="h-10"
                  onChange={(id) => { const c = here.find((x) => x.customerId === id); if (c) choose([c], true); }} />
              </div>
              {left.length > 0 && <button type="button" onClick={() => choose(left, true)} className="cursor-pointer text-xs text-accent">Add all ({here.length})</button>}
              {remaining && <Input type="search" placeholder="Search order #, name…" className="h-10 w-[220px] max-sm:w-full" value={find} onChange={(e) => setFind(e.target.value)} />}
            </div>
            {chosen.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {here.filter((c) => chosen.includes(c.customerId)).map((c) => (
                  <span key={c.customerId} className="keep-round inline-flex items-center gap-1.5 rounded-full border border-brand bg-accent-soft py-1 pr-1.5 pl-3 text-sm font-medium">
                    {c.name}
                    <button type="button" aria-label={`Remove ${c.name}`} onClick={() => choose([c], false)}
                      className="keep-round grid size-5 cursor-pointer place-items-center rounded-full text-xs text-muted hover:bg-sunken hover:text-ink">✕</button>
                  </span>
                ))}
                <button type="button" onClick={() => choose(here.filter((c) => chosen.includes(c.customerId)), false)} className="cursor-pointer text-xs text-accent">Clear all</button>
              </div>
            )}
            {shown.length > 0 && <Orders customers={shown} picked={picked} toggle={toggle} />}
            {!shown.length && (chosen.length > 0 || f) && <p className="m-0 text-sm text-muted">No order matches “{find}”.</p>}
          </>
        )}
      </div>
    </section>
  );
}

const weightText = (o: PlanOrder) => (o.kg === null ? "No weight" : `${o.approx ? "≈ " : ""}${kgLabel(o.kg)}`);
const approvedText = (o: PlanOrder) => approvalLabel(o, dayLabel);

function Orders({ customers, picked, toggle }: { customers: PlanCustomer[]; picked: Set<string>; toggle: (id: string) => void }) {
  return (
    <div className="max-h-[340px] overflow-auto rounded-md border border-line">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-surface text-left text-xs text-muted">
          <tr className="border-b border-line">
            <th className="px-3 py-2 font-semibold">Add</th><th className="px-3 py-2 font-semibold">Order</th>
            <th className="px-3 py-2 font-semibold">Deadline</th><th className="px-3 py-2 font-semibold">Approved</th>
            <th className="px-3 py-2 font-semibold">Now at</th><th className="px-3 py-2 text-right font-semibold">Qty</th>
            <th className="px-3 py-2 text-right font-semibold">Weight</th>
          </tr>
        </thead>
        {customers.map((c) => (
          <tbody key={c.customerId}>
            <tr><td colSpan={7} className="border-b border-line bg-sunken/50 px-3 py-1.5 text-xs font-bold">{c.name}</td></tr>
            {c.orders.map((o) => (
              <tr key={o.id} className={`border-b border-line last:border-b-0 ${picked.has(o.id) ? "bg-accent-soft/50" : ""}`}>
                <td className="px-3 py-2"><input type="checkbox" aria-label={`Add ${o.code} to the shipment plan`} className="size-[18px] cursor-pointer accent-[var(--color-brand)]" checked={picked.has(o.id)} onChange={() => toggle(o.id)} /></td>
                <td className="px-3 py-2">
                  {/* Priority by the order (owner 2026-11-28): Rush now, Super Rush later. */}
                  {o.rush && <span className="keep-round mr-1.5 rounded-full bg-bad-soft px-2 py-0.5 text-[11px] font-bold text-bad">Rush</span>}
                  <span className="font-mono font-semibold">{o.code}</span> <span className="text-muted">{o.name}</span>
                  {o.onConfirmation && <span className="keep-round ml-2 rounded-full bg-warn/15 px-2 py-0.5 text-[11px] font-semibold text-warn">On confirmation</span>}
                </td>
                <td className="whitespace-nowrap px-3 py-2">{o.deadline ? dayLabel(o.deadline) : "—"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-xs">{approvedText(o)}</td>
                <td className="px-3 py-2 text-xs">{o.dept}</td>
                <td className="px-3 py-2 text-right tabular-nums">{o.qty}{o.balance ? <span className="text-xs text-muted"> of {o.total}</span> : null}</td>
                <td className={`whitespace-nowrap px-3 py-2 text-right tabular-nums ${o.kg === null ? "text-warn" : ""}`} title={o.approx ? "Partly shipped: average weight per piece × pieces left" : undefined}>{weightText(o)}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

/** What is picked: each customer's orders, pieces and weight, and the total (owner 2026-11-28: weight by customer). */
export function PlanSummary({ customers, picked }: { customers: PlanCustomer[]; picked: Set<string> }) {
  const r = pickPlan(customers, picked);
  if (!r.count) return <p className="m-0 rounded-md bg-sunken px-4 py-3 text-sm text-muted">Nothing picked yet: choose customers in the sections above.</p>;
  return (
    <div className="overflow-hidden rounded-md border border-line">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-sunken/60 text-left text-xs text-muted">
          <tr><th className="px-3 py-2 font-semibold">Customer</th><th className="px-3 py-2 text-right font-semibold">Orders</th><th className="px-3 py-2 text-right font-semibold">Qty</th><th className="px-3 py-2 text-right font-semibold">Weight</th></tr>
        </thead>
        <tbody>
          {r.customers.map((c) => (
            <tr key={c.customerId} className="border-t border-line">
              <td className="px-3 py-2">{c.name}</td><td className="px-3 py-2 text-right tabular-nums">{c.count}</td>
              <td className="px-3 py-2 text-right tabular-nums">{c.qty.toLocaleString("en-US")}</td>
              <td className="px-3 py-2 text-right tabular-nums">{kgLabel(c.kg)}{c.missing ? <span className="block text-[11px] text-warn">{c.missing} without weight</span> : null}</td>
            </tr>
          ))}
          <tr className="border-t-2 border-ink font-bold">
            <td className="px-3 py-2">Total</td><td className="px-3 py-2 text-right tabular-nums">{r.count}</td>
            <td className="px-3 py-2 text-right tabular-nums">{r.qty.toLocaleString("en-US")}</td>
            <td className="px-3 py-2 text-right tabular-nums">{kgLabel(r.kg)}{r.missing ? <span className="block text-[11px] font-normal text-warn">{r.missing} without weight</span> : null}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
