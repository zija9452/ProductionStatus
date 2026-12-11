"use client";

import { offlineDb, type OrderSummary } from "./db";
import { isOffline } from "./connectivity";
import { matchesSearch } from "@/lib/domain/search";

/**
 * Spec 019 (FR-004a): Admin's device keeps a short summary of every order, refreshed with only the changed ones, so
 * offline search finds any order. Details still need the saved copy or the internet.
 */
export async function refreshOrderSummaries(): Promise<void> {
  if (isOffline()) return;
  const meta = await offlineDb.meta.get("owner");
  if (!meta) return;
  const res = await fetch(`/api/sync/orders${meta.lastOrdersSync ? `?since=${encodeURIComponent(meta.lastOrdersSync)}` : ""}`, { cache: "no-store" }).catch(() => null);
  if (!res?.ok) return;
  const body = (await res.json()) as { now: string; rows: OrderSummary[]; codes: string[] };
  const live = new Set(body.codes);
  await offlineDb.transaction("rw", offlineDb.orders, offlineDb.meta, async () => {
    if (body.rows.length) await offlineDb.orders.bulkPut(body.rows);
    const gone = (await offlineDb.orders.toCollection().primaryKeys()).filter((c) => !live.has(c));
    if (gone.length) await offlineDb.orders.bulkDelete(gone);
    await offlineDb.meta.update("owner", { lastOrdersSync: body.now });
  });
}

/** Offline search over the saved summaries (code, customer, order name). */
export async function searchOrderSummaries(q: string, limit = 50): Promise<OrderSummary[]> {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  return offlineDb.orders.filter((o) => matchesSearch(t, [o.code], [o.customer, o.article])).limit(limit).toArray();
}
