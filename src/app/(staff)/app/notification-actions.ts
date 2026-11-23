"use server";

import { z } from "zod";
import { requireStaff } from "@/lib/auth/guards";
import { listNotifications, markNotificationsRead, type Audience, type Notif } from "@/lib/requests/notifications";

type Staff = Awaited<ReturnType<typeof requireStaff>>;

/**
 * Whose bell this is (spec 009): Admin; an Incharge and/or designer of a department (an Incharge who also designs gets
 * both on every page). Production roles have no bell yet.
 */
function audienceOf({ user, activeRole }: Staff): Audience | null {
  if (activeRole === "admin") return { kind: "admin", userId: user.id };
  if (activeRole === "checker") return { kind: "checker", userId: user.id };
  if (activeRole === "camera") return { kind: "camera", userId: user.id };
  if (!user.department || !(activeRole === "incharge" || activeRole === "designer")) return null;
  return { kind: "team", userId: user.id, dept: user.department, incharge: user.roles.includes("incharge"), designer: user.roles.includes("designer") };
}

export async function myNotifications(): Promise<{ items: Notif[]; unread: number }> {
  const a = audienceOf(await requireStaff());
  return a ? listNotifications(a) : { items: [], unread: 0 };
}

/** Opening a request yourself marks its notifications read (owner 2026-11-03). Returns how many were unread. */
export async function readRequestNotifications(code: string): Promise<number> {
  const a = audienceOf(await requireStaff());
  const p = z.string().min(1).max(20).safeParse(code);
  if (!a || !p.success) return 0;
  return markNotificationsRead(a, undefined, p.data);
}

/** Marks one notification read, or all of them when `id` is left out. */
export async function readNotifications(id?: string): Promise<void> {
  const a = audienceOf(await requireStaff());
  const p = z.uuid().optional().safeParse(id);
  if (!a || !p.success) return;
  await markNotificationsRead(a, p.data);
}
