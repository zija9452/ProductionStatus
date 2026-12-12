import { STAGES, STAGE_NAME, type Department, type Role } from "./roles";

export type NavItem = {
  /** Path segment under /app, e.g. "inbox" or "production/cutting". */
  page: string;
  label: string;
  title: string;
  subtitle?: string;
  empty: string;
  /** Indented production stage sub-item (prototype `.sub`). */
  sub?: boolean;
  /** Small heading shown above this item (Incharge + Designer: "My design work"). */
  section?: string;
};

/** Spec 016: the Filing Designer asks, the Filing Incharge and Admin answer (their own page, owner 2026-11-19). */
const CONFIRMATIONS: NavItem = { page: "confirmations", label: "Confirmations", title: "Confirmations", subtitle: "Questions on orders, passed step by step, and their answers", empty: "No confirmations yet." };

const ADMIN: NavItem[] = [
  { page: "overview", label: "Overview", title: "Overview", subtitle: "Everything across the business", empty: "Nothing to show yet." },
  { page: "administration", label: "Administration", title: "Administration", subtitle: "Accounts, categories and settings", empty: "Nothing here yet." },
  { page: "inbox", label: "Inbox", title: "Inbox", empty: "Your inbox is empty." },
  { page: "mockups", label: "Mockups", title: "All mockups", empty: "No mockups." },
  { page: "orders", label: "All Orders", title: "All Orders", empty: "No orders." },
  // Spec 020 (owner 2026-12-12): sample requests SR-…, under All Orders.
  { page: "samples", label: "Samples", title: "Samples", subtitle: "Sample requests, their design and production", empty: "No samples yet." },
  { page: "shortfalls", label: "Shortfalls", title: "Shortfalls", subtitle: "Every reworked piece, whose mistake it was, and where it is now", empty: "No shortfalls yet." },
  // Spec 016 (owner 2026-11-19): confirmations on their own page, created and answered there.
  CONFIRMATIONS,
  // Owner 2026-11-03: also where Admin records a customer's phone / WhatsApp answer (not in the side panel).
  { page: "with-customers", label: "With customers", title: "With customers", subtitle: "Waiting for approval or a reply · record what a customer said by phone or WhatsApp", empty: "Nothing waiting on customers." },
  // Owner 2026-11-05: customers' change requests on approved articles, on their own page with a count.
  { page: "after-approval", label: "After approval", title: "After approval changes", subtitle: "Customers asking to change an approved article · the approval stays until you reopen it", empty: "No change requests right now." },
  { page: "production", label: "Production", title: "Production", subtitle: "All stages at a glance", empty: "Nothing in production." },
  ...STAGES.map((s) => ({
    page: `production/${s}`,
    label: STAGE_NAME[s],
    title: STAGE_NAME[s],
    subtitle: "Production stage",
    empty: `Nothing in ${STAGE_NAME[s]} right now.`,
    sub: true,
  })),
  // Shipment Pictures (owner 2026-11-24): under Shipment like the other stages, the same list as that user sees.
  { page: "production/shipment-pictures", label: "Shipment Pictures", title: "Shipment Pictures", subtitle: "Add the shipment pictures and box images, then save", empty: "No shipment waiting for pictures.", sub: true },
  // Billing (owner 2026-12-10): invoices, orders not invoiced yet and payments; "+ New invoice".
  { page: "billing", label: "Billing", title: "Billing", subtitle: "Invoices, orders not invoiced yet and payments", empty: "No invoices yet." },
  // Reports (owner 2026-11-21): Generate report → the PDF viewer or the Excel.
  { page: "reports", label: "Reports", title: "Reports", empty: "No reports." },
];

function incharge(department: Department): NavItem[] {
  const work = department === "filing" ? "All filing work" : "All mockup work";
  return [
    { page: "queue", label: "Inbox", title: "Inbox", subtitle: "Assign new work, review designer submissions", empty: "Your inbox is empty." },
    // Design shortfalls are a chip on the Filing Incharge's Inbox (owner 2026-11-18), not their own page.
    { page: "designers", label: "Designers", title: "Designers", empty: "No work with designers." },
    ...(department === "filing" ? [CONFIRMATIONS] : []),
    { page: "all", label: work, title: work, empty: "None." },
  ];
}

function designer(department: Department): NavItem[] {
  return [
    { page: "tasks", label: "My tasks", title: "My tasks", empty: "No tasks for you right now." },
    ...(department === "filing" ? [CONFIRMATIONS] : []),
    ...(department === "filing"
      // Shortfall fixes are a chip on My tasks (owner 2026-11-18), not their own page.
      ? [// Another designer's files sent to them to check (owner 2026-11-07: the Checker is off).
        { page: "to-check", label: "To check", title: "To check", subtitle: "A designer sent you their files to check, then send them to the Filing Incharge", empty: "Nothing to check." }]
      : []),
    { page: "submitted", label: "Submitted by me", title: "Submitted by me", empty: "Nothing submitted yet." },
  ];
}

/** Sidebar items for the active role, in prototype order. The first item is the default page. */
export function navFor(role: Role, department: Department | null): NavItem[] {
  if (role === "admin") return ADMIN;
  if (role === "incharge") return incharge(department ?? "mockup");
  if (role === "designer") return designer(department ?? "mockup");
  if (role === "customer") return [];
  // Filing Checker (owner 2026-11-07): the designers' order files to check, then what they checked.
  // No "All filing work" (owner 2026-12-05): the Checker sees only what they check.
  if (role === "checker") {
    return [
      { page: "queue", label: "Inbox", title: "Inbox", subtitle: "Check the designers' files, then send them to the Filing Incharge", empty: "Nothing to check right now." },
      { page: "checked", label: "Checked by me", title: "Checked by me", empty: "Nothing checked yet." },
    ];
  }
  // Camera (owner 2026-11-11): on a phone, the printed test prints to photograph, then what it sent.
  if (role === "camera") {
    return [
      { page: "queue", label: "Test prints", title: "Test prints", subtitle: "Take photos of the printed sample and save them", empty: "No test print to photograph." },
      { page: "sent", label: "Saved photos", title: "Saved photos", empty: "No photos saved yet." },
    ];
  }
  // Shipment (owner 2026-11-17): its shipments, each a box with a tracking number; "+ Shipment" adds one.
  if (role === "shipment") return [{ page: "queue", label: "Shipments", title: "Shipments", empty: "No shipments yet." }];
  // Shipment Pictures (owner 2026-11-23): saved shipments still without pictures; once saved they move to Saved pictures.
  if (role === "shipment_photos") {
    return [
      { page: "queue", label: "To photograph", title: "To photograph", subtitle: "Add the shipment pictures and box images, then save", empty: "No shipment waiting for pictures." },
      { page: "saved", label: "Saved pictures", title: "Saved pictures", empty: "No pictures saved yet." },
    ];
  }
  const name = STAGE_NAME[role];
  // Printing, Transfer and Cutting (owner 2026-11-11): shortfalls are a tab on the queue, not a sidebar item.
  return [
    // Packing sends nothing on (owner 2026-11-17: Shipment takes packed orders), so no "Complete a job…" line there.
    { page: "queue", label: `${name} queue`, title: `${name} queue`, ...(role === "packing" ? {} : { subtitle: "Complete a job to send it to the next stage" }), empty: "Queue is empty." },
    // Packed has no Completed (owner 2026-12-03): Packing sends nothing on, so nothing ever arrived there.
    ...(role === "packing" ? [] : [{ page: "completed", label: "Completed", title: "Completed", empty: "Nothing completed yet." }]),
  ];
}

/** Incharge who also designs (the only double role): one sidebar, the page decides which hat they wear. */
export const isInchargeDesigner = (roles: readonly Role[]) => roles.includes("incharge") && roles.includes("designer");

const DESIGNER_PAGES = new Set(["tasks", "shortfall-fixes", "submitted", "to-check"]);
/** The design pages (read-only view). */
export const DESIGNER_PAGE_SET: ReadonlySet<string> = DESIGNER_PAGES;
/** Shortfall lists inside "To check" (sfFilter keys): the Designer's; the Incharge has none by these names. */
const DESIGNER_LISTS = new Set(["shortfalls-check", "confirmations-check"]);

/** Role an Incharge + Designer acts as on `/app/<page>`: their own design pages → designer, everything else → incharge. */
export const pageRole = (page: string): Role => (DESIGNER_PAGES.has(page) ? "designer" : "incharge");

/**
 * The role a user acts as on `page`, whatever page is open now. Background offline saving (spec 019) reads every menu
 * page from one open page, so an Incharge + Designer's "My tasks" must be read as Designer even while the Inbox
 * (Incharge) is open (owner 2026-12-03). Everyone else: their active role.
 */
export const roleOnPage = (roles: readonly Role[], activeRole: Role, page: string): Role =>
  !isInchargeDesigner(roles) ? activeRole : DESIGNER_LISTS.has(page) ? "designer" : pageRole(page.split("/")[0]);

/** Sidebar for a user: Incharge + Designer gets the incharge pages, then "My design work". Others: the active role's items. */
export function navForUser(roles: readonly Role[], department: Department | null, activeRole: Role): NavItem[] {
  if (!isInchargeDesigner(roles)) return navFor(activeRole, department);
  const d = department ?? "mockup";
  // A page both have (Confirmations) is listed once, with the Incharge's pages.
  const inch = incharge(d);
  return [...inch, ...designer(d).filter((n) => !inch.some((x) => x.page === n.page)).map((n, i) => (i === 0 ? { ...n, section: "My design work" } : n))];
}

export function defaultPage(role: Role, department: Department | null): string {
  return role === "customer" ? "/portal/status" : `/app/${navFor(role, department)[0].page}`;
}

/** Administration sub-pages (Admin only), in tab order. */
// In the sidebar under Administration ▾ (owner 2026-11-14), in groups: `group` starts one (small heading).
export const ADMIN_SECTIONS = [
  // Clearer groups (owner 2026-11-18): people, what is sold, the dropdown lists the forms use, and settings. URLs stay.
  { section: "users", label: "Users", group: "People" },
  { section: "customers", label: "Customers" },
  // Employees ▾ (owner 2026-11-14 "Departments"; named for what it holds, 2026-11-18): all departments, then each one
  // with its workers.
  { section: "departments", label: "Employees" },
  // Product ▾ (owner 2026-12-11: no "Catalog" heading): Catalog (category → product → style with its panels and
  // files), Sizes (one list for every style), Customer Size Specs, Fabrics, Panel Width & Height and Ready Garment Weight (a ready piece's
  // weight per style and size, for planning shipments). `product`: in the sidebar under Product ▾.
  { section: "catalog", label: "Catalog", product: true },
  { section: "sizes", label: "Sizes", product: true },
  // A customer's own size specs per style (owner 2026-12-11), the same as Customers → the customer → Catalog.
  { section: "size-specs", label: "Customer Size Specs", product: true },
  { section: "fabrics", label: "Fabrics", product: true },
  { section: "width-height", label: "Panel Width & Height", product: true },
  { section: "garment-weight", label: "Ready Garment Weight", product: true },
  // The choices the work forms offer (not departments, owner 2026-11-18).
  { section: "printing", label: "Printing options", group: "Dropdown lists" },
  { section: "transfer", label: "Transfer options" },
  { section: "machines", label: "Machines" },
  // Courier companies for Shipment (owner 2026-11-17).
  { section: "couriers", label: "Couriers" },
  // Ready reasons for each mistake department, picked in the shortfall form (owner 2026-11-18).
  { section: "shortfall-reasons", label: "Shortfall reasons" },
  // Ready instructions the designer picks on the artwork (owner 2026-11-16).
  { section: "instructions", label: "Instructions" },
  { section: "terms", label: "Terms", group: "Settings" },
  // The print-files folder PIN (owner 2026-11-16).
  { section: "settings", label: "Folder PIN" },
] as const;
export type AdminSection = (typeof ADMIN_SECTIONS)[number]["section"];
/** Product ▾'s pages: the only part of Administration an Admin who is not Super Admin has (owner 2026-12-11). */
export const PRODUCT_SECTIONS: readonly string[] = ADMIN_SECTIONS.filter((s) => "product" in s).map((s) => s.section);

/** The old Administration addresses (before 2026-11-24): they open Catalog. */
export const OLD_CATALOG_SECTIONS: readonly string[] = ["categories", "products", "styles"];

/** Tabs on one customer's page in Administration → Customers → <customer>. */
export const CUSTOMER_TABS = [
  { tab: "details", label: "Details" },
  // Spec 017 (owner 2026-12-08): the global styles and fabrics, each switched on for this customer; the customer's
  // own size specs go on a style here. Width & Height and Ready Garment Weight are on Admin's global tabs.
  { tab: "catalog", label: "Catalog" },
  { tab: "fabrics", label: "Fabrics" },
  { tab: "price-list", label: "Price list" },
  // Owner 2026-12-09: the customer's rush charge, per piece: flat ($ or Rs) or a percent of the item's price.
  { tab: "rush", label: "Rush Charges" },
  // Owner 2026-12-10: this customer's invoices, orders not invoiced yet, payments and opening balance; before Terms (2026-12-11).
  { tab: "billing", label: "Billing" },
  { tab: "terms", label: "Terms" },
] as const;
export type CustomerTab = (typeof CUSTOMER_TABS)[number]["tab"];

/** Customer portal tabs, prototype order. */
export const PORTAL_TABS = [
  // Order status first (owner 2026-11-16): it is the page a customer lands on.
  { tab: "status", label: "Order status" },
  { tab: "mockup", label: "Mockup request" },
  { tab: "order", label: "Order request" },
  // Spec 020 (owner 2026-12-12): under Order request.
  { tab: "sample", label: "Sample request" },
  { tab: "price", label: "Price list" },
  { tab: "sizing", label: "Sizing specs" },
  { tab: "invoices", label: "Invoices" },
  { tab: "terms", label: "Terms & conditions" },
  // The customer's own details (owner 2026-11-17: a page, not an Edit profile button in the sidebar).
  { tab: "settings", label: "Settings" },
] as const;
