import type { Department, Role } from "@/lib/domain/roles";
import { inboxCfEntries, inboxHasConfirmations, inboxShortfalls, listFilter, sfFilter } from "./lists";
import { changeRequestCount, tpChangeRequestCount } from "./customer-approvals";
import { countRequests } from "./queries";
import { countShortfalls } from "./shortfalls";
import { countConfirmations } from "./confirmations";
import { countToPhotograph } from "./shipments";

/**
 * The work waiting on one staff page: its sidebar count, and the same number on Admin's Overview (owner 2026-11-21:
 * one rule, so the two never differ).
 */
export async function pageCount(role: Role, department: Department | null, userId: string, page: string): Promise<number> {
  // Shipment Pictures (owner 2026-11-23): the shipments still waiting for their pictures.
  if (role === "shipment_photos") return page === "queue" ? countToPhotograph() : 0;
  // Admin's Production → Shipment Pictures (owner 2026-11-24): the same number.
  if (role === "admin" && page === "production/shipment-pictures") return countToPhotograph();
  // Billing (owner 2026-12-10): customers' payment proofs to check.
  if (page === "billing") return role === "admin" ? (await import("@/lib/billing/queries")).proofsToCheck() : 0;
  if (page === "after-approval") return (await changeRequestCount()) + (await tpChangeRequestCount());
  // Spec 016: the confirmations waiting on me (a designer: still open on their orders).
  if (page === "confirmations") return countConfirmations({ role, department, userId });
  const sf = sfFilter(role, department, userId, page);
  if (sf) return countShortfalls(sf);
  const f = listFilter(role, department, userId, page);
  // An Inbox with a Shortfall chip counts its shortfalls too (owner 2026-11-18).
  const isf = inboxShortfalls(role, department, userId, page);
  // And an Inbox with the Confirmations list counts the ones with me (owner 2026-11-21: Admin's Inbox showed none).
  const icf = inboxHasConfirmations(role, department, page) ? countConfirmations({ role, department, userId }) : 0;
  // And the confirmation entries to check (owner 2026-11-21): the Checker's Inbox, a designer's To check.
  const cfe = inboxCfEntries(role, department, userId, page);
  const parts = await Promise.all([f ? countRequests(f) : 0, isf ? countShortfalls(isf.filter) : 0, icf, cfe ? countShortfalls(cfe.filter) : 0]);
  return parts.reduce((a, b) => a + Number(b), 0);
}

/** Admin's Overview tiles (owner 2026-11-21): live counts, each opening the page that lists them. */
export async function overviewTiles(userId: string) {
  const [inbox, mockup, filing, customers, production, done] = await Promise.all([
    pageCount("admin", null, userId, "inbox"),
    // With the Mockup team: at its Incharge or a designer.
    countRequests({ type: "mockup", at: ["incharge", "designer"] }),
    // With the Filing team: Incharge, designers, Checker, Camera (test print photos).
    countRequests({ type: "order", at: ["incharge", "designer", "checker", "camera"] }),
    pageCount("admin", null, userId, "with-customers"),
    pageCount("admin", null, userId, "production"),
    // Dispatched orders.
    countRequests({ type: "order", at: ["done"] }),
  ]);
  return [
    { label: "Inbox", value: inbox, note: "Needs your action", href: "/app/inbox" },
    { label: "Mockup team", value: mockup, note: "Incharge + designers", href: "/app/mockups" },
    { label: "Filing team", value: filing, note: "Incharge + designers", href: "/app/orders" },
    { label: "With customers", value: customers, href: "/app/with-customers" },
    { label: "In production", value: production, href: "/app/production" },
    { label: "Done", value: done, note: "Orders dispatched", href: "/app/orders" },
  ];
}
