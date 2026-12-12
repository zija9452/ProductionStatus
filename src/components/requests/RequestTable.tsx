"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { moreMyRequests } from "@/app/(portal)/portal/[tab]/actions";
import { OldTag, Pill } from "@/components/ui/Pill";
import { MoreNote, useEndReached } from "@/components/ui/ScrollMore";
import { TopSearch } from "@/components/ui/ListControls";
import { PendingLink } from "@/components/ui/PendingLink";
import { buttonClass } from "@/components/ui/button-class";
import { customerStages, customerStatus, dayLabel, stageIndex, type Holder, type RequestType } from "@/lib/domain/request";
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

/** The card's progress (phones and tablets): the bar, then "Step 3 of 6 · Printing" in words. */
function Steps({ type, at, started, testPrint }: { type: RequestType; at: Holder; started: boolean; testPrint: string }) {
  const st = customerStages(type, testPrint);
  const i = Math.min(Math.max(stageIndex(type, at, started, testPrint), 0), st.length - 1);
  return (
    <span className="flex flex-col gap-1.5">
      <Bar type={type} at={at} started={started} testPrint={testPrint} />
      <span className="text-xs text-muted">Step {i + 1} of {st.length} · <b className="font-semibold text-ink">{st[i]}</b></span>
    </span>
  );
}

/**
 * Prototype `reqTable`: the customer's own requests; a row opens the request page. `rows` is the first page from the
 * server; scrolling to the end loads the next 100 (owner 2026-10-27).
 */
export function RequestTable({ rows, total, orderTotal, type, sample, withBar = false, empty, action, heading }: {
  /** Phones (owner 2026-12-12, option A): the list's name and count above its cards, like "My orders (12)". */
  heading?: string;
  /** "+ New … request" (owner 2026-12-12): beside the search, in the same row that never scrolls away. */
  action?: { href: string; label: string };
  /** `total`: rows (order parts) to load; `orderTotal`: what the list shows, an order's parts as one row. */
  rows: RequestRow[]; total: number; orderTotal: number; type?: RequestType; withBar?: boolean; empty?: ReactNode;
  /** Spec 020: the Sample request list (true), or mockups / orders without samples (false). */
  sample?: boolean;
}) {
  // Search (owner 2026-12-12): on the server, 50 at a time like the list; "" is the list as loaded.
  const [q, setQ] = useState("");
  // The rows loaded after the first page, for search `key` ("" = no search): a search starts its own list.
  const [got, setGot] = useState<{ key: string; rows: RequestRow[]; total: number; orderTotal: number; done: boolean }>({ key: "", rows: [], total, orderTotal, done: true });
  const [loading, setLoading] = useState(false);
  const ask = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const key = q.trim();
  const searching = key !== "" && (got.key !== key || !got.done);
  const firstIds = new Set(rows.map((r) => r.id));
  const all = key ? (got.key === key ? got.rows : []) : [...rows, ...(got.key === "" ? got.rows.filter((m) => !firstIds.has(m.id)) : [])];
  const listTotal = key ? (got.key === key ? got.total : 0) : total;
  const listOrders = key ? (got.key === key ? got.orderTotal : 0) : orderTotal;

  const search = (v: string) => {
    setQ(v);
    clearTimeout(timer.current);
    const k = v.trim();
    const id = ++ask.current;
    if (!k) { setGot({ key: "", rows: [], total, orderTotal, done: true }); return; }
    setGot({ key: k, rows: [], total: 0, orderTotal: 0, done: false });
    timer.current = setTimeout(async () => {
      const r = await moreMyRequests({ type, sample, q: k, offset: 0 }).catch(() => null);
      if (id === ask.current) setGot({ key: k, rows: r?.rows ?? [], total: r?.total ?? 0, orderTotal: r?.orderTotal ?? 0, done: true });
    }, 300);
  };
  const next = async () => {
    if (loading || searching) return;
    setLoading(true);
    const id = ask.current;
    const r = await moreMyRequests({ type, sample, q: key || undefined, offset: all.length }).catch(() => null);
    setLoading(false);
    if (r && id === ask.current) setGot((g) => ({ ...g, rows: [...g.rows, ...r.rows.filter((x) => !g.rows.some((y) => y.id === x.id))] }));
  };
  const { endRef } = useEndReached<HTMLDivElement>(all.length < listTotal ? next : undefined, all.length);

  // An order's parts (014) are one row: grouped once (owner 2026-12-12: a long list must not compare every row with
  // every other), shown at its lowest part.
  // A sample's design (SR-n) and its order parts (SR-n-k, group SR-n) are one card too (owner 2026-12-12: SR-00001
  // showed twice): everything under one number, first seen first.
  const byKey = new Map<string, RequestRow[]>();
  for (const x of all) { const k = x.groupCode ?? x.code; byKey.set(k, [...(byKey.get(k) ?? []), x]); }

  if (rows.length === 0) {
    return empty ?? <EmptyState title="Nothing here yet" />;
  }
  // An order's parts (014) are one row: the order's number, every part's article and one status line.
  const items = [...byKey].map(([code, group]) => {
    const parts = group.filter((x) => x.groupCode).sort((a, b) => (a.partNo ?? 1) - (b.partNo ?? 1));
    // The request itself (a mockup, or a sample's design) heads the card; an order with no head shows its first part.
    const head = group.find((x) => !x.groupCode) ?? parts[0];
    // Where it is now: its order parts once there are any (a sample in production), otherwise the request.
    const now = parts[0] ?? head;
    const [label, tone] = head.sample && head.at === "cancelled" && !parts.length ? ["Declined", "bad"] as const
      : parts.length > 1
      ? [groupStatus(parts.map((x) => ({ at: x.at, packedAt: null, started: x.started, testPrint: x.testPrint }))), parts.some((x) => x.at === "hold") ? "new" as const : "prog" as const]
      : customerStatus(now.type, now.at, now.started, now.testPrint);
    // A sample opens under Sample request (spec 020), whatever step it is at.
    const href = `/portal/${head.sample ? "sample" : head.type}/${code}`;
    const updated = group.reduce((m, x) => (new Date(x.updatedAt) > new Date(m) ? x.updatedAt : m), head.updatedAt);
    const categories = [...new Set(group.flatMap((x) => x.categories))];
    return { r: { ...head, code, categories }, now, label, tone, href, updated };
  });
  return (
    <>
    {/* Never scrolls away (owner 2026-12-12: "will they scroll back up to search?"): in the fixed top bar on computers
        and tablets (TopSearch); on phones held just under the phone's top bar (56px). Only 8px out to the sides (main's smallest padding): more made
        the page wider than the screen, so it panned and the top bar seemed to move (owner 2026-12-12). */}
    <div className="phone:sticky phone:top-14 phone:z-20 phone:-mx-2 phone:flex phone:items-center phone:gap-2 phone:bg-surface phone:px-2 phone:py-2 min-[821px]:hidden">
      <div className="min-w-0 flex-1"><TopSearch value={q} onChange={search} placeholder="Search order # or name" /></div>
      {action && <PendingLink href={action.href} className={buttonClass("primary", false, "shrink-0 whitespace-nowrap")}>+ New</PendingLink>}
    </div>
    {/* Computers and tablets: the search is up in the top bar, the button on the right above the list. */}
    {action && (
      <div className="hidden items-center justify-end min-[821px]:flex">
        <PendingLink href={action.href} className={buttonClass("primary")}>{action.label}</PendingLink>
      </div>
    )}
    {heading && !searching && (all.length > 0 || !key) && (
      <h2 className="m-0 flex items-baseline gap-1.5 text-[13px] font-bold tracking-[.06em] text-muted uppercase min-[821px]:hidden">
        {key ? "Results" : heading}{/* All loaded: the cards themselves (a sample's design and order are one card); else the server's count. */}
        <span className="font-mono text-ink">· {all.length >= listTotal ? items.length : key ? listOrders : orderTotal}</span>
      </h2>
    )}
    {searching && <p className="m-0 text-sm text-muted">Searching…</p>}
    {key && !searching && !all.length && <EmptyState title="No match" text={`Nothing matches “${key}”. Try an order number like OR-00012, or part of its name.`} />}
    {/* Phones and tablets (owner 2026-12-12: the table was not friendly there): one card per request, the whole card
        opens it. Computers keep the table. */}
    <ul className="m-0 hidden list-none flex-col gap-2.5 p-0 max-[1099px]:flex">
      {items.map(({ r, now, label, tone, href, updated }) => (
        <li key={r.id}>
          {/* Like a store's "My orders" (owner 2026-12-12: professional, real world): number and date on top, the status
              on the right, the name, its categories, how far along in words, and an arrow. */}
          <Link href={href} className="group flex flex-col border border-line bg-surface p-4 text-ink shadow-[0_1px_2px_rgba(0,0,0,.05)] transition-colors hover:border-muted active:bg-sunken">
            <span className="flex min-w-0 flex-1 flex-col gap-2.5">
              <span className="flex items-start justify-between gap-3">
                <span className="flex min-w-0 flex-col">
                  {/* The arrow on the left, before the number (owner 2026-12-12). */}
                  <span className="flex items-center gap-1 font-mono text-[13px] font-bold tracking-[.02em]"><svg aria-hidden className="flex-none text-muted transition-transform group-hover:translate-x-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>{r.code}</span>
                  <span className="text-xs text-muted">{r.submittedAt ? `Placed ${dayLabel(r.submittedAt)}` : `Updated ${dayLabel(updated)}`}</span>
                </span>
                <Pill tone={tone}>{label}</Pill>
              </span>
              <span className="line-clamp-2 text-[15px] leading-snug font-semibold break-words">{r.sample ? "Sample request" : r.title}<OldTag on={r.oldDesign} /></span>
              {r.categories.length > 0 && (
                <span className="flex flex-wrap gap-1.5">
                  {r.categories.map((c) => <span key={c} className="border border-line bg-sunken px-2 py-0.5 text-[11.5px] font-medium text-muted">{c}</span>)}
                </span>
              )}
              {/* Progress only on the Status page (owner 2026-12-12); Sample, Orders and Mockups show the same card without it. */}
              {withBar && <Steps type={now.type} at={now.at} started={now.started} testPrint={now.testPrint} />}
              {/* Only when it differs from the day it was placed (owner 2026-12-12: the same date twice). */}
              {(!r.submittedAt || dayLabel(updated) !== dayLabel(r.submittedAt)) && <span className="text-xs text-muted">Last update {dayLabel(updated)}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
    <div className={`overflow-x-auto max-[1099px]:hidden ${all.length ? "" : "hidden"}`}>
      <table className="w-full border-collapse text-sm">
        <thead><tr><th className={th}>ID</th><th className={th}>Title</th><th className={th}>Categories</th>{withBar && <th className={th}>Progress</th>}<th className={th}>Status</th></tr></thead>
        <tbody>
          {items.map(({ r, now, label, tone, href }) => {
            return (
              // The whole row opens the request: every cell is the same link (only the first is in the tab order).
              <tr key={r.id} className="cursor-pointer hover:[&>td]:bg-sunken">
                <td className={`${td} p-0 font-mono text-xs`}><Link href={href} className={cell}>{r.code}</Link></td>
                <td className={`${td} p-0`}><Link href={href} tabIndex={-1} className={cell}>{r.sample ? "Sample request" : r.title}<OldTag on={r.oldDesign} /></Link></td>
                <td className={`${td} p-0`}><Link href={href} tabIndex={-1} className={cell}>{r.categories.join(", ")}</Link></td>
                {withBar && <td className={`${td} p-0`}><Link href={href} tabIndex={-1} aria-label={`${r.code} progress`} className={cell}><Bar type={now.type} at={now.at} started={now.started} testPrint={now.testPrint} /></Link></td>}
                <td className={`${td} p-0`}><Link href={href} tabIndex={-1} className={cell}><Pill tone={tone}>{label}</Pill></Link></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    {all.length < listTotal && (
      <div ref={endRef} className="px-3 py-2.5 text-center text-xs text-muted"><MoreNote count={items.length} total={Math.max(listOrders, items.length)} /></div>
    )}
    </>
  );
}
