"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { getActiveRole, getUser } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import type { Estimate } from "@/lib/domain/estimate";
import { estimateDraft } from "@/lib/requests/estimate";
import { OrderSubmit } from "@/lib/requests/schemas";
import { safe } from "@/lib/safe-action";

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const Input = z.object({ customerId: z.string().uuid().optional(), draft: OrderSubmit.pick({ kind: true, rush: true, picks: true }).extend({ id: z.string().uuid() }) });

/**
 * The order wizard's Review step (owner 2026-12-09): the estimate the order would get now. A customer: their own; Admin
 * making an order for a customer: that customer's.
 */
export const previewEstimate = safe(async function previewEstimate(input: unknown): Promise<Result<Estimate>> {
  const u = await getUser();
  if (!u || u === "disabled") return { ok: false, error: "Not allowed." };
  const p = Input.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  let customerId: string | null = null;
  if (u.kind === "customer") {
    customerId = (await db().query.customer.findFirst({ where: eq(schema.customer.userId, u.id) }))?.id ?? null;
  } else if ((await getActiveRole(u)) === "admin") {
    customerId = p.data.customerId ?? null;
  }
  if (!customerId) return { ok: false, error: "Not allowed." };
  return { ok: true, data: await estimateDraft(customerId, { ...p.data.draft, notes: "" }) };
});
