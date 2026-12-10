import { describe, expect, it } from "vitest";
import { balanceDue, draftLines, lineOrder, formatInvoiceCode, invoiceStatus, invoiceTotal, type BillOrder } from "@/lib/domain/invoice";

const order: BillOrder = {
  orderCode: "OR-00001",
  lines: [
    { part: "OR-00001-1", label: "Basketball · Jersey · Round Neck", fabric: "Poly", pieces: 12, currency: "USD", amount: 0,
      sizes: [{ size: "M", qty: 10, unit: 1300 }, { size: "2XL", qty: 2, unit: 1500 }] },
    { part: "OR-00001-2", label: "Basketball · Shorts · Plain", fabric: "Mesh", pieces: 8, currency: "USD", amount: 0,
      sizes: [{ size: "M", qty: 6, unit: 1000 }, { size: "XXL", qty: 2, unit: 1200 }] },
  ],
  rush: [{ label: "Rush charge · $1.00 per piece × 20", currency: "USD", amount: 2000 }],
};

describe("invoice rules", () => {
  it("codes, totals, balance", () => {
    expect(formatInvoiceCode(1)).toBe("INV-00001");
    expect(invoiceTotal([{ qty: 2, unit: 500 }, { qty: 1, unit: -300 }])).toBe(700);
    expect(balanceDue(1000, 300, 200)).toBe(500);
    expect(balanceDue(1000, 800, 500)).toBe(0);
  });
  it("status: paid, partly, unpaid (advance counts as paid)", () => {
    expect(invoiceStatus(1000, 0, 1000)).toBe("paid");
    expect(invoiceStatus(1000, 400, 600)).toBe("paid");
    expect(invoiceStatus(1000, 200, 0)).toBe("partly");
    expect(invoiceStatus(1000, 0, 200)).toBe("partly");
    expect(invoiceStatus(1000, 0, 0)).toBe("unpaid");
  });
  it("no kit: every part at its single prices, grouped by price, plus rush", () => {
    const l = draftLines([order], [], "USD");
    expect(l.map((x) => [x.kind, x.qty, x.unit])).toEqual([["item", 10, 1300], ["item", 2, 1500], ["item", 6, 1000], ["item", 2, 1200], ["rush", 1, 2000]]);
  });
  it("paired kit: the smaller qty per size as kits (Oversize kit price for 2XL), the rest single", () => {
    const l = draftLines([order], [{ a: "OR-00001-1", b: "OR-00001-2", label: "Jersey + Shorts", price: { currency: "USD", price: 2000, sizePrices: [{ size: "2XL", price: 2400 }] } }], "USD");
    expect(l.filter((x) => x.kind === "kit").map((x) => [x.qty, x.unit])).toEqual([[6, 2000], [2, 2400]]);
    expect(l.filter((x) => x.kind === "item").map((x) => [x.description.slice(0, 10), x.qty, x.unit])).toEqual([["OR-00001-1", 4, 1300]]);
  });
  it("a kit with no kit price leaves both single; other currencies are left out", () => {
    expect(draftLines([order], [{ a: "OR-00001-1", b: "OR-00001-2", label: "x", price: null }], "USD").filter((x) => x.kind === "kit")).toEqual([]);
    expect(draftLines([order], [], "PKR").filter((x) => x.kind !== "item")).toEqual([]);
  });
  it("order column: part code, order code, or the line's own order", () => {
    expect(lineOrder({ description: "OR-00002-1 · Basketball · Jersey · S, M", orderCode: "OR-00002" })).toEqual({ order: "OR-00002-1", text: "Basketball · Jersey · S, M" });
    expect(lineOrder({ description: "OR-00002 · Rush charge", orderCode: "OR-00002" })).toEqual({ order: "OR-00002", text: "Rush charge" });
    expect(lineOrder({ description: "Kit · Jersey + Shorts (OR-00002-1 + OR-00002-2) · L", orderCode: "OR-00002" }).order).toBe("OR-00002");
  });
  it("lines by order number: OR-00001 before OR-00002; kits, then articles -1, -2, then rush", () => {
    const two: BillOrder = { ...order, orderCode: "OR-00002", rush: [],
      lines: order.lines.map((l) => ({ ...l, part: l.part!.replace("OR-00001", "OR-00002") })) };
    const one: BillOrder = { ...order, rush: [] };
    const l = draftLines([two, one], [{ a: "OR-00002-1", b: "OR-00002-2", label: "Kit", price: { currency: "USD", price: 2000, sizePrices: [] } }], "USD");
    expect(l.map((x) => [x.orderCode, x.kind])).toEqual([
      ["OR-00001", "item"], ["OR-00001", "item"], ["OR-00001", "item"], ["OR-00001", "item"],
      ["OR-00002", "kit"], ["OR-00002", "item"],
    ]);
    expect(l.slice(0, 4).map((x) => x.description.slice(0, 10))).toEqual(["OR-00001-1", "OR-00001-1", "OR-00001-2", "OR-00001-2"]);
  });
});
