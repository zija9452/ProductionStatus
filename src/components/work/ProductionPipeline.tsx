"use client";

import Link from "next/link";
import { RushTag } from "@/components/ui/RushTag";
import { useState } from "react";
import { STAGES, STAGE_NAME, type Stage } from "@/lib/domain/roles";

export type PipelineRow = {
  code: string; customerName: string; title: string; qty: number; at: string; rush: boolean;
  neededBy: string | null; since: string | null; testPrint: boolean;
  // For Packed's columns, same as its stage page (owner 2026-11-18).
  shipped: number; sfOpenQty: number; cfOpenQty: number; groups: string[]; categories: string[]; styles: string[]; fabrics: string[];
};

/** Packed's columns as on /app/production/packing (WorkList PACKED_COLUMNS). */
const PACKED_HEAD = ["Order #", "Customer", "Deadline", "Priority", "Order name", "Ready qty", "Shortfall qty", "Confirmation qty", "Balance qty", "Categories", "Products", "Style & Cut", "Fabrics"];

/** "2 days", "5 hours", "20 min" since the order came to its stage. */
function ago(iso: string | null): string {
  if (!iso) return "–";
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h > 1 ? "s" : ""}`;
  const d = Math.round(h / 24);
  return `${d} day${d > 1 ? "s" : ""}`;
}

/** A shipment on Shipment's tile (owner 2026-11-17). */
export type PipelineShipment = { code: string; customerName: string; date: string; courier: string; trackingNo: string; qty: number; orders: number };

const today = () => new Date().toISOString().slice(0, 10);
const late = (r: PipelineRow) => !!r.neededBy && r.neededBy < today();
const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/**
 * Admin's Production page (owner 2026-11-12, "upar ginti, neeche list"): every stage in one row with how many orders
 * are there and how many are Rush or late; a click lists that stage's orders below (oldest at the stage first), each
 * opening in its stage page.
 */
export function ProductionPipeline({ rows, shipments }: { rows: PipelineRow[]; shipments: PipelineShipment[] }) {
  const first = STAGES.find((s) => rows.some((r) => r.at === s)) ?? STAGES[0];
  // Shipment shows its shipments, not orders (a saved shipment is dispatched; owner 2026-11-17).
  const isShip = (s: Stage) => s === "shipment";
  const [sel, setSel] = useState<Stage>(first);
  const packed = sel === "packing";
  const td = "border-b border-line px-4 py-2.5 whitespace-nowrap";
  const wide = "max-w-[200px] truncate border-b border-line px-4 py-2.5";
  const list = rows.filter((r) => r.at === sel).sort((a, b) => (a.since ?? "").localeCompare(b.since ?? ""));
  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Stages" className="grid grid-cols-8 gap-px border border-line bg-line max-lg:grid-cols-4">
        {STAGES.map((s) => {
          const at = rows.filter((r) => r.at === s);
          const rush = at.filter((r) => r.rush).length;
          const lateN = at.filter(late).length;
          const on = s === sel;
          return (
            <button key={s} type="button" role="tab" aria-selected={on} onClick={() => setSel(s)}
              className={`flex min-w-0 cursor-pointer flex-col items-start gap-1 px-3.5 py-3 text-left max-sm:gap-0.5 max-sm:px-2 max-sm:py-2 ${
                on ? "bg-accent-soft shadow-[inset_0_-3px_0_var(--brand)]" : "bg-surface hover:bg-sunken"}`}>
              <span className="max-w-full truncate text-[11px] font-semibold uppercase tracking-[.08em] text-muted max-sm:text-[9.5px] max-sm:tracking-[.04em]">{STAGE_NAME[s]}</span>
              {isShip(s)
                ? <span className={`font-display text-[28px] leading-none max-sm:text-[22px] ${shipments.length ? "text-ink" : "text-muted/50"}`}>{shipments.length}</span>
                : <span className={`font-display text-[28px] leading-none max-sm:text-[22px] ${at.length ? "text-ink" : "text-muted/50"}`}>{at.length}</span>}
              <span className="flex min-h-4 flex-wrap gap-x-2 text-[11px] font-semibold max-sm:text-[10px]">
                {isShip(s) && <span className="text-muted">shipment{shipments.length === 1 ? "" : "s"}</span>}
                {rush > 0 && <span className="text-warn">{rush} Rush</span>}
                {lateN > 0 && <span className="text-bad">⚠ {lateN} late</span>}
              </span>
            </button>
          );
        })}
      </div>

      <section aria-label={STAGE_NAME[sel]} className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="m-0 text-[17px]">{STAGE_NAME[sel]} · {isShip(sel) ? `${shipments.length} shipment${shipments.length === 1 ? "" : "s"}` : `${list.length} order${list.length === 1 ? "" : "s"}`}</h3>
          <Link href={`/app/production/${sel}`} className="text-xs font-semibold text-accent hover:underline">Open {STAGE_NAME[sel]} →</Link>
        </div>
        {isShip(sel) ? (!shipments.length ? <p className="m-0 py-8 text-center text-sm text-muted">No shipments yet.</p> : (
          <div data-fill="" className="min-w-0 overflow-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr>{["Shipment ID", "Customer", "Date", "Courier", "Tracking #", "Orders", "Total qty"].map((h) => (
                  <th key={h} className={`sticky top-0 z-[1] border-b border-line bg-bg px-4 py-2.5 text-left text-xs font-bold whitespace-nowrap uppercase tracking-[.06em] ${h === "Total qty" ? "text-right" : ""}`}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {shipments.map((x) => (
                  <tr key={x.code} className="hover:[&>td]:bg-sunken">
                    <td className="border-b border-line px-4 py-2.5 whitespace-nowrap"><Link href="/app/production/shipment" className="font-mono font-semibold text-ok hover:underline">{x.code}</Link></td>
                    <td className="border-b border-line px-4 py-2.5 whitespace-nowrap">{x.customerName}</td>
                    <td className="border-b border-line px-4 py-2.5 whitespace-nowrap">{day(x.date)}</td>
                    <td className="border-b border-line px-4 py-2.5 whitespace-nowrap">{x.courier}</td>
                    <td className="border-b border-line px-4 py-2.5 font-mono whitespace-nowrap">{x.trackingNo}</td>
                    <td className="border-b border-line px-4 py-2.5 tabular-nums">{x.orders}</td>
                    <td className="border-b border-line px-4 py-2.5 text-right tabular-nums">{x.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )) : !list.length ? <p className="m-0 py-8 text-center text-sm text-muted">Nothing at {STAGE_NAME[sel]} right now.</p> : (
          <div data-fill="" className="min-w-0 overflow-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr>{(packed ? PACKED_HEAD : ["Order #", "Customer", "Order name", "Qty", "Deadline", "At this stage"]).map((h) => (
                  <th key={h} className={`sticky top-0 z-[1] border-b border-line bg-bg px-4 py-2.5 text-left text-xs font-bold whitespace-nowrap uppercase tracking-[.06em] ${h === "Qty" ? "text-right" : ""}`}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.code} className="hover:[&>td]:bg-sunken">
                    <td className="border-b border-line px-4 py-2.5 whitespace-nowrap">
                      <Link href={`/app/production/${sel}?open=${encodeURIComponent(r.code)}`} className="font-mono font-semibold text-ok hover:underline">{r.code}</Link>
                      <RushTag on={r.rush} />
                      {r.testPrint && <span className="ml-1.5 bg-brand px-1.5 py-px text-[10.5px] font-semibold text-brand-ink">🧪 Test print</span>}
                    </td>
                    {packed ? <>
                      <td className={td}>{r.customerName}</td>
                      <td className={`${td} ${late(r) ? "font-semibold text-bad" : ""}`}>{r.neededBy ? `${day(r.neededBy)}${late(r) ? " · late" : ""}` : "–"}</td>
                      <td className={td}>{r.rush ? "Rush" : "Normal"}</td>
                      <td className="max-w-[260px] truncate border-b border-line px-4 py-2.5">{r.title}</td>
                      <td className={`${td} tabular-nums`}>{Math.max(0, r.qty - r.shipped - r.sfOpenQty - r.cfOpenQty)}</td>
                      <td className={`${td} tabular-nums`}>{r.sfOpenQty ? <b className="text-bad">{r.sfOpenQty}</b> : 0}</td>
                      <td className={`${td} tabular-nums`}>{r.cfOpenQty ? <b className="text-warn">{r.cfOpenQty}</b> : 0}</td>
                      <td className={`${td} tabular-nums`}>{Math.max(0, r.qty - r.shipped)}</td>
                      <td className={wide}>{r.groups.join(", ") || "–"}</td>
                      <td className={wide}>{r.categories.join(", ") || "–"}</td>
                      <td className={wide}>{r.styles.join(", ") || "–"}</td>
                      <td className={wide}>{r.fabrics.join(", ") || "–"}</td>
                    </> : <>
                    <td className="border-b border-line px-4 py-2.5 whitespace-nowrap">{r.customerName}</td>
                    <td className="max-w-[260px] truncate border-b border-line px-4 py-2.5">{r.title}</td>
                    <td className="border-b border-line px-4 py-2.5 text-right tabular-nums">{r.qty}</td>
                    <td className={`border-b border-line px-4 py-2.5 whitespace-nowrap ${late(r) ? "font-semibold text-bad" : ""}`}>
                      {r.neededBy ? `${day(r.neededBy)}${late(r) ? " · late" : ""}` : "–"}
                    </td>
                    <td className="border-b border-line px-4 py-2.5 whitespace-nowrap text-muted">{ago(r.since)}</td>
                    </>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
