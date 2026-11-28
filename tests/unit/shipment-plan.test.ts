import { describe, expect, it } from "vitest";
import { approvalLabel, approvedBy, daysBetween, pendingKg, pickPlan, planSection, type PlanApproval, type PlanCustomer, type PlanOrder } from "@/lib/domain/shipment-plan";
import { shipmentPlanPdf } from "@/lib/reports/shipment-plan-pdf";
import { planCells, PLAN_HEADERS, shipmentPlanWorkbook } from "@/lib/reports/shipment-plan-excel";

const none: PlanApproval = { testPrint: "none", tpOn: null, confirmedOn: null, openConfirmation: false };
const TODAY = "2026-11-28";

describe("shipment plan sections", () => {
  it("counts days between dates", () => {
    expect(daysBetween("2026-11-28", "2026-12-07")).toBe(9);
    expect(daysBetween("2026-11-28", "2026-11-21")).toBe(-7);
  });
  it("rush first, even with a near deadline", () => {
    expect(planSection({ rush: true, deadline: "2026-11-29" }, null, TODAY)).toBe("rush");
  });
  it("dispatch deadline within 3 days (or past) is Deadline; 4 days is not", () => {
    expect(planSection({ rush: false, deadline: "2026-12-01" }, null, TODAY)).toBe("deadline");
    expect(planSection({ rush: false, deadline: "2026-11-20" }, null, TODAY)).toBe("deadline");
    expect(planSection({ rush: false, deadline: "2026-12-02" }, null, TODAY)).toBe("remaining");
  });
  it("1 week after approval: 7 days or more", () => {
    expect(planSection({ rush: false, deadline: null }, { by: "tp", on: "2026-11-21" }, TODAY)).toBe("approval");
    expect(planSection({ rush: false, deadline: null }, { by: "tp", on: "2026-11-22" }, TODAY)).toBe("remaining");
  });
  it("approval counts from the test print, else the confirmation, else the order date", () => {
    expect(approvedBy({ ...none, testPrint: "approved", tpOn: "2026-11-10" }, "2026-11-01")).toEqual({ by: "tp", on: "2026-11-10" });
    expect(approvedBy({ ...none, confirmedOn: "2026-11-12" }, "2026-11-01")).toEqual({ by: "confirmation", on: "2026-11-12" });
    expect(approvedBy({ ...none, testPrint: "approved", tpOn: "2026-11-10", confirmedOn: "2026-11-15" }, "2026-11-01")).toEqual({ by: "confirmation", on: "2026-11-15" });
    expect(approvedBy(none, "2026-11-01")).toEqual({ by: "order", on: "2026-11-01" });
  });
  it("not approved while the test print waits or a confirmation is open", () => {
    expect(approvedBy({ ...none, testPrint: "waiting" }, "2026-11-01")).toBeNull();
    expect(approvedBy({ ...none, openConfirmation: true }, "2026-11-01")).toBeNull();
  });
});

describe("shipment plan approval label", () => {
  const d = (x: string) => x;
  it("always says when, or why not yet", () => {
    expect(approvalLabel({ approved: { by: "tp", on: "15" }, onConfirmation: false }, d)).toBe("Test print approved 15");
    expect(approvalLabel({ approved: { by: "confirmation", on: "18" }, onConfirmation: false }, d, true)).toBe("Conf. 18");
    expect(approvalLabel({ approved: { by: "order", on: "20" }, onConfirmation: false }, d)).toBe("Order 20");
    expect(approvalLabel({ approved: null, onConfirmation: true }, d)).toBe("On confirmation");
    expect(approvalLabel({ approved: null, onConfirmation: false }, d)).toBe("Test print waiting");
  });
});

describe("shipment plan weight", () => {
  const kg = { S: 0.15, M: 0.18, L: 0.2 };
  it("each size's pieces × its weight (S = Small)", () => {
    expect(pendingKg([{ sizes: { Small: "10", M: 5 }, kg }], 15, 15)).toEqual({ kg: 2.4, missing: false, approx: false });
  });
  it("partly shipped: average per piece × pieces left", () => {
    expect(pendingKg([{ sizes: { S: "10", L: "10" }, kg }], 5, 20)).toEqual({ kg: 0.875, missing: false, approx: true });
  });
  it("a size with pieces and no weight, or no weights at all, is missing", () => {
    expect(pendingKg([{ sizes: { S: "1", XL: "1" }, kg }], 2, 2)).toMatchObject({ kg: null, missing: true });
    expect(pendingKg([{ sizes: { S: "1" }, kg: null }], 1, 1)).toMatchObject({ kg: null, missing: true });
  });
});

const order = (over: Partial<PlanOrder>): PlanOrder => ({
  id: "o1", code: "OR-1-1", customerId: "c1", customerName: "Dustin", orderDate: "2026-11-01T07:00:00.000Z", rush: false, deadline: null,
  type: "New Order", name: "Home kit", categories: "Baseball", products: "Jersey", style: "Crew Neck", fabric: "Polyzone 160 GSM",
  qty: 10, total: 10, balance: 0, dept: "Packed", deptQty: 10, children: [],
  section: "remaining", approved: { by: "order", on: "2026-11-01" }, onConfirmation: false, kg: 1.8, missing: false, approx: false, ...over,
});

describe("shipment plan report", () => {
  const customers: PlanCustomer[] = [
    { customerId: "c1", name: "Dustin", orders: [order({}), order({ id: "o2", code: "OR-2-1", section: "rush", kg: null, missing: true })] },
    { customerId: "c2", name: "Big Kid", orders: [order({ id: "o3", code: "OR-3-1", customerId: "c2", qty: 4, total: 10, balance: 4, kg: 0.7, approx: true })] },
  ];
  it("picked orders by customer, rush first, weight per customer and in all", () => {
    const r = pickPlan(customers, new Set(["o1", "o2", "o3"]));
    expect(r).toMatchObject({ count: 3, qty: 24, kg: 2.5, missing: 1 });
    expect(r.customers.map((c) => [c.name, c.kg, c.missing])).toEqual([["Dustin", 1.8, 1], ["Big Kid", 0.7, 0]]);
    expect(r.customers[0].orders.map((o) => o.code)).toEqual(["OR-2-1", "OR-1-1"]);
    expect(pickPlan(customers, new Set(["o3"])).customers.map((c) => c.name)).toEqual(["Big Kid"]);
  });
  it("cells line up with the headings", () => {
    const c = planCells(order({ approved: { by: "tp", on: "2026-11-10" }, approx: true, kg: 0.7 }));
    expect(c).toHaveLength(PLAN_HEADERS.length);
    expect(c[0]).toBe("Remaining");
    expect(c[4]).toBe("TP 10/11/2026");
    expect(c.at(-1)).toBe("~0.70");
  });
  it("builds the PDF and the Excel", async () => {
    const r = pickPlan(customers, new Set(["o1", "o2", "o3"]));
    const pdf = await shipmentPlanPdf(r, "2026-11-28T08:00:00.000Z");
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    const xlsx = await shipmentPlanWorkbook(r, "2026-11-28T08:00:00.000Z");
    expect(xlsx.subarray(0, 2).toString()).toBe("PK");
  });
});
