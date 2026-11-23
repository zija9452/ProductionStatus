"use client";

import { getApps, initializeApp } from "firebase/app";
import { doc, getFirestore, onSnapshot, type Timestamp } from "firebase/firestore";
import type { SignalId } from "./signal";

// NEXT_PUBLIC_* values are inlined at build time, so each is read by its full name.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** Last signal time seen per id, kept across re-subscriptions so a re-render never counts as a new change. */
const seen = new Map<string, number>();

/**
 * Calls `onChange` only when the server writes a newer `ts` to `signals/<id>`. The first snapshot, repeats of the same
 * value (Firestore can deliver a document twice, e.g. cache then server) and re-subscriptions never fire it, so a
 * refresh caused by a signal can't loop. Returns the unsubscribe function; a no-op when Firebase is not configured.
 */
export function listenSignal(id: SignalId, onChange: () => void): () => void {
  if (!config.apiKey || !config.projectId) return () => {};
  const app = getApps()[0] ?? initializeApp(config);
  return onSnapshot(doc(getFirestore(app), "signals", id), (snap) => {
    const ts = (snap.get("ts") as Timestamp | undefined)?.toMillis() ?? 0;
    const prev = seen.get(id);
    if (prev === undefined || ts > prev) seen.set(id, ts);
    if (prev !== undefined && ts > prev) onChange();
  }, (e) => console.warn("signal listener:", e.message));
}
