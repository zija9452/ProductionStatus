import { describe, expect, it } from "vitest";
import { roleName, validateRoles } from "@/lib/domain/roles";

describe("validateRoles", () => {
  it("accepts a customer with only the customer role", () => {
    expect(validateRoles({ kind: "customer", roles: ["customer"], department: null })).toBeNull();
  });

  it("rejects a customer with a staff role or department", () => {
    expect(validateRoles({ kind: "customer", roles: ["admin"], department: null })).not.toBeNull();
    expect(validateRoles({ kind: "customer", roles: ["customer"], department: "mockup" })).not.toBeNull();
  });

  it("accepts single staff roles", () => {
    expect(validateRoles({ kind: "staff", roles: ["admin"], department: null })).toBeNull();
    expect(validateRoles({ kind: "staff", roles: ["cutting"], department: null })).toBeNull();
    expect(validateRoles({ kind: "staff", roles: ["designer"], department: "filing" })).toBeNull();
  });

  it("accepts Incharge + Designer of one department", () => {
    expect(validateRoles({ kind: "staff", roles: ["incharge", "designer"], department: "filing" })).toBeNull();
    expect(validateRoles({ kind: "staff", roles: ["incharge", "designer"], department: "mockup" })).toBeNull();
  });

  it("rejects every other combination", () => {
    expect(validateRoles({ kind: "staff", roles: ["admin", "cutting"], department: null })).not.toBeNull();
    expect(validateRoles({ kind: "staff", roles: ["incharge", "cutting"], department: "filing" })).not.toBeNull();
    expect(validateRoles({ kind: "staff", roles: ["incharge", "designer", "admin"], department: "filing" })).not.toBeNull();
    expect(validateRoles({ kind: "staff", roles: ["designer", "designer"], department: "filing" })).not.toBeNull();
    expect(validateRoles({ kind: "staff", roles: ["customer"], department: null })).not.toBeNull();
    expect(validateRoles({ kind: "staff", roles: [], department: null })).not.toBeNull();
  });

  it("requires a department exactly for Incharge/Designer", () => {
    expect(validateRoles({ kind: "staff", roles: ["incharge"], department: null })).not.toBeNull();
    expect(validateRoles({ kind: "staff", roles: ["printing"], department: "mockup" })).not.toBeNull();
  });
});

describe("roleName", () => {
  it("names roles like the prototype", () => {
    expect(roleName("incharge", "filing")).toBe("Filing Incharge");
    expect(roleName("designer", "mockup")).toBe("Mockup Designer");
    expect(roleName("packing", null)).toBe("Packed");
    expect(roleName("admin", null)).toBe("Admin");
  });
});
