"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { validDay } from "@/lib/domain/report-range";
import type { Layout } from "@/lib/domain/paper-layout";
import { consumedPage, paperLayout, type ConsumedPage } from "@/lib/requests/fabric-use";
import { safe } from "@/lib/safe-action";

const Query = z.object({
  from: z.string().max(10), to: z.string().max(10), codes: z.string().max(500), customerId: z.string().max(64), fabric: z.string().max(120),
  margin: z.object({ w: z.number().min(0).max(20), h: z.number().min(0).max(20) }),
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

const LayoutQuery = z.object({ id: z.uuid(), shortfall: z.string().max(40).nullable(), width: z.number().positive().max(200) });

/**
 * Fabric use → an order's side panel (owner 2026-11-25): where each panel lies on the paper roll, for the picture.
 * Fetched only when the panel opens. Admin only.
 */
export const loadPaperLayout = safe(async function loadPaperLayout(input: unknown): Promise<{ ok: true; data: Layout | null } | { ok: false; error: string }> {
  await requireAdmin();
  const p = LayoutQuery.safeParse(input);
  if (!p.success) return { ok: false, error: "This order could not be found." };
  return { ok: true, data: await paperLayout(p.data.id, p.data.shortfall, p.data.width) };
});
