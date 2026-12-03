"use client";

import { liveQuery } from "dexie";
import { useEffect, useState } from "react";
import type { OutboxItem } from "@/lib/domain/outbox";
import { offlineDb } from "./db";

/** Spec 019: this account's pending list, kept up to date by itself (badge, overlay, Sync menu). */
export function useOutbox(userHash: string | null | undefined): OutboxItem[] {
  const [state, setState] = useState<{ hash: string; items: OutboxItem[] } | null>(null);
  useEffect(() => {
    if (!userHash) return;
    const sub = liveQuery(() => offlineDb.outbox.where("userHash").equals(userHash).sortBy("seq"))
      .subscribe({ next: (items) => setState({ hash: userHash, items }), error: () => setState({ hash: userHash, items: [] }) });
    return () => sub.unsubscribe();
  }, [userHash]);
  return userHash && state?.hash === userHash ? state.items : [];
}

/** Codes of orders this device completed and that are not back from the server yet: hidden from lists (optimistic). */
export const hiddenCodes = (items: OutboxItem[], now = Date.now()) =>
  new Set(items.filter((x) => (x.kind === "complete_stage" || x.kind === "staff_action") && (x.state === "waiting" || x.state === "sending"
    // Just sent: hidden until the page's fresh list arrives (an order may come back to this stage later on).
    || (x.state === "done" && now - (x.sentAt ?? 0) < 2 * 60 * 1000))).map((x) => x.code));

/** Shortfall cards this device sent on and that are not back from the server yet: hidden from lists. */
export const sentOnCodes = (items: OutboxItem[], now = Date.now()) =>
  new Set(items.filter((x) => x.kind === "complete_shortfall" && (x.state === "waiting" || x.state === "sending"
    || (x.state === "done" && now - (x.sentAt ?? 0) < 2 * 60 * 1000))).map((x) => x.code));
