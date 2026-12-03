"use client";

import Dexie, { type EntityTable } from "dexie";
import type { OutboxItem } from "@/lib/domain/outbox";

/**
 * Spec 019: the device's own database (data-model.md "Device"). One per browser profile; it belongs to one signed-in
 * account at a time (`meta.userHash`), and is wiped when another account signs in.
 */
export type Meta = { key: "owner"; userHash: string; lastSyncAt?: number; lastWarmAt?: number; lastOrdersSync?: string;
  /** The server's change count at the last full save, and when that was (T066: nothing changed → nothing asked). */
  lastStamp?: string; lastFullAt?: number };
/** `ver`: what the list showed when it was saved; saved again only when that changes (owner 2026-12-02). */
export type Detail = { code: string; data: unknown; savedAt: number; ver?: string;
  /** Last time a list on this device showed it (owner 2026-12-03): the copies kept are the ones still in use. */
  seenAt?: number };
export type FormData = { key: string; data: unknown; savedAt: number };
export type OrderSummary = { code: string; customer: string; article: string; at: string; type: string; updatedAt: string };

/** Bump to wipe saved copies after a format change; the pending list is never dropped (it is migrated). */
export const DATA_VERSION = 1;

export const offlineDb = new Dexie("jns-offline") as Dexie & {
  meta: EntityTable<Meta, "key">;
  outbox: EntityTable<OutboxItem, "id">;
  details: EntityTable<Detail, "code">;
  forms: EntityTable<FormData, "key">;
  orders: EntityTable<OrderSummary, "code">;
};

offlineDb.version(DATA_VERSION).stores({
  meta: "key",
  outbox: "id, seq, group, code, state, userHash",
  details: "code, savedAt",
  forms: "key",
  orders: "code, updatedAt",
});
// 2 (2026-12-03): `seenAt` index, so the copies dropped first are the ones no list showed for longest; nothing wiped.
offlineDb.version(2).stores({ details: "code, savedAt, seenAt" }).upgrade((tx) =>
  tx.table("details").toCollection().modify((d: Detail) => { d.seenAt ??= d.savedAt; }));
