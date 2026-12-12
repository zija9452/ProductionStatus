/**
 * Owner 2026-12-11: a staff user who opens (or pastes) a page they may not use is sent to their own first page by the
 * proxy, before the page starts. staffPageRedirect is that decision; checked here for every role and every page.
 */
import { describe, expect, it } from "vitest";
import { canAccess, staffPageRedirect, type AccessUser } from "@/lib/domain/access";
import { ADMIN_SECTIONS, defaultPage, navFor, pageRole, PRODUCT_SECTIONS } from "@/lib/domain/nav";
import { ROLES, type Role } from "@/lib/domain/roles";

const staff = (roles: Role[], extra: Partial<AccessUser> = {}): AccessUser =>
  ({ kind: "staff", roles, department: null, status: "active", superAdmin: false, ...extra });
// The role a page visit acts as, as the proxy decides it.
const go = (u: AccessUser, path: string) => staffPageRedirect(u, pageRole(path.slice("/app/".length).split("/")[0]), path);

const STAFF_ROLES = ROLES.filter((r) => r !== "customer");
const USERS: [string, AccessUser][] = [
  ...STAFF_ROLES.filter((r) => r !== "designer" && r !== "incharge" && r !== "checker").map((r) => [r, staff([r])] as [string, AccessUser]),
  ...(["mockup", "filing"] as const).flatMap((d) => [
    [`${d} designer`, staff(["designer"], { department: d })],
    [`${d} incharge+designer`, staff(["incharge", "designer"], { department: d })],
  ] as [string, AccessUser][]),
  ["filing checker", staff(["checker"], { department: "filing" })],
  ["super admin", staff(["admin"], { superAdmin: true })],
];
const ALL_PAGES = [...new Set([
  ...STAFF_ROLES.flatMap((r) => [...navFor(r, null), ...navFor(r, "mockup"), ...navFor(r, "filing")].map((n) => `/app/${n.page}`)),
  ...ADMIN_SECTIONS.map((s) => `/app/administration/${s.section}`),
  "/app/administration", "/app/billing", "/app/reports", "/app/new-order", "/app/office-folder",
])];

describe("proxy: staff pages", () => {
  it("Shipment pasting Administration → Users is sent to its own page", () => {
    const u = staff(["shipment"]);
    expect(go(u, "/app/administration/users")).toBe(defaultPage("shipment", null));
    for (const p of ["/app/billing", "/app/reports", "/app/new-order", "/app/administration/catalog"]) expect(go(u, p)).toBe(defaultPage("shipment", null));
  });

  it("plain Admin: Product pages open; Users, Customers, Billing sent to Overview", () => {
    const u = staff(["admin"]);
    for (const s of PRODUCT_SECTIONS) expect(go(u, `/app/administration/${s}`)).toBeNull();
    for (const p of ["/app/administration/users", "/app/administration/customers", "/app/administration/terms", "/app/billing"]) expect(go(u, p)).toBe("/app/overview");
  });

  it("Super Admin opens every Administration page and Billing", () => {
    const u = staff(["admin"], { superAdmin: true });
    for (const s of ADMIN_SECTIONS) expect(go(u, `/app/administration/${s.section}`)).toBeNull();
    expect(go(u, "/app/billing")).toBeNull();
  });

  it.each(USERS)("%s: every page follows the page's own guard, and the place it is sent to opens", (_, u) => {
    for (const p of ALL_PAGES) {
      const wanted = pageRole(p.slice("/app/".length).split("/")[0]);
      const active = u.roles.includes(wanted) ? wanted : u.roles[0];
      const to = go(u, p);
      expect(to).toBe(canAccess(u, active, p) ? null : defaultPage(active, u.department));
      if (to) expect(go(u, to)).toBeNull(); // never a redirect loop
    }
    // Their own menu opens (a plain Admin's Administration and Billing are the Super Admin's).
    const superOnly = (page: string) => u.roles.includes("admin") && !u.superAdmin && /^(administration|billing)$/.test(page);
    for (const r of u.roles) for (const n of navFor(r, u.department).filter((x) => !superOnly(x.page))) {
      if (pageRole(n.page.split("/")[0]) === r || u.roles.length === 1) expect(go(u, `/app/${n.page}`)).toBeNull();
    }
  });

  it("leaves customers, disabled accounts and non-staff paths to their own checks", () => {
    expect(staffPageRedirect({ kind: "customer", roles: ["customer"], department: null, status: "active" }, undefined, "/app/overview")).toBeNull();
    expect(staffPageRedirect(staff(["shipment"], { status: "disabled" }), "incharge", "/app/administration/users")).toBeNull();
    expect(staffPageRedirect(staff(["shipment"]), "incharge", "/portal/status")).toBeNull();
  });
});
