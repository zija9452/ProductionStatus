"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Spinner } from "./Loaders";

/** Rows drawn at first and added each time a list is scrolled to its end (owner 2026-10-27: scroll, no pages). */
/** Rows drawn (and, for server lists, fetched) at a time: 50 (owner 2026-10-29). */
export const SCROLL_PAGE = 50;

/**
 * How many of `total` rows to draw: SCROLL_PAGE more each time the `end` marker scrolls into view (inside `root`,
 * or the page when there is none). `keep` rows (e.g. the open one) are always drawn.
 */
export function useScrollMore<T extends HTMLElement>(total: number, { root, keep = 0 }: { root?: RefObject<HTMLElement | null>; keep?: number } = {}) {
  const [limit, setLimit] = useState(SCROLL_PAGE);
  const count = Math.min(total, Math.max(limit, keep));
  const { endRef } = useEndReached<T>(count < total ? () => setLimit((l) => l + SCROLL_PAGE) : undefined, count, root);
  return { count, endRef };
}

/**
 * Calls `onEnd` when the `end` marker scrolls into view (inside `root`, or the page): the list draws or loads its
 * next rows. `step` changes after each batch so the marker is watched again (a short batch that still shows it loads
 * the next one too).
 */
export function useEndReached<T extends HTMLElement>(onEnd: (() => void) | undefined, step: number, root?: RefObject<HTMLElement | null>) {
  const endRef = useRef<T>(null);
  const cb = useRef(onEnd);
  useEffect(() => { cb.current = onEnd; });
  const on = !!onEnd;
  useEffect(() => {
    const el = endRef.current;
    if (!el || !on) return;
    const io = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) cb.current?.(); }, { root: root?.current ?? null, rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [on, step, root]);
  return { endRef };
}

/** "Showing 100 of 230 · scroll for more" under a list that has more rows to draw. */
/** Under a list with more to come: the yellow spinner while the next rows load (owner 2026-10-29). */
export const MoreNote = ({ count, total }: { count: number; total: number }) => (
  <span className="inline-flex items-center gap-2"><Spinner className="size-5" /> Loading more · {count} of {total}</span>
);
