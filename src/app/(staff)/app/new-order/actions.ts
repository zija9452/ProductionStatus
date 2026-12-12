"use server";

import { eq, or } from "drizzle-orm";
import { after } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { createOrder } from "@/lib/requests/create-order";
import { AdminOrderSubmit, RequestUpload, SampleSubmit } from "@/lib/requests/schemas";
import { createSample } from "@/lib/requests/create-sample";
import { SAMPLE_MSG } from "@/lib/domain/request";
import { signal } from "@/lib/realtime/signal";
import { safe } from "@/lib/safe-action";
import { cloudStorage } from "@/lib/storage";
import { requestFileKey } from "@/lib/storage/keys";
import type { UploadTarget } from "@/lib/storage/provider";

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const customerOf = (id: string) => db().query.customer.findFirst({ where: eq(schema.customer.id, id), columns: { id: true, folderSlug: true } });

/** Admin's "+ Add Order" (owner 2026-11-14): an upload into the chosen customer's folder, for an order not sent yet. */
export const adminOrderUpload = safe(async function adminOrderUpload(customerId: string, input: unknown): Promise<Result<UploadTarget>> {
  await requireAdmin();
  const p = RequestUpload.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const c = await customerOf(customerId);
  if (!c) return { ok: false, error: "Customer not found." };
  if (await db().query.request.findFirst({ where: eq(schema.request.id, p.data.requestId) })) return { ok: false, error: "This order is already saved." };
  const key = requestFileKey(c.folderSlug, p.data.requestId, p.data.folder, p.data.fileName);
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size) };
});

/** Spec 020: Admin's "+ New sample" for a customer (uploads go through adminOrderUpload, into that customer's folder). */
export const adminSubmitSample = safe(async function adminSubmitSample(input: unknown): Promise<Result<{ code: string }>> {
  const { user } = await requireAdmin();
  const p = SampleSubmit.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const c = p.data.customerId ? await customerOf(p.data.customerId) : undefined;
  if (!c) return { ok: false, error: SAMPLE_MSG.customer };
  return createSample(p.data, { customer: c, userId: user.id, admin: true });
});

/**
 * Admin adds an order for a customer (owner 2026-11-14): the customer's own order rules, no terms tick, plus the
 * deadline, and the compensation (None, Redo, Missing, or Discounted with its discount). Idempotent on the draft id.
 */
export const adminSubmitOrder = safe(async function adminSubmitOrder(input: unknown): Promise<Result<{ code: string }>> {
  const { user } = await requireAdmin();
  const p = AdminOrderSubmit.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const d = p.data;
  const existing = await db().query.request.findFirst({ where: or(eq(schema.request.orderGroup, d.id), eq(schema.request.id, d.id)) });
  if (existing) return existing.customerId === d.customerId ? { ok: true, data: { code: existing.groupCode ?? existing.code } } : { ok: false, error: "Order not found." };
  const customer = await customerOf(d.customerId);
  if (!customer) return { ok: false, error: "Customer not found." };
  const discounted = d.compensation === "discounted";
  const made = await createOrder({ ...d, termsAccepted: true }, {
    user, customer, by: "Admin", termsAccepted: true,
    extra: { neededBy: d.neededBy, compensation: d.compensation, discountType: discounted ? d.discountType : null, discount: discounted ? d.discount : null },
  });
  if (!made.ok) return made;
  after(() => signal("admin"));
  return { ok: true, data: { code: made.code } };
});
