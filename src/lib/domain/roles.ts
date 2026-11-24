// Owner 2026-11-12: Designing → Printing → Transfer → Cutting → Received → Stitching → Finishing → Packed → Shipment.
// "packing" keeps its key (its screen says "Packed"); "received" and "shipment" are new roles.
export const STAGES = ["printing", "transfer", "cutting", "received", "stitching", "finishing", "packing", "shipment"] as const;
export type Stage = (typeof STAGES)[number];

// "checker" (owner 2026-11-07): a Filing department user who checks the designer's order files before the Incharge.
// "camera" (owner 2026-11-11): photographs the printed test print on a phone and sends the photos to Admin.
// "shipment_photos" (owner 2026-11-23): adds the shipment picture and box image to each saved shipment.
export const ROLES = ["customer", "admin", "incharge", "designer", "checker", ...STAGES, "camera", "shipment_photos"] as const;
export type Role = (typeof ROLES)[number];

export const DEPARTMENTS = ["mockup", "filing"] as const;
export type Department = (typeof DEPARTMENTS)[number];

export type UserKind = "customer" | "staff";

export type RoleAssignment = {
  kind: UserKind;
  roles: Role[];
  department: Department | null;
};

export const STAGE_NAME: Record<Stage, string> = {
  printing: "Printing",
  transfer: "Transfer",
  cutting: "Cutting",
  // Cutting's button reads "Send to Receiving" (owner 2026-11-12).
  received: "Receiving",
  stitching: "Stitching",
  finishing: "Finishing",
  packing: "Packed",
  shipment: "Shipment",
};

/**
 * Departments of an employee (owner 2026-11-14): every worker is an employee, a login or not; Designing and every
 * stage. A Designing employee is Mockup or Filing (its team). The shortfall form's "Person" list comes from here
 * (Designing → its Filing employees).
 */
export const EMPLOYEE_DEPTS = ["designing", ...STAGES] as const;
export type EmployeeDept = (typeof EMPLOYEE_DEPTS)[number];
export const EMPLOYEE_DEPT_NAME: Record<EmployeeDept, string> = { designing: "Designing", ...STAGE_NAME };
export const DESIGN_TEAMS = ["mockup", "filing"] as const;
export type DesignTeam = (typeof DESIGN_TEAMS)[number];
export const DESIGN_TEAM_NAME: Record<DesignTeam, string> = { mockup: "Mockup", filing: "Filing" };

const DESIGN_ROLES: Role[] = ["incharge", "designer"];

export const isStage = (r: string): r is Stage => (STAGES as readonly string[]).includes(r);

/** Display name used in the sidebar and page eyebrow, e.g. "Filing Incharge". */
export function roleName(role: Role, department: Department | null): string {
  if (role === "incharge" || role === "designer") {
    const dep = department === "filing" ? "Filing" : "Mockup";
    return `${dep} ${role === "incharge" ? "Incharge" : "Designer"}`;
  }
  if (role === "checker") return "Filing Checker";
  if (role === "camera") return "Camera";
  if (role === "shipment_photos") return "Shipment Pictures";
  if (role === "admin") return "Admin";
  if (role === "customer") return "Customer";
  return STAGE_NAME[role];
}

/** Returns an error message, or null when the combination is allowed. */
export function validateRoles({ kind, roles, department }: RoleAssignment): string | null {
  if (roles.length === 0) return "A user needs a role.";
  if (new Set(roles).size !== roles.length) return "A role is listed twice.";

  if (kind === "customer") {
    if (roles.length !== 1 || roles[0] !== "customer") return "Customers have only the Customer role.";
    if (department) return "Customers have no department.";
    return null;
  }

  if (roles.includes("customer")) return "Staff cannot have the Customer role.";
  // Camera works on its own, in no department (owner 2026-11-11).
  if (roles.includes("camera")) {
    if (roles.length !== 1) return "Camera has no other role.";
    return department ? "Camera has no department." : null;
  }
  // Shipment Pictures works on its own too (owner 2026-11-23).
  if (roles.includes("shipment_photos")) {
    if (roles.length !== 1) return "Shipment Pictures has no other role.";
    return department ? "Shipment Pictures has no department." : null;
  }
  // The Checker works on its own, in the Filing department (owner 2026-11-07).
  if (roles.includes("checker")) {
    if (roles.length !== 1) return "A Checker has no other role.";
    return department === "filing" ? null : "A Checker is in the Filing department.";
  }

  const designRoles = roles.filter((r) => DESIGN_ROLES.includes(r));
  if (roles.length === 2) {
    if (designRoles.length !== 2) return "Only Incharge + Designer of the same department can be combined.";
  } else if (roles.length > 2) {
    return "Only Incharge + Designer of the same department can be combined.";
  }

  if (designRoles.length > 0 && !department) return "Incharge and Designer need a department (Mockup or Filing).";
  if (designRoles.length === 0 && department) return "Only Incharge and Designer have a department.";
  return null;
}
