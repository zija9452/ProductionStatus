import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import { db, schema } from "@/lib/db/client";
import { canAccess } from "@/lib/domain/access";
import { defaultPage } from "@/lib/domain/nav";
import type { Role } from "@/lib/domain/roles";

import { ACTIVE_ROLE_COOKIE } from "./active-role";

export { ACTIVE_ROLE_COOKIE };

export type AppUser = typeof schema.user.$inferSelect;

/**
 * Session user loaded fresh from the database on every request, so a disabled account or a role
 * change takes effect on the next page load. Disabled users lose all their sessions.
 * React `cache`: the layout, the page and its components share one lookup per request (never across requests or users).
 */
export const getUser = cache(async function getUser(): Promise<AppUser | "disabled" | null> {
  const session = await auth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const row = await db().query.user.findFirst({ where: eq(schema.user.id, session.user.id) });
  if (!row) return null;
  if (row.status === "disabled") {
    await db().delete(schema.session).where(eq(schema.session.userId, row.id));
    return "disabled";
  }
  return row;
});

/** Active role of a staff user: the cookie choice if it is one of the user's roles, else the first role. */
export async function getActiveRole(u: AppUser): Promise<Role> {
  const chosen = (await cookies()).get(ACTIVE_ROLE_COOKIE)?.value as Role | undefined;
  return chosen && u.roles.includes(chosen) ? chosen : u.roles[0];
}

/** Customer pages: verified customer with a completed profile. */
export async function requireCustomer() {
  const u = await getUser();
  if (u === "disabled") redirect("/login?disabled=1");
  if (!u) redirect("/login");
  if (u.kind !== "customer") redirect(defaultPage(await getActiveRole(u), u.department));
  if (!u.emailVerified) redirect("/verify-email");
  const customer = await db().query.customer.findFirst({ where: eq(schema.customer.userId, u.id) });
  if (!customer) redirect("/login?disabled=1"); // every customer is added by Admin with a profile; never expected
  return { user: u, customer };
}

/** Administration pages and actions: Admin acting as Admin, else refused. */
export async function requireAdmin(path?: string) {
  const r = await requireStaff(path);
  if (r.activeRole !== "admin") redirect(defaultPage(r.activeRole, r.user.department));
  return r;
}

/**
 * Administration's pages and actions other than Product ▾ (owner 2026-12-11): a Super Admin only; an Admin is sent to
 * Overview.
 */
export async function requireSuperAdmin(path?: string) {
  const r = await requireAdmin(path);
  if (!r.user.superAdmin) redirect("/app/overview");
  return r;
}

/**
 * Staff pages and actions. With `path`, users who may not open it are sent to their own default page.
 */
export async function requireStaff(path?: string) {
  const u = await getUser();
  if (u === "disabled") redirect("/staff/login?disabled=1");
  if (!u) redirect("/staff/login");
  if (u.kind !== "staff") redirect("/portal/status");
  const activeRole = await getActiveRole(u);
  if (path && !canAccess(u, activeRole, path)) redirect(defaultPage(activeRole, u.department));
  return { user: u, activeRole };
}
