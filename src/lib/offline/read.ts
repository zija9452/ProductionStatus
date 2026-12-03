"use client";

import { currentWho } from "./runner";
import { fromWire } from "./wire";

/**
 * Background offline saving reads through `GET /api/sync/read` (owner 2026-12-03: the site was slow). A plain fetch
 * runs beside the user's clicks; Server Actions wait in one line, so each click waited behind a background read.
 */

/** The server says this one is gone or no longer this user's: the saved copy is dropped. */
export const GONE = Symbol("gone");

/** Signed out, not allowed, or the device's account changed meanwhile: stop saving now, keep what is saved. */
export class StopSaving extends Error {}

export type ReadKind = "changed" | "lists" | "sf-lists" | "list" | "details" | "detail" | "form" | "sf-list" | "sf-detail" | "cf-list" | "cf-detail";
/** What one saved copy is read with: `code` is the order / shortfall code or the confirmation id. */
export type ItemKind = "detail" | "form" | "sf-detail" | "cf-detail";
type Params = Record<string, string | number | undefined>;

/** One read. `null`: nothing to save this time (server error, or a list with nothing for this page). */
export async function read<T>(what: ReadKind, params: Params = {}): Promise<T | null | typeof GONE> {
  const q = new URLSearchParams({ what });
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
  const res = await fetch(`/api/sync/read?${q}`, { cache: "no-store", credentials: "same-origin" });
  if (res.status === 404) return GONE;
  if (res.status === 401 || res.status === 403) throw new StopSaving("signed out");
  if (!res.ok) return null;
  const body = fromWire<{ user: string; data: T | null }>(await res.text());
  // Asked for one account, answered for another (signed in again in another tab): never save it here.
  if (body.user !== currentWho()?.userId) throw new StopSaving("another account");
  return body.data;
}

/** A list, or several (`lists`): `null` when there is nothing. */
export async function readList<T>(what: ReadKind, params: Params = {}): Promise<T | null> {
  const d = await read<T>(what, params);
  return d === GONE ? null : d;
}

/** "Has anything changed?": the server's change count, `null` when it could not answer. */
export const readStamp = () => readList<string>("changed").catch(() => null);
