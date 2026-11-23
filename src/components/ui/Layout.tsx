import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Prototype `.phead`: mono eyebrow (role), uppercase title, optional muted note on the right. The app frame keeps
 * room on its right for the notification bell, which sits on this row.
 */
export const PageHead = ({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string }) => (
  <div className="flex min-h-11 flex-wrap items-end justify-between gap-2.5">
    <div>
      {eyebrow && <div className="font-mono text-xs uppercase tracking-[.1em] text-muted">{eyebrow}</div>}
      <h2>{title}</h2>
    </div>
    {sub && <span className="text-xs text-muted">{sub}</span>}
  </div>
);

/** Prototype `.emptybox`. */
export const EmptyState = ({ children }: { children: ReactNode }) => (
  <div className="rounded-lg border border-dashed border-line bg-surface p-8 text-center text-muted">{children}</div>
);

/** Prototype `.box`. */
export const Box = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`flex flex-col gap-2.5 rounded-lg border border-line bg-surface p-4 ${className}`}>{children}</div>
);

/** Prototype `.tiles` / `.tile`. */
// A tile with `href` opens the page that lists what it counts (owner 2026-11-21).
export const Tiles = ({ items }: { items: { label: string; value: number; note?: string; href?: string }[] }) => (
  <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
    {items.map((t) => {
      const body = (
        <>
          <span className="text-xs text-muted">{t.label}</span>
          <b className="font-display text-[38px] leading-none tabular-nums">{t.value}</b>
          {t.note && <span className="text-xs text-muted">{t.note}</span>}
        </>
      );
      const cls = "flex flex-col gap-1 rounded-lg border border-line bg-surface p-3.5";
      return t.href
        ? <Link key={t.label} href={t.href} className={`${cls} text-inherit no-underline transition-colors hover:border-ink`}>{body}</Link>
        : <div key={t.label} className={cls}>{body}</div>;
    })}
  </div>
);
