import type { ReactNode } from "react";
import { myCustomerNotifications, readCustomerNotifications } from "@/app/(portal)/portal/notification-actions";
import { AppShell, type SideItem } from "@/components/ui/AppShell";
import { PORTAL_ICON } from "@/components/ui/nav-icons";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { PORTAL_TABS } from "@/lib/domain/nav";
import type { SignalId } from "@/lib/realtime/signal";

/** Menu sections: the customer's requests first, then reference pages. */
const SECTION: Record<string, string> = { mockup: "Requests", price: "Info" };

/**
 * Customer portal frame (owner 2026-10-27: a proper sidebar like the staff one, on every screen size): club card
 * (the club with the person's name under it; Settings in the menu), "+ New mockup request", Requests / Info menu with "waiting for you" badges, Log out, and the bell.
 */
export function PortalShell({ name, contactName, email, signalId, waiting, children }: {
  /** The club / company; `contactName` the person using the account, shown under it (owner 2026-11-17). */
  name: string; contactName: string; email: string; signalId: SignalId;
  /** Requests waiting for the customer (approval or a reply), per menu tab. */
  waiting: { mockup?: number; order?: number; sample?: number };
  children: ReactNode;
}) {
  const items: SideItem[] = PORTAL_TABS.map((t) => ({
    href: `/portal/${t.tab}`, label: t.label, icon: PORTAL_ICON[t.tab], prefix: true, section: SECTION[t.tab],
    count: t.tab === "mockup" ? waiting.mockup : t.tab === "order" ? waiting.order : t.tab === "sample" ? waiting.sample : undefined,
  }));
  return (
    <AppShell
      brand={{ title: "J&S Portal", subtitle: "Mockups & orders" }}
      user={{ name, line: contactName || email }}
      action={{ href: "/portal/mockup/new", label: "New mockup request" }}
      items={items}
      logoutTo="/login"
      surface
      // Like the staff pages (owner 2026-11-06): a bar at the top with the page's name and the bell.
      topBar
      // The list's search up in the fixed top bar on computers and tablets (owner 2026-12-12: it scrolled away).
      topSearch
      top={<NotificationBell list={myCustomerNotifications} read={readCustomerNotifications} signalId={signalId} />}
    >
      {children}
    </AppShell>
  );
}
