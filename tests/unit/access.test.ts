import { describe, expect, it } from "vitest";
import { canAccess, type AccessUser } from "@/lib/domain/access";
import { navFor } from "@/lib/domain/nav";
import { STAGES, type Department, type Role } from "@/lib/domain/roles";

// An Admin here is a Super Admin (all of Administration), as every Admin was before 2026-12-11.
const staff = (roles: Role[], department: Department | null = null): AccessUser => ({
  kind: "staff", roles, department, status: "active", superAdmin: roles.includes("admin"),
});
const customer: AccessUser = { kind: "customer", roles: ["customer"], department: null, status: "active" };

const ALL_APP_PAGES = [
  ...new Set(
    (["admin", "incharge", "designer", ...STAGES] as Role[]).flatMap((r) =>
      (["mockup", "filing"] as const).flatMap((d) => navFor(r, d).map((n) => `/app/${n.page}`)),
    ),
  ),
];

describe("canAccess", () => {
  it("customers reach portal tabs only", () => {
    expect(canAccess(customer, "customer", "/portal/mockup")).toBe(true);
    expect(canAccess(customer, "customer", "/portal/terms")).toBe(true);
    expect(canAccess(customer, "customer", "/portal/unknown")).toBe(false);
    for (const p of ALL_APP_PAGES) expect(canAccess(customer, "customer", p)).toBe(false);
  });

  it("staff never reach the portal", () => {
    expect(canAccess(staff(["admin"]), "admin", "/portal/mockup")).toBe(false);
  });

  it("every staff role reaches exactly its own sidebar pages", () => {
    const cases: [Role, Department | null][] = [
      ["admin", null], ["incharge", "mockup"], ["incharge", "filing"], ["designer", "mockup"],
      ["designer", "filing"], ...STAGES.map((s) => [s, null] as [Role, null]),
    ];
    for (const [role, dep] of cases) {
      const user = staff([role], dep);
      const own = new Set(navFor(role, dep).map((n) => `/app/${n.page}`));
      for (const p of ALL_APP_PAGES) expect(canAccess(user, role, p), `${role}/${dep} ${p}`).toBe(own.has(p));
    }
  });

  it("mockup and filing departments are isolated", () => {
    const mockupIncharge = staff(["incharge"], "mockup");
    expect(canAccess(mockupIncharge, "incharge", "/app/shortfalls")).toBe(false);
    const filingDesigner = staff(["designer"], "filing");
    // Shortfall fixes are a chip on My tasks (owner 2026-11-18), no page of their own.
    expect(canAccess(filingDesigner, "designer", "/app/shortfall-fixes")).toBe(false);
    expect(canAccess(filingDesigner, "designer", "/app/to-check")).toBe(true);
    expect(canAccess(staff(["designer"], "mockup"), "designer", "/app/to-check")).toBe(false);
  });

  it("double role switches pages with the active role", () => {
    const user = staff(["incharge", "designer"], "filing");
    expect(canAccess(user, "incharge", "/app/queue")).toBe(true);
    expect(canAccess(user, "incharge", "/app/tasks")).toBe(false);
    expect(canAccess(user, "designer", "/app/tasks")).toBe(true);
    expect(canAccess(user, "admin", "/app/overview")).toBe(false);
  });

  it("disabled users reach nothing", () => {
    expect(canAccess({ ...staff(["admin"]), status: "disabled" }, "admin", "/app/overview")).toBe(false);
  });

  it("administration sections are admin-only", () => {
    expect(canAccess(staff(["admin"]), "admin", "/app/administration/users")).toBe(true);
    expect(canAccess(staff(["admin"]), "admin", "/app/administration/fabrics")).toBe(true);
    const cust = "/app/administration/customers/8d5c8d4e-8a7b-4c1e-9d2f-0a1b2c3d4e5f";
    expect(canAccess(staff(["admin"]), "admin", `${cust}/catalog`)).toBe(true);
    expect(canAccess(staff(["admin"]), "admin", `${cust}/nope`)).toBe(false);
    expect(canAccess(staff(["admin"]), "admin", "/app/administration/customers/abc/pattern")).toBe(false);
    expect(canAccess(staff(["incharge"], "filing"), "incharge", `${cust}/details`)).toBe(false);
    expect(canAccess(staff(["admin"]), "admin", "/app/administration/unknown")).toBe(false);
    expect(canAccess(staff(["incharge"], "filing"), "incharge", "/app/administration/users")).toBe(false);
    expect(canAccess(staff(["cutting"]), "cutting", "/app/administration/categories")).toBe(false);
    expect(canAccess(customer, "customer", "/app/administration/users")).toBe(false);
  });

  it("office folder page only for admin, incharge, designer", () => {
    expect(canAccess(staff(["incharge"], "filing"), "incharge", "/app/office-folder")).toBe(true);
    expect(canAccess(staff(["cutting"]), "cutting", "/app/office-folder")).toBe(false);
  });
});

describe("Spec 017: Catalog, Fabrics, Width & Height", () => {
  const admin = staff(["admin"]);
  it("open for Admin; the old Categories / Products / Styles addresses still open (they go to Catalog)", () => {
    for (const s of ["catalog", "fabrics", "width-height", "categories", "products", "styles"]) expect(canAccess(admin, "admin", `/app/administration/${s}`)).toBe(true);
    expect(canAccess(admin, "admin", "/app/administration/customers/8d5c8d4e-8a7b-4c1e-9d2f-0a1b2c3d4e5f/catalog")).toBe(true);
  });
});

describe("Admin without Super Admin (owner 2026-12-11)", () => {
  const plain = { ...staff(["admin"]), superAdmin: false };
  it("has every Admin page but Administration and Billing", () => {
    for (const p of ["overview", "inbox", "orders", "reports", "new-order"]) expect(canAccess(plain, "admin", `/app/${p}`), p).toBe(true);
    expect(canAccess(staff(["admin"]), "admin", "/app/billing")).toBe(true);
    for (const p of ["billing", "administration", "administration/users", "administration/customers", "administration/terms", "administration/settings",
      "administration/customers/8d5c8d4e-8a7b-4c1e-9d2f-0a1b2c3d4e5f/catalog"]) expect(canAccess(plain, "admin", `/app/${p}`), p).toBe(false);
  });
  it("has Product's pages", () => {
    for (const s of ["catalog", "sizes", "size-specs", "fabrics", "width-height", "garment-weight"]) expect(canAccess(plain, "admin", `/app/administration/${s}`), s).toBe(true);
  });
});
