import Link from "next/link";
import { buttonClass } from "./button-class";

/**
 * Friendly "not found" page (owner 2026-11-11: the bare Next.js 404 had no way back), e.g. a request that was deleted
 * or a wrong link. Same look as the error page, with one button back to a list.
 */
export function NotFoundScreen({ back, backLabel }: { back: string; backLabel: string }) {
  return (
    <div className="grid min-h-[60vh] place-items-center p-4">
      <div className="flex w-[min(420px,100%)] flex-col items-center gap-3 rounded-lg border border-line bg-surface p-6 text-center shadow-sm">
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-accent-soft text-2xl">🔍</span>
        <h1 className="m-0 font-display text-xl font-bold uppercase tracking-[.02em]">Page not found</h1>
        <p className="m-0 text-sm text-muted">This page is not here. It may have been removed, or the link is not right.</p>
        <Link href={back} className={buttonClass("primary")}>{backLabel}</Link>
      </div>
    </div>
  );
}
