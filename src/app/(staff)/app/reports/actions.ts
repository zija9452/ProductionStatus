"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { checkRange } from "@/lib/domain/report-range";
import { reportBoxList, reportCustomers, type ReportBoxOption } from "@/lib/reports/shipment-report";
import { pendingCustomers } from "@/lib/reports/pending-report";

type Res<T> = { ok: true; data: T } | { ok: false; error: string };

/** Generate report, step 3 (owner 2026-11-21): customers who were sent a box in the range. Admin only. */
export async function shippedCustomers(from: string, to: string): Promise<Res<{ id: string; name: string }[]>> {
  await requireAdmin();
  const r = checkRange(from, to);
  if (!r.ok) return r;
  return { ok: true, data: await reportCustomers(r.from, r.to) };
}

/** Pending orders report: the customers who have a pending order. */
export async function pendingCustomerList(): Promise<Res<{ id: string; name: string }[]>> {
  await requireAdmin();
  return { ok: true, data: await pendingCustomers() };
}

/** Step 4: that customer's boxes in the range. */
export async function customerBoxes(from: string, to: string, customerId: string): Promise<Res<ReportBoxOption[]>> {
  await requireAdmin();
  const r = checkRange(from, to);
  if (!r.ok) return r;
  if (!z.uuid().safeParse(customerId).success) return { ok: false, error: "Choose the customer." };
  return { ok: true, data: await reportBoxList(r.from, r.to, customerId) };
}
