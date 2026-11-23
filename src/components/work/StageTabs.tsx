"use client";

import { useState, type ReactNode } from "react";
import { FilterChips } from "@/components/ui/ListControls";

type Tab = "all" | "shortfall" | "test";

/** A list's heading with its count (the Orders / Shortfalls headings of an All list). */
export const ListHead = ({ label, n }: { label: string; n: number }) => (
  <h3 className="m-0 flex items-center gap-2 border-b-2 border-ink pb-1.5 font-display text-base uppercase tracking-[.04em]">
    {label}<span className="keep-round rounded-full bg-sunken px-2 py-0.5 font-mono text-xs text-muted">{n}</span>
  </h3>
);

/**
 * The space above the Shortfalls under a list (owner 2026-11-18): one row's height when the list has rows; an empty
 * list's own empty row is two rows tall (DataTable `fit`), so only a small gap is added then.
 */
export const shortfallGap = (rows: number) => (rows > 0 ? "h-11" : "h-2");

/**
 * A list with its shortfalls under it (owner 2026-11-13): one box down to the bottom of the screen with one scroll bar
 * for both, as wide as the widest table, so headings, lines and tables end at the same place when scrolled sideways
 * and nothing runs out of the page. Used by the stage queues and the Filing Incharge's Inbox.
 */
export function FitStack({ children }: { children: ReactNode }) {
  return (
    // Its height comes from CSS (globals.css `data-fill`, owner 2026-11-18), right from the first paint: nothing is
    // measured, so the side scroll bar sits at the bottom of the screen and never jumps.
    <div data-fill="" className="min-w-0 overflow-auto pb-2">
      <div className="flex w-max min-w-full flex-col">{children}</div>
    </div>
  );
}

/**
 * Printing, Transfer and Cutting queue (owner 2026-11-11): tabs on top with how many are pending. All = every order at
 * the stage (new orders, add-ons, test print samples) and its shortfalls; Shortfall and Test print only theirs.
 */
export function StageTabs({ orders, tests, shortfalls, counts, ordersFit, shortfallsFit, counted = true }: {
  /** Counts on the chips (owner 2026-11-18): only a stage's own queue, not Completed or Admin's Production pages. */
  counted?: boolean;
  /** Null where test prints never come (owner 2026-11-12: Receiving has only All and Shortfall). */
  orders: ReactNode; tests: ReactNode | null; shortfalls: ReactNode;
  counts: { orders: number; tests: number; shortfalls: number };
  /**
   * The All tab with shortfalls (owner 2026-11-13): the same lists as tall as their rows, so the shortfalls sit right
   * under the orders instead of below a screen-tall table.
   */
  ordersFit?: ReactNode; shortfallsFit?: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>("all");
  return (
    <div className="flex flex-col gap-4">
      <FilterChips value={tab} onChange={setTab} options={[
        { key: "all", label: "All" },
        { key: "shortfall", label: "Shortfall", count: counted ? counts.shortfalls : undefined, alert: true },
        ...(tests !== null ? [{ key: "test" as const, label: "Test print", count: counted ? counts.tests : undefined }] : []),
      ]} />
      {tab === "all" && (counts.shortfalls > 0 ? (
        // One side scroll bar for both lists, at the end (owner 2026-11-13: two looked bad).
        <FitStack>
          <section className="flex flex-col gap-2"><ListHead label="Orders" n={counts.orders} />{ordersFit ?? orders}</section>
          <div aria-hidden className={shortfallGap(counts.orders)} />
          <section className="flex flex-col gap-2"><ListHead label="Shortfalls" n={counts.shortfalls} />{shortfallsFit ?? shortfalls}</section>
        </FitStack>
      ) : orders)}
      {tab === "shortfall" && shortfalls}
      {tab === "test" && tests}
    </div>
  );
}
