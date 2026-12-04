import { ROLES, STAGE_NAME, type Role } from "./roles";
import { teamTarget } from "./notifications";

/**
 * Who a change is for (owner 2026-12-04): only these staff accounts are told to save their offline copies again, so a
 * change at Printing makes Printing and Admin ask the server, not all 30 staff. Pure, so it is unit tested.
 *
 * A fact says who may have the changed order on one of their pages:
 * - `role`: a holder or role (`request.at`, a stage in `stages`, a shortfall's `at`, a confirmation's holder…), with
 *   the department when it is known;
 * - `label`: a history label ("Printing", "Filing Checker", "Filing Incharge · Ali"…);
 * - `user`: one account (the designer, the checker, everyone who acted on it: their "Completed" / "Submitted" lists).
 * Too many is safe (one extra save); too few is not, so anything unknown is read as broadly as it can be.
 */
export type AudienceFact = { k: "role" | "label" | "user"; v: string | null; d?: string | null };
export type StaffUser = { id: string; roles: string[]; dept: string | null };

const ROLE_SET: ReadonlySet<string> = new Set(ROLES);
/** History labels that name a role: each stage's name ("Packed" → packing) and the single-person desks. */
const LABEL_ROLE = new Map<string, Role>([
  ...Object.entries(STAGE_NAME).map(([k, v]) => [v, k as Role] as const),
  ["Filing Checker", "checker"], ["Camera", "camera"], ["Shipment Pictures", "shipment_photos"],
]);

/** The role (and department) a fact names, or null when it names none (Customer, Done, a designer's own label…). */
function roleOf(f: AudienceFact): { role: Role; dept: string | null } | null {
  const v = f.v?.trim();
  if (!v) return null;
  if (f.k === "role") return ROLE_SET.has(v) ? { role: v as Role, dept: f.d ?? null } : null;
  if (f.k !== "label") return null;
  const named = LABEL_ROLE.get(v) ?? (ROLE_SET.has(v) ? (v as Role) : null);
  if (named) return { role: named, dept: null };
  // "Filing Incharge", "Mockup Incharge · …": that department's Incharge. A designer is found by id, not by label.
  const t = teamTarget(v);
  return t?.role === "incharge" ? { role: "incharge", dept: t.dept } : null;
}

/** The staff accounts to ring for these facts. Admin is always among them: Admin's pages show every order. */
export function pickAudience(facts: readonly AudienceFact[], users: readonly StaffUser[]): string[] {
  const out = new Set<string>();
  const ids = new Set(facts.filter((f) => f.k === "user" && f.v).map((f) => f.v!));
  const roles = facts.map(roleOf).filter((x) => x !== null);
  for (const u of users) {
    if (u.roles.includes("admin") || ids.has(u.id)) { out.add(u.id); continue; }
    // A designer sees only their own work (found by id above); a customer is never staff.
    if (roles.some((r) => r.role !== "designer" && r.role !== "customer" && u.roles.includes(r.role) && (!r.dept || !u.dept || r.dept === u.dept))) out.add(u.id);
  }
  return [...out];
}
