import { ADMIN_SECTIONS, CUSTOMER_TABS, defaultPage, navFor, OLD_CATALOG_SECTIONS, PORTAL_TABS, PRODUCT_SECTIONS } from "./nav";
import type { Department, Role, UserKind } from "./roles";

export type AccessUser = {
  kind: UserKind;
  roles: Role[];
  department: Department | null;
  status: "active" | "disabled";
  /** Super Admin (owner 2026-12-11): an Admin who also has Administration; others have only its Product pages. */
  superAdmin?: boolean;
};

/** Pages every staff role may open in addition to its sidebar items. */
const STAFF_EXTRA: Partial<Record<Role, string[]>> = {
  // "+ Add Order" (owner 2026-11-14): its page is not in the menu, so it is allowed here (2026-11-20: it sent Admin home).
  // "+ Add Sample" (spec 020) the same way.
  admin: ["office-folder", "new-order", "new-sample"],
  incharge: ["office-folder"],
  designer: ["office-folder"],
  checker: ["office-folder"],
};

/**
 * Whether `user`, acting as `activeRole`, may open `path`
 * ("/portal/<tab>" or "/app/<page>"). Server-side source of truth for pages.
 */
export function canAccess(user: AccessUser, activeRole: Role, path: string): boolean {
  if (user.status !== "active") return false;
  if (!user.roles.includes(activeRole)) return false;

  const clean = path.replace(/\/+$/, "");
  if (clean.startsWith("/portal")) {
    if (user.kind !== "customer") return false;
    const tab = clean.split("/")[2];
    return PORTAL_TABS.some((t) => t.tab === tab);
  }
  if (clean.startsWith("/app")) {
    if (user.kind !== "staff") return false;
    const page = clean.slice("/app/".length);
    // Administration: all of it for a Super Admin; an Admin has only Product ▾'s pages (owner 2026-12-11).
    if (activeRole === "admin" && !user.superAdmin && (page === "administration" || page.startsWith("administration/"))) {
      return PRODUCT_SECTIONS.some((s) => `administration/${s}` === page);
    }
    // Billing is for the Super Admin only (owner 2026-12-11).
    if (activeRole === "admin" && !user.superAdmin && (page === "billing" || page.startsWith("billing/"))) return false;
    if (navFor(activeRole, user.department).some((n) => n.page === page)) return true;
    if (activeRole === "admin" && page.startsWith("administration/")) {
      if (ADMIN_SECTIONS.some((s) => `administration/${s.section}` === page)) return true;
      if (OLD_CATALOG_SECTIONS.some((s) => `administration/${s}` === page)) return true;
      const m = /^administration\/customers\/([0-9a-f-]{36})\/([a-z-]+)$/.exec(page);
      return !!m && CUSTOMER_TABS.some((t) => t.tab === m[2]);
    }
    return (STAFF_EXTRA[activeRole] ?? []).includes(page);
  }
  return false;
}

/**
 * The proxy's check for a staff page (owner 2026-12-11): where to send `user` instead of `path`, else null. `wanted`
 * is the role the page will act as (the active-role cookie after this request); a role the user lacks falls back to
 * their first, as getActiveRole does. A disabled account is left to the page's guard (it signs them out).
 */
export function staffPageRedirect(user: AccessUser, wanted: Role | undefined, path: string): string | null {
  if (!path.startsWith("/app/") || user.kind !== "staff" || user.status !== "active" || !user.roles.length) return null;
  const active = wanted && user.roles.includes(wanted) ? wanted : user.roles[0];
  if (canAccess(user, active, path)) return null;
  const home = defaultPage(active, user.department);
  return home === path ? null : home;
}
