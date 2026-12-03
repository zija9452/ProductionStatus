"use client";

import { useSyncExternalStore } from "react";

/**
 * Spec 019 (owner 2026-12-02: "jb tk ye ho rha he, to syncing likha aye, loader chlta rhe"): background work that
 * saves this account's data for offline use (pages, order details, Admin's order list). While any runs, the Sync button
 * spins and says "Syncing…".
 */
let running = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** The longest any one piece of work may keep "Syncing…" on, whatever happens to it. */
const MAX_MS = 3 * 60 * 1000;

/**
 * Runs `work` counted as syncing; the count always comes back down (at the latest after `maxMs`, 3 minutes unless a
 * long job such as the first full save of every page says otherwise).
 */
export async function asSyncing<T>(work: () => Promise<T>, maxMs = MAX_MS): Promise<T> {
  running += 1; emit();
  let counted = true;
  const release = () => { if (counted) { counted = false; running -= 1; emit(); } };
  const cap = setTimeout(release, maxMs);
  try {
    return await work();
  } finally {
    clearTimeout(cap);
    release();
  }
}

/** Is "Syncing…" on now? */
export const isSyncing = () => running > 0;

export const useBackgroundSync = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, isSyncing, () => false);
