import { Suspense, type ReactNode } from "react";
import { AppShell, type SideItem } from "@/components/ui/AppShell";
import { staffIcon } from "@/components/ui/nav-icons";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { designerSignalId, inchargeSignalId, staffSignalId, type SignalId } from "@/lib/realtime/signal";
import { myNotifications, readNotifications } from "./notification-actions";
import { ToastProvider } from "@/components/ui/Toast";
import { requireStaff } from "@/lib/auth/guards";
import { ADMIN_SECTIONS, isInchargeDesigner, navForUser, pageRole } from "@/lib/domain/nav";
import { COUNTED_PAGES, sfFilter } from "@/lib/requests/lists";
import { pageCount } from "@/lib/requests/page-counts";
import { roleName } from "@/lib/domain/roles";
import { listDepartments } from "@/lib/admin/queries";
import { OfflineProvider } from "@/components/offline/OfflineProvider";
import { OfflineSession } from "@/components/offline/OfflineSession";
import { SyncButton } from "@/components/offline/SyncButton";

async function StaffFrame({ children }: { children: ReactNode }) {
  const { user, activeRole } = await requireStaff();
  const both = isInchargeDesigner(user.roles);
  const items = navForUser(user.roles, user.department, activeRole);
  // An Incharge + Designer counts each page as the role that page belongs to.
  const roleOf = (page: string) => (both ? pageRole(page) : activeRole);
  const counted = items.filter((n) => COUNTED_PAGES.has(n.page) || sfFilter(roleOf(n.page), user.department, user.id, n.page));
  const counts = Object.fromEntries(await Promise.all(counted.map(async (n) =>
    [n.page, await pageCount(roleOf(n.page), user.department, user.id, n.page)] as const)));
  // Bell signals: Admin; the department's Incharge; the designer's own (an Incharge who designs listens to both).
  const dept = user.department;
  const signals: SignalId[] = activeRole === "admin" ? ["admin"] : activeRole === "checker" ? ["checker"] : activeRole === "camera" ? ["camera"]
    : dept && (activeRole === "incharge" || activeRole === "designer")
      ? [...(user.roles.includes("incharge") ? [inchargeSignalId(dept)] : []), ...(user.roles.includes("designer") ? [designerSignalId(user.id)] : [])]
      : [];
  // Departments ▾ (owner 2026-11-14): Admin's active departments, from Administration → Departments.
  const depts = activeRole === "admin" ? (await listDepartments()).filter((d) => d.active) : [];
  // Owner 2026-12-11: an Admin with Administration is "Super Admin"; one without it has Product ▾ in its place.
  const superAdmin = activeRole === "admin" && user.superAdmin;
  const productOnly = activeRole === "admin" && !user.superAdmin;
  const roleLabel = both ? `${roleName("incharge", user.department)} + Designer` : superAdmin ? "Super Admin" : roleName(activeRole, user.department);
  const productItems: SideItem[] = ADMIN_SECTIONS.filter((x) => "product" in x).map((x) => ({ href: `/app/administration/${x.section}`, label: x.label }));
  // The bell sits on the page heading's row (top right), not on a row of its own above it (owner 2026-10-27).
  const bell = signals.length > 0 ? (
    <NotificationBell list={myNotifications} read={readNotifications} signalId={signals} staff showCustomer
      footer={activeRole === "admin" ? { href: "/app/inbox", label: "Open Inbox" } : user.roles.includes("incharge") || activeRole === "checker" || activeRole === "camera" ? { href: "/app/queue", label: "Open Inbox" } : undefined} />
  ) : undefined;
  return (
    // Spec 019: the menu pages are passed as one string, so the session effect does not restart on every render.
    // Offline saving listens on this account's own signal only (owner 2026-12-04): a change rings just the accounts it
    // shows to (ringStaff), so the other staff devices ask the server nothing.
    <OfflineSession userId={user.id} admin={activeRole === "admin"} pages={items.map((n) => `/app/${n.page}`).join("|")}
      signals={staffSignalId(user.id)}>
    <AppShell
      brand={{ title: "J&S Staff", subtitle: "Production status" }}
      user={{ name: user.name, line: roleLabel }}
      items={items.filter((n) => !(productOnly && n.page === "billing")).map((n): SideItem => (productOnly && n.page === "administration" ? {
        href: productItems[0].href, label: "Product", icon: staffIcon(n.page), children: productItems, group: true,
      } : {
        href: `/app/${n.page}`, label: n.label, icon: staffIcon(n.page), count: counts[n.page] || undefined,
        sub: n.sub, section: n.section, prefix: n.page === "administration", group: n.page === "administration" || undefined,
        // Administration ▾: its sections in groups; Departments ▾: its own page lists them all, then each one (owner 2026-11-14).
        // Product ▾ (owner 2026-12-11): a group (its name opens or closes the list) of Catalog, Sizes, Customer Size Specs, Fabrics, Panel Width & Height, Ready Garment Weight.
        children: n.page === "administration" ? ADMIN_SECTIONS.flatMap((s, i): SideItem[] => {
          const one = { href: `/app/administration/${s.section}`, label: s.label, section: "group" in s ? s.group : undefined };
          if (!("product" in s)) {
            // Employees ▾ (owner 2026-12-11): a group too; "Departments" opens its own page (the departments list).
            return [s.section === "departments"
              ? { ...one, group: true, children: [{ href: one.href, label: "Departments", plain: true },
                ...depts.map((d) => ({ href: `/app/administration/departments?dept=${d.key}`, label: d.name }))] }
              : one];
          }
          const inProduct = ADMIN_SECTIONS.filter((x) => "product" in x);
          return ADMIN_SECTIONS.findIndex((x) => "product" in x) === i
            ? [{ href: one.href, label: "Product", group: true, children: inProduct.map((x) => ({ href: `/app/administration/${x.section}`, label: x.label })) }]
            : [];
        }) : undefined,
      }))}
      logoutTo="/staff/login"
      // Spec 019: the Sync button for every staff account, beside the bell (stage accounts have no bell).
      top={<div className="flex items-center gap-2"><SyncButton />{bell}</div>}
      topBar
      topSearch
      // White pages like the EuropeanSports app; lists sit on the page without a box (owner 2026-10-29).
      surface
      // Owner 2026-12-09: 12px left and right of the white page (customer pages keep 22px).
      sidePad="12px"
    >
      {children}
    </AppShell>
    </OfflineSession>
  );
}

export default function StaffLayout({ children }: LayoutProps<"/app">) {
  return (
    <OfflineProvider>
      <ToastProvider>
        <Suspense fallback={<div className="min-h-screen bg-bg" />}>
          <StaffFrame>{children}</StaffFrame>
        </Suspense>
      </ToastProvider>
    </OfflineProvider>
  );
}
