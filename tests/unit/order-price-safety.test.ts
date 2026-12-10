import { describe, expect, it } from "vitest";
import { OrderSubmit } from "@/lib/requests/schemas";

/**
 * Owner 2026-12-10: a customer must never set their own price ("$1 bill"). Prices come only from the server (the
 * customer's price list, read in estimateOrder). The order form's input has no price field, and any price-like field a
 * changed browser sends is dropped before the server reads the order.
 */
describe("order prices come from the server only", () => {
  const id = "00000000-0000-4000-8000-000000000001";
  const order = {
    id, kind: "new", rush: false, notes: "", termsAccepted: true,
    picks: [{
      code: "MR-00001",
      categories: [{ itemId: id, categoryName: "Jersey", fabric: "Poly", sheetNo: 1, price: 1, unit: 1, amount: 1 }],
      sheets: [{ no: 1, mode: "sheet", sheet: null }],
    }],
    // A changed browser adding its own prices:
    price: 1, totals: { USD: 100 }, estimate: { lines: [], totals: { USD: 100 } }, amount: 100,
  };

  it("drops every price a browser adds", () => {
    const p = OrderSubmit.safeParse(order);
    expect(p.success).toBe(true);
    const d = p.data as Record<string, unknown> & { picks: { categories: Record<string, unknown>[] }[] };
    for (const k of ["price", "totals", "estimate", "amount"]) expect(d).not.toHaveProperty(k);
    for (const k of ["price", "unit", "amount"]) expect(d.picks[0].categories[0]).not.toHaveProperty(k);
  });
});
