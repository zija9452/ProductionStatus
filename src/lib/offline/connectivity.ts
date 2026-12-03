"use client";

import { useSyncExternalStore } from "react";
import { backoffMs } from "@/lib/domain/outbox";

/**
 * Spec 019 (research R7): is the server reachable? `navigator.onLine` alone is not trusted (it says "online" on Wi-Fi
 * with no internet), so a failed request also marks the device offline, and a light probe of /api/sync/state, with a
 * growing wait, marks it online again.
 */
type Listener = () => void;
const listeners = new Set<Listener>();
let offline = typeof navigator !== "undefined" ? !navigator.onLine : false;
let probing: ReturnType<typeof setTimeout> | null = null;
let tries = 0;

function set(next: boolean) {
  if (next === offline) return;
  offline = next;
  listeners.forEach((l) => l());
  if (offline) schedule();
}

function schedule() {
  if (probing) return;
  tries += 1;
  probing = setTimeout(async () => {
    probing = null;
    if (await probe()) { tries = 0; set(false); } else schedule();
    // At most ~10 s apart (SC-003: actions reach the server within 30 s of the internet coming back).
  }, backoffMs(Math.min(tries, 2)));
}

/** True when the server answered (any answer, even "signed out", means the network works). */
export async function probe(): Promise<boolean> {
  try {
    await fetch("/api/sync/state", { method: "HEAD", cache: "no-store" });
    return true;
  } catch {
    return false;
  }
}

/** Check now (the browser says it is online again, the app came back to the front…). */
export async function checkNow() {
  if (!offline) return;
  if (await probe()) markOnline();
}

/**
 * Is this a failure to reach the server (no internet), not an answer from it? Only these may switch the app to offline
 * (a server error must never make a working connection look offline).
 */
export const isNetworkError = (e: unknown) =>
  e instanceof TypeError || (e instanceof Error && /failed to fetch|networkerror|network request failed|load failed/i.test(e.message));

/** Call when a request failed for a network reason. */
export const markOffline = () => set(true);
/** Call when a request reached the server. */
export const markOnline = () => { tries = 0; set(false); };
export const isOffline = () => offline;

export function onConnectivity(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

if (typeof window !== "undefined") {
  window.addEventListener("offline", () => set(true));
  // The browser says online: check with the server before believing it.
  window.addEventListener("online", () => { void probe().then((ok) => (ok ? markOnline() : schedule())); });
}

/** React: `true` while the server cannot be reached. */
export const useOffline = () => useSyncExternalStore(onConnectivity, isOffline, () => false);
