import type { ReactNode } from "react";

/**
 * The side panels' detail look (one place, owner 2026-11-17: the same everywhere): a list of label → value in 15px
 * with the labels in a 150px column, sections with a small mono heading, and tables with small uppercase headings.
 */
export const DetailList = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <dl className={`m-0 grid grid-cols-[150px_minmax(0,1fr)] gap-x-5 gap-y-4 text-[15px] ${className}`}>{children}</dl>
);

/** One label → value row of a DetailList. */
export const F = ({ k, children }: { k: string; children: ReactNode }) => <><dt className="text-muted">{k}</dt><dd className="m-0 min-w-0">{children}</dd></>;

/** A titled part of a side panel. */
export const Sec = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex min-w-0 flex-col gap-3">
    <h4 className="m-0 font-mono text-xs font-semibold uppercase tracking-[.08em] text-muted">{title}</h4>{children}
  </section>
);

/** A side panel table's heading and cell classes (as the order's Shortfalls table). */
export const TH = "border-b border-line px-4 py-2 text-left font-bold whitespace-nowrap uppercase";
export const TD = "border-b border-line px-4 py-2 align-top";
