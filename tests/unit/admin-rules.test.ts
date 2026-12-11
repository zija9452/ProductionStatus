import { describe, expect, it } from "vitest";
import {
  chartMimeOk, isMainAdmin, normalizeUsername, priceOk, ROLE_OPTIONS, roleOptionLabel, roleOptionOf, wouldRemoveAdmin,
} from "@/lib/domain/admin-rules";
import { validateRoles } from "@/lib/domain/roles";

describe("wouldRemoveAdmin", () => {
  const admin = { roles: ["admin" as const], status: "active" as const, superAdmin: true };
  const cutting = { roles: ["cutting" as const], status: "active" as const, superAdmin: false };
  it("disabling a Super Admin removes admin power", () => expect(wouldRemoveAdmin(admin, { ...admin, status: "disabled" })).toBe(true));
  it("changing a Super Admin's role removes admin power", () => expect(wouldRemoveAdmin(admin, cutting)).toBe(true));
  // Owner 2026-12-11: Super Admin → Admin takes Administration away, so the last Super Admin cannot do it.
  it("making a Super Admin a plain Admin does", () => expect(wouldRemoveAdmin(admin, { ...admin, superAdmin: false })).toBe(true));
  it("renaming an admin does not", () => expect(wouldRemoveAdmin(admin, admin)).toBe(false));
  it("changes to non-admins never do", () => expect(wouldRemoveAdmin(cutting, { ...cutting, status: "disabled" })).toBe(false));
  it("changes to a plain Admin never do", () =>
    expect(wouldRemoveAdmin({ ...admin, superAdmin: false }, { ...admin, superAdmin: false, status: "disabled" })).toBe(false));
});

describe("role options", () => {
  it("every option is a valid staff role assignment", () => {
    for (const o of ROLE_OPTIONS) expect(validateRoles({ kind: "staff", roles: o.roles, department: o.department }), o.key).toBeNull();
  });
  it("labels match the prototype names", () => {
    expect(roleOptionLabel("filing-both")).toBe("Filing Incharge + Designer");
    expect(roleOptionLabel("mockup-designer")).toBe("Mockup Designer");
    expect(roleOptionLabel("cutting")).toBe("Cutting");
    expect(roleOptionLabel("super-admin")).toBe("Super Admin");
    expect(roleOptionLabel("admin")).toBe("Admin");
  });
  it("finds the option of stored roles in any order", () => {
    expect(roleOptionOf(["designer", "incharge"], "filing")).toBe("filing-both");
    expect(roleOptionOf(["admin"], null)).toBe("admin");
    expect(roleOptionOf(["admin"], null, true)).toBe("super-admin");
  });
});

it("normalizes usernames", () => expect(normalizeUsername("  Bilal.K ")).toBe("bilal.k"));

it("validates prices", () => {
  expect(priceOk(1450)).toBe(true);
  expect(priceOk(0)).toBe(true);
  expect(priceOk(-1)).toBe(false);
  expect(priceOk(12.5)).toBe(false);
});

it("size charts accept PDF and images only", () => {
  expect(chartMimeOk("application/pdf")).toBe(true);
  expect(chartMimeOk("image/png")).toBe(true);
  expect(chartMimeOk("application/zip")).toBe(false);
});

it("recognises the protected main admin", () => {
  expect(isMainAdmin("Admin", "admin")).toBe(true);
  expect(isMainAdmin("bilal", "admin")).toBe(false);
  expect(isMainAdmin("admin", undefined)).toBe(false);
});

describe("Incharge also designs (role picker tick)", () => {
  it("maps picker + tick to the stored role and back", async () => {
    const { roleKeyOf, pickerRole, alsoDesigner, canAlsoDesign, PICKER_OPTIONS } = await import("@/lib/domain/admin-rules");
    expect(roleKeyOf("mockup-incharge", true)).toBe("mockup-both");
    expect(roleKeyOf("filing-incharge", true)).toBe("filing-both");
    expect(roleKeyOf("mockup-incharge", false)).toBe("mockup-incharge");
    expect(roleKeyOf("cutting", true)).toBe("cutting");
    expect(pickerRole("mockup-both")).toBe("mockup-incharge");
    expect(pickerRole("admin")).toBe("admin");
    expect(alsoDesigner("filing-both")).toBe(true);
    expect(canAlsoDesign("mockup-incharge")).toBe(true);
    expect(canAlsoDesign("mockup-designer")).toBe(false);
    expect(PICKER_OPTIONS.some((o) => o.roles.length > 1)).toBe(false);
  });
});
