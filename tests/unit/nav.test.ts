import { describe, expect, it } from "vitest";
import { defaultPage, navFor, navForUser, PORTAL_TABS, roleOnPage } from "@/lib/domain/nav";

const labels = (...a: Parameters<typeof navFor>) => navFor(...a).map((n) => n.label);

describe("navFor", () => {
  it("admin sidebar: prototype items with Administration under Overview", () => {
    expect(labels("admin", null)).toEqual([
      "Overview", "Administration", "Inbox", "Mockups", "All Orders", "Samples", "Shortfalls", "Confirmations", "With customers", "After approval", "Production",
      "Printing", "Transfer", "Cutting", "Receiving", "Stitching", "Finishing", "Packed", "Shipment", "Shipment Pictures", "Billing", "Reports",
    ]);
    expect(navFor("admin", null).filter((n) => n.sub)).toHaveLength(9);
  });

  it("incharge sidebars differ by department", () => {
    expect(labels("incharge", "mockup")).toEqual(["Inbox", "Designers", "All mockup work"]);
    expect(labels("incharge", "filing")).toEqual(["Inbox", "Designers", "Confirmations", "All filing work"]);
  });

  it("designer sidebars differ by department", () => {
    expect(labels("designer", "mockup")).toEqual(["My tasks", "Submitted by me"]);
    expect(labels("designer", "filing")).toEqual(["My tasks", "Confirmations", "To check", "Submitted by me"]);
  });

  it("Confirmations once for a Filing Incharge who designs (spec 016)", () => {
    expect(navForUser(["incharge", "designer"], "filing", "incharge").filter((n) => n.page === "confirmations")).toHaveLength(1);
  });

  it("Shipment has its Shipments page only (owner 2026-11-17); the other stages have shortfalls as a queue tab", () => {
    expect(labels("shipment", null)).toEqual(["Shipments"]);
    expect(labels("stitching", null)).toEqual(["Stitching queue", "Completed"]);
  });
  it("Printing, Transfer and Cutting have shortfalls as a queue tab, not a sidebar item (owner 2026-11-11)", () => {
    expect(labels("cutting", null)).toEqual(["Cutting queue", "Completed"]);
    expect(labels("printing", null)).toEqual(["Printing queue", "Completed"]);
  });
});

describe("defaultPage", () => {
  it("is the first sidebar item", () => {
    expect(defaultPage("admin", null)).toBe("/app/overview");
    expect(defaultPage("incharge", "filing")).toBe("/app/queue");
    expect(defaultPage("designer", "mockup")).toBe("/app/tasks");
    expect(defaultPage("stitching", null)).toBe("/app/queue");
    expect(defaultPage("customer", null)).toBe("/portal/status");
  });
});

it("portal has its tabs in order, Order status first (owner 2026-11-16)", () => {
  expect(PORTAL_TABS.map((t) => t.label)).toEqual([
    "Order status", "Mockup request", "Order request", "Sample request", "Price list", "Sizing specs", "Invoices", "Terms & conditions", "Settings",
  ]);
});

describe("Incharge + Designer", () => {
  it("one sidebar: incharge pages, then My design work", async () => {
    const { navForUser } = await import("@/lib/domain/nav");
    const items = navForUser(["incharge", "designer"], "mockup", "incharge");
    expect(items.map((n) => n.label)).toEqual(["Inbox", "Designers", "All mockup work", "My tasks", "Submitted by me"]);
    expect(items.find((n) => n.section)?.page).toBe("tasks");
    expect(navForUser(["incharge", "designer"], "filing", "designer").map((n) => n.page)).toContain("to-check");
    expect(navForUser(["incharge", "designer"], "filing", "designer").map((n) => n.page)).not.toContain("shortfall-fixes");
  });
  it("single roles keep their own sidebar", async () => {
    const { navForUser } = await import("@/lib/domain/nav");
    expect(navForUser(["incharge"], "mockup", "incharge").map((n) => n.page)).toEqual(["queue", "designers", "all"]);
    expect(navForUser(["admin"], null, "admin")).toEqual(navFor("admin", null));
  });
  it("the page decides the hat", async () => {
    const { pageRole, isInchargeDesigner } = await import("@/lib/domain/nav");
    expect(pageRole("tasks")).toBe("designer");
    expect(pageRole("submitted")).toBe("designer");
    expect(pageRole("shortfall-fixes")).toBe("designer");
    expect(pageRole("queue")).toBe("incharge");
    expect(pageRole("all")).toBe("incharge");
    expect(isInchargeDesigner(["incharge", "designer"])).toBe(true);
    expect(isInchargeDesigner(["incharge"])).toBe(false);
  });
});

describe("roleOnPage (offline saving reads each page in its own hat, owner 2026-12-03)", () => {
  const both = ["incharge", "designer"] as const;
  it("Incharge + Designer: design pages and their lists as Designer, the rest as Incharge, whatever page is open", () => {
    for (const page of ["tasks", "to-check", "submitted", "shortfall-fixes", "shortfalls-check", "confirmations-check"]) {
      expect(roleOnPage(both, "incharge", page)).toBe("designer");
    }
    for (const page of ["queue", "designers", "all", "confirmations", "shortfalls"]) expect(roleOnPage(both, "designer", page)).toBe("incharge");
  });
  it("everyone else keeps the active role", () => {
    expect(roleOnPage(["incharge"], "incharge", "tasks")).toBe("incharge");
    expect(roleOnPage(["designer"], "designer", "queue")).toBe("designer");
    expect(roleOnPage(["admin"], "admin", "production/cutting")).toBe("admin");
    expect(roleOnPage(["cutting"], "cutting", "queue")).toBe("cutting");
  });
});

describe("Packed (owner 2026-12-03: nothing is ever completed there)", () => {
  it("has its queue only, no Completed", () => {
    expect(navFor("packing", null).map((n) => n.page)).toEqual(["queue"]);
    expect(navFor("cutting", null).map((n) => n.page)).toEqual(["queue", "completed"]);
  });
});
