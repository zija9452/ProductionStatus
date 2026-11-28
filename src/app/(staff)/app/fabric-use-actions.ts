"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { validDay } from "@/lib/domain/report-range";
import { consumedPage, fetchOrderSizes, type ConsumedPage } from "@/lib/requests/fabric-use";
import { safe } from "@/lib/safe-action";

const Query = z.object({
  from: z.string().max(10), to: z.string().max(10), codes: z.string().max(500), customerId: z.string().max(64), fabric: z.string().max(120),
  offset: z.number().int().min(0).max(1_000_000),
});

/**
 * Overview → Fabric use → Consumed (owner 2026-11-25): one page of 50 rows, with the totals of the whole range. Admin
 * only. A date that is not a real day is ignored.
 */
export const loadConsumed = safe(async function loadConsumed(input: unknown): Promise<{ ok: true; data: ConsumedPage } | { ok: false; error: string }> {
  await requireAdmin();
  const p = Query.safeParse(input);
  if (!p.success) return { ok: false, error: "Check the filters and try again." };
  const q = p.data;
  return { ok: true, data: await consumedPage({ ...q, from: validDay(q.from) ?? "", to: validDay(q.to) ?? "" }) };
});

const FetchInput = z.object({ id: z.uuid(), mode: z.enum(["missing", "all"]) });

/**
 * Fabric use → a locked order's side panel (spec 018, owner 2026-11-28): Admin fetches its empty sizes from the style,
 * or takes all its sizes again to fix a mistake. Its saved paper / fabric are worked out again; written in its history.
 */
export const fetchSizes = safe(async function fetchSizes(input: unknown): Promise<{ ok: true; changed: string[] } | { ok: false; error: string }> {
  const s = await requireAdmin();
  const p = FetchInput.safeParse(input);
  if (!p.success) return { ok: false, error: "This order could not be found." };
  return fetchOrderSizes(p.data.id, p.data.mode, s.user.id);
});
