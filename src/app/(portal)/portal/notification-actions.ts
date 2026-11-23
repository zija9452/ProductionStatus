"use server";

import { z } from "zod";
import { requireCustomer } from "@/lib/auth/guards";
import { listNotifications, markNotificationsRead, type Notif } from "@/lib/requests/notifications";

/** The customer's bell (spec 009): mockup ready, J&S messages and questions, dispatch. Never production stages. */
export async function myCustomerNotifications(): Promise<{ items: Notif[]; unread: number }> {
  const { user, customer } = await requireCustomer();
  return listNotifications({ kind: "customer", userId: user.id, customerId: customer.id });
}

/** Opening a request yourself marks its notifications read (owner 2026-11-03). Returns how many were unread. */
export async function readCustomerRequestNotifications(code: string): Promise<number> {
  const { user, customer } = await requireCustomer();
  const p = z.string().min(1).max(20).safeParse(code);
  if (!p.success) return 0;
  return markNotificationsRead({ kind: "customer", userId: user.id, customerId: customer.id }, undefined, p.data);
}

/** Marks one notification read, or all of them when `id` is left out. */
export async function readCustomerNotifications(id?: string): Promise<void> {
  const { user, customer } = await requireCustomer();
  const p = z.uuid().optional().safeParse(id);
  if (!p.success) return;
  await markNotificationsRead({ kind: "customer", userId: user.id, customerId: customer.id }, p.data);
}
