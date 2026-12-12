"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { moreMyRequests } from "@/app/(portal)/portal/[tab]/actions";
import { OldTag, Pill, SampleTag } from "@/components/ui/Pill";
import { MoreNote, useEndReached } from "@/components/ui/ScrollMore";
import { customerStages, customerStatus, stageIndex, type Holder, type RequestType } from "@/lib/domain/request";
import { groupStatus } from "@/lib/domain/sub-orders";
import type { RequestRow } from "@/lib/requests/queries";

const th = "border-b border-line px-2.5 py-2 text-left text-xs font-bold uppercase tracking-[.06em]";
const td = "border-b border-line p-2.5 align-middle";
/** A link that fills its table cell, so a click anywhere on the row opens the request. */
const cell = "block p-2.5 text-ink";

/** Prototype `.bar`: one segment per stage, done green, current accent. */
function Bar({ type, at, started, testPrint }: { type: RequestType; at: Holder; started: boolean; testPrint: string }) {
  const st = customerStages(type, testPrint);
  const sg = stageIndex(type, at, started, testPrint);
  return (
    <div className="flex min-w-[120px] gap-0.5">
      {st.map((s, i) => (
        <i key={s} title={s} className={`h-1.5 flex-1 rounded-sm ${i < sg || (i === sg && i === st.length - 1) ? "bg-ok" : i === sg ? "bg-accent" : "bg-line"}`} />
      ))}
    </div>
  );
}

/**
 * Prototype `reqTable`: the customer's own requests; a row opens the request page. `rows` is the first page from the
 * server; scrolling to the end loads the next 100 (owner 2026-10-27).
 */
export function RequestTable({ rows, total, orderTotal, type, sample, withBar = false, empty }: {
  /** `total`: rows (order parts) to load; `orderTotal`: what the list shows, an order's parts as one row. */
  rows: RequestRow[]; total: number; orderTotal: number; type?: RequestType; withBar?: boolean; empty?: ReactNode;
  /** Spec 020: the Sample request list (true), or mockups / orders without samples (false). */
  sample?: boolean;
}) {
  const [more, setMore] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(false);
  const all = [...rows, ...more.filter((m) => !rows.some((r) => r.id === m.id))];
  const next = async () => {
    if (loading) return;
    setLoading(true);
    const r = await moreMyRequests({ type, sample, offset: all.length }).catch(() => null);
    setLoading(false);
    if (r) setMore((m) => [...m, ...r.rows]);
  };
  const { endRef } = useEndReached<HTMLTableRowElement>(all.length < total ? next : undefined, all.length);

  // One row per order (its first part); the parts' count is only for loading.
  const shown = all.filter((r) => !r.groupCode || r.partNo === Math.min(...all.filter((x) => x.groupCode === r.groupCode).map((x) => x.partNo ?? 1)));

  if (rows.length === 0) {
    return empty ?? <EmptyState title="Nothing here yet" />;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead><tr><th className={th}>ID</th><th className={th}>Title</th><th className={th}>Categories</th>{withBar && <th className={th}>Progress</th>}<th className={th}>Status</th></tr></thead>
        <tbody>
          {/* An order's parts (014) are one row: the order's number, every part's article and one status line. */}
          {shown.map((r) => {
            const parts = r.groupCode ? all.filter((x) => x.groupCode === r.groupCode) : [];
            const one = r.sample && r.at === "cancelled" ? ["Declined", "bad"] as const : customerStatus(r.type, r.at, r.started, r.testPrint);
            const [label, tone] = parts.length > 1
              ? [groupStatus(parts.map((x) => ({ at: x.at, packedAt: null, started: x.started, testPrint: x.testPrint }))), parts.some((x) => x.at === "hold") ? "new" as const : "prog" as const]
              : one;
            const code = r.groupCode ?? r.code;
            // A sample opens under Sample request (spec 020), whatever step it is at.
            const href = `/portal/${r.sample ? "sample" : r.type}/${code}`;
            r = { ...r, code, categories: parts.length ? parts.flatMap((x) => x.categories) : r.categories };
            return (
              // The whole row opens the request: every cell is the same link (only the first is in the tab order).
              <tr key={r.id} className="cursor-pointer hover:[&>td]:bg-sunken">
                <td className={`${td} p-0 font-mono text-xs`}><Link href={href} className={cell}>{r.code}</Link></td>
                <td className={`${td} p-0`}><Link href={href} tabIndex={-1} className={cell}>{r.title}<OldTag on={r.oldDesign} /><SampleTag on={r.sample} /></Link></td>
                <td className={`${td} p-0`}><Link href={href} tabIndex={-1} className={cell}>{r.categories.join(", ")}</Link></td>
                {withBar && <td className={`${td} p-0`}><Link href={href} tabIndex={-1} aria-label={`${r.code} progress`} className={cell}><Bar type={r.type} at={r.at} started={r.started} testPrint={r.testPrint} /></Link></td>}
                <td className={`${td} p-0`}><Link href={href} tabIndex={-1} className={cell}><Pill tone={tone}>{label}</Pill></Link></td>
              </tr>
            );
          })}
          {all.length < total && (
            <tr ref={endRef}>
              <td colSpan={withBar ? 5 : 4} className="px-3 py-2.5 text-center text-xs text-muted"><MoreNote count={shown.length} total={Math.max(orderTotal, shown.length)} /></td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
