"use server";

import { asc, eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { devAllowed, devAuth } from "@/lib/auth/dev-auth";
import { ACTIVE_ROLE_COOKIE } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { defaultPage } from "@/lib/domain/nav";
import { roleName } from "@/lib/domain/roles";
import { safe } from "@/lib/safe-action";

export type DevAccount = { id: string; name: string; label: string; group: string };

/** DEVELOPMENT ONLY: every active account, grouped for the dev account menu, plus who is signed in now. */
export async function devAccounts(): Promise<{ me: string | null; list: DevAccount[] }> {
  if (!(await devAllowed())) return { me: null, list: [] };
  const session = await auth().api.getSession({ headers: await headers() });
  const users = await db().select({
    id: schema.user.id, name: schema.user.name, username: schema.user.username, email: schema.user.email,
    kind: schema.user.kind, roles: schema.user.roles, department: schema.user.department, superAdmin: schema.user.superAdmin, club: schema.customer.clubName,
  }).from(schema.user)
    .leftJoin(schema.customer, eq(schema.customer.userId, schema.user.id))
    .where(eq(schema.user.status, "active")).orderBy(asc(schema.user.name));
  const list = users
    .filter((u) => u.kind === "staff" || u.club)
    .map((u) => u.kind === "customer"
      ? { id: u.id, name: u.club!, label: u.email, group: "Customers" }
      : {
        id: u.id, name: u.name, label: `${u.roles.map((r) => (r === "admin" && u.superAdmin ? "Super Admin" : roleName(r, u.department))).join(" + ")} · ${u.username}`,
        group: u.roles.includes("admin") ? (u.superAdmin ? "Super Admin" : "Admin") : u.department === "mockup" ? "Mockup team" : u.department === "filing" ? "Filing team" : "Production",
      });
  return { me: session?.user.id ?? null, list };
}

/** DEVELOPMENT ONLY: signs in as this user (no password) and returns their start page. */
export const devSwitch = safe(async function devSwitch(userId: string): Promise<{ ok: true; to: string } | { ok: false; error: string }> {
  if (!(await devAllowed())) return { ok: false, error: "Development only." };
  const u = await db().query.user.findFirst({ where: eq(schema.user.id, userId) });
  if (!u || u.status !== "active") return { ok: false, error: "Account not found or disabled." };
  const ctx = await devAuth().$context;
  const { cookies: list } = await ctx.test.login({ userId });
  const jar = await cookies();
  for (const c of list) jar.set(c.name, c.value, {
    path: c.path, httpOnly: c.httpOnly ?? true, sameSite: "lax",
    // https test deploy: Better Auth names its cookies __Secure-…, which a browser keeps only with `secure`.
    secure: c.secure ?? c.name.startsWith("__Secure-"),
  });
  jar.delete(ACTIVE_ROLE_COOKIE);
  return { ok: true, to: u.kind === "customer" ? "/portal/status" : defaultPage(u.roles[0], u.department) };
});
