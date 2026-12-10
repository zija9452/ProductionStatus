"use client";

import { offlineDb } from "./db";
import { PICTURES_CACHE } from "./picture-urls";

/**
 * Spec 019 (FR-010, FR-021): the device copy belongs to one account. A different account signing in wipes every saved
 * copy before anything is shown; the old account's waiting actions stay locked (never sent for someone else).
 */
export async function userHashOf(userId: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`jns-offline:${userId}`));
  return Array.from(new Uint8Array(bytes).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Saved staff pages of this browser (the service worker's page cache). */
export const PAGE_CACHE = "pages";

async function wipeCopies() {
  await offlineDb.transaction("rw", [offlineDb.details, offlineDb.forms, offlineDb.orders], async () => {
    await Promise.all([offlineDb.details.clear(), offlineDb.forms.clear(), offlineDb.orders.clear()]);
  });
  // The kept pictures belong to the old account's work too (owner 2026-12-09).
  if ("caches" in window) await Promise.all([caches.delete(PAGE_CACHE), caches.delete(PICTURES_CACHE)]);
}

/** Makes the device this account's; returns how many actions of another account are still waiting (locked). */
export async function claimDevice(userId: string): Promise<{ userHash: string; othersWaiting: number }> {
  const userHash = await userHashOf(userId);
  const meta = await offlineDb.meta.get("owner");
  if (meta?.userHash !== userHash) {
    await wipeCopies();
    await offlineDb.meta.put({ key: "owner", userHash });
  }
  const othersWaiting = await offlineDb.outbox
    .filter((x) => x.userHash !== userHash && (x.state === "waiting" || x.state === "attention")).count();
  return { userHash, othersWaiting };
}

/** Waiting actions of this account (the sign-out warning). */
export const waitingCount = (userHash: string) =>
  offlineDb.outbox.filter((x) => x.userHash === userHash && (x.state === "waiting" || x.state === "sending")).count();

/** Sign-out: everything of this account leaves the device (the user was warned about waiting actions first). */
export async function forgetAccount(userHash: string) {
  await offlineDb.outbox.where("userHash").equals(userHash).delete();
  await offlineDb.meta.delete("owner");
  await wipeCopies();
}
