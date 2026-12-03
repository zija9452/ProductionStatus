"use client";

import { offlineDb } from "./db";
import { isNetworkError, isOffline, markOffline } from "./connectivity";
import { currentWho, waitForWho } from "./runner";
import { asSyncing } from "./activity";
import { readList, type ItemKind } from "./read";

/**
 * Spec 019 (T027): an order's detail panel opens offline from the copy saved on this device. Saved every time a
 * detail comes from the server, and in the background for the orders on the account's work page.
 */
/** Every page's first 50 + the work page + shortfalls + confirmations (owner 2026-12-02). */
const KEEP = 2000;
/**
 * Saved again only when the order changed (owner 2026-12-02: "why every 10 minutes?"): the list row's version
 * (`versions.ts`: stage, Rev, last step, last change) differs from the saved one. Was a day; a week since 2026-12-03
 * ("Vercel / Neon kam se kam"): the version now also sees the order's own last change, so the age is only a safety
 * net for a change it cannot see. Online, an opened order always comes fresh from the server anyway.
 */
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
/** Copies asked for in one call (T067), and how long one call may take before the rest waits for next time. */
const PACKET = 50;
const PACKET_WAIT_MS = 60_000;

export async function saveDetail(code: string, data: unknown, ver?: string) {
  if (!currentWho()) return;
  const now = Date.now();
  await offlineDb.details.put({ code, data, savedAt: now, ver, seenAt: now });
  const n = await offlineDb.details.count();
  // Over the limit: the ones no list showed for longest go first (owner 2026-12-03). Not by save time: an unchanged
  // work-page order is not saved again, and must not be dropped for that.
  if (n > KEEP) await offlineDb.details.orderBy("seenAt").limit(n - KEEP).delete();
}

export const savedDetail = async <T,>(code: string): Promise<{ data: T; savedAt: number } | null> => {
  const d = await offlineDb.details.get(code);
  return d ? { data: d.data as T, savedAt: d.savedAt } : null;
};

/**
 * Loads a detail: from the server when it can (and saves it), else the saved copy. `null` = not found on the server.
 * Throws when neither works (no internet and never saved here).
 */
export async function loadDetail<T>(code: string, fromServer: (code: string) => Promise<T | null>): Promise<{ data: T | null; savedAt?: number }> {
  if (!isOffline()) {
    try {
      const d = await fromServer(code);
      if (d) void saveDetail(code, d).catch(() => undefined);
      return { data: d };
    } catch (e) {
      // Only a real network failure falls back to the saved copy; a server error is shown as an error, as before.
      if (!currentWho() || !isNetworkError(e)) throw e;
      markOffline();
    }
  }
  const saved = await savedDetail<T>(code);
  if (!saved) throw new Error("not saved");
  return saved;
}

/**
 * One copy to keep: `key` = where it is kept, `ver` = what its list row showed, read with `what` + `code` (+ `page`,
 * the list it came from, so an Incharge + Designer gets that page's view).
 */
export type WarmItem = { key: string; ver: string; what: ItemKind; code: string; page?: string };

/** Saves new or changed ones only; "Syncing…" shows only while there is something to save. */
export async function warmDetails(list: WarmItem[], alive: () => boolean) {
  if (!(await waitForWho())) return;
  const now = Date.now();
  const items = list.slice(0, 400);
  const have = await offlineDb.details.bulkGet(items.map((x) => x.key));
  const todo: WarmItem[] = [];
  const seen: string[] = [];
  items.forEach((x, i) => {
    const h = have[i];
    if (!h || h.ver !== x.ver || now - h.savedAt >= MAX_AGE_MS) todo.push(x);
    else seen.push(x.key);
  });
  // Still in a list, unchanged: marked as in use, so it is not the one dropped when the device is full.
  if (seen.length) await offlineDb.details.where("code").anyOf(seen).modify({ seenAt: now });
  if (todo.length) await asSyncing(() => warmList(todo, alive));
}

/**
 * Up to 50 in one call (T067, owner 2026-12-03: 180 orders were 180 calls), one call at a time so the database never
 * gets a burst from one device (owner 2026-12-02). A packet is one kind from one list.
 */
async function warmList(list: WarmItem[], alive: () => boolean) {
  const groups = new Map<string, WarmItem[]>();
  for (const x of list) {
    const g = `${x.what}|${x.page ?? ""}`;
    groups.set(g, [...(groups.get(g) ?? []), x]);
  }
  for (const group of groups.values()) {
    for (let i = 0; i < group.length; i += PACKET) {
      if (!alive() || isOffline()) return;
      const packet = group.slice(i, i + PACKET);
      const { what, page } = packet[0];
      let got: Record<string, unknown> | null;
      try {
        // A packet the server does not answer in time is left for next time.
        got = await Promise.race([
          readList<Record<string, unknown>>("details", { kind: what, page, codes: packet.map((x) => x.code).join(",") }),
          new Promise<null>((ok) => setTimeout(() => ok(null), PACKET_WAIT_MS)),
        ]);
      } catch {
        return; // no internet, signed out, or another account now: stop, keep what is saved
      }
      if (!got) continue;
      for (const x of packet) {
        if (!(x.code in got)) continue; // left out (answer size): next time
        const d = got[x.code];
        // Gone, or no longer this user's (moved on, access removed): the old copy must not stay on the device.
        if (d == null) await offlineDb.details.delete(x.key);
        else await saveDetail(x.key, d, x.ver);
      }
    }
  }
}

/** Keys of the saved copies. */
export const formKey = (orderCode: string, parentCode?: string | null) => `form:sf:${orderCode}:${parentCode ?? ""}`;
export const sfKey = (page: string, code: string) => `sf:${page}:${code}`;
export const cfKey = (id: string) => `cf:${id}`;
