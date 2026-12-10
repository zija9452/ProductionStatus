import { describe, expect, it } from "vitest";
import { buildEstimate, partTotals, sizeKey, sumTotals, totalsText, type EstimateInput, type PiecePrice } from "@/lib/domain/estimate";

const jersey: PiecePrice = { productId: "p1", style: "Round Neck", fabric: "Polyzone 160 GSM", currency: "USD", price: 1300, sizePrices: [{ size: "2XL", price: 1500 }, { size: "3XL", price: 1700 }] };
const item = (sizes: Record<string, number>, over: Partial<{ productId: string; style: string; fabric: string }> = {}) =>
  ({ part: "OR-00001-1", label: "Jersey · Round Neck", productId: "p1", style: "round neck", fabric: "Polyzone 160 GSM", sizes, ...over });

describe("sizeKey", () => {
  it("reads XXL as 2XL", () => {
    expect(sizeKey("xxl")).toBe("2XL");
    expect(sizeKey("XXXL")).toBe("3XL");
    expect(sizeKey(" 2xl ")).toBe("2XL");
    expect(sizeKey("XL")).toBe("XL");
    expect(sizeKey("M")).toBe("M");
  });
});

describe("buildEstimate", () => {
  it("uses Normal for most sizes and Oversize for bigger ones", () => {
    const e = buildEstimate([item({ M: 10, XXL: 2, "3XL": 1 })], [jersey], null, false);
    expect(e.lines[0].amount).toBe(10 * 1300 + 2 * 1500 + 1700);
    expect(e.lines[0].pieces).toBe(13);
    expect(e.totals).toEqual({ USD: 17700 });
    expect(e.unpriced).toBe(0);
  });
  it("marks an article with no single-piece price as Price on request", () => {
    const e = buildEstimate([item({ M: 5 }, { fabric: "Mesh 160 GSM" })], [jersey], null, false);
    expect(e.lines[0].currency).toBeNull();
    expect(e.lines[0].amount).toBeNull();
    expect(e.unpriced).toBe(1);
    expect(e.totals).toEqual({});
  });
  it("adds a flat rush charge per piece only on a Rush order", () => {
    const flat = { kind: "flat" as const, value: 150, currency: "USD" as const };
    expect(buildEstimate([item({ M: 10 })], [jersey], flat, false).rush).toEqual([]);
    const e = buildEstimate([item({ M: 10 })], [jersey], flat, true);
    expect(e.rush[0].amount).toBe(1500);
    expect(e.totals).toEqual({ USD: 13000 + 1500 });
  });
  it("adds a percent rush charge on the priced amount, rupees rounded whole", () => {
    const pkr: PiecePrice = { ...jersey, currency: "PKR", price: 150000, sizePrices: [] };
    const e = buildEstimate([item({ M: 3 })], [pkr], { kind: "percent", value: 1250, currency: "USD" }, true);
    expect(e.rush[0]).toMatchObject({ currency: "PKR", amount: 56300 });
    expect(e.totals).toEqual({ PKR: 450000 + 56300 });
  });
});

describe("totals", () => {
  it("adds and writes totals per currency", () => {
    const t = sumTotals([{ USD: 1000 }, { USD: 250, PKR: 150000 }]);
    expect(t).toEqual({ USD: 1250, PKR: 150000 });
    expect(totalsText(t)).toBe("$12.50 + Rs 1,500");
    expect(totalsText({})).toBe("–");
  });
});

describe("partTotals (owner 2026-12-09: each part's own amount)", () => {
  const prices: PiecePrice[] = [
    { productId: "jersey", style: "Round Neck", fabric: "Poly", currency: "USD", price: 1000, sizePrices: [] },
    { productId: "shorts", style: "Plain", fabric: "Mesh", currency: "USD", price: 500, sizePrices: [] },
  ];
  const items: EstimateInput[] = [
    { part: "OR-00001-1", label: "Jersey", productId: "jersey", style: "Round Neck", fabric: "Poly", sizes: { M: 10 } },
    { part: "OR-00001-2", label: "Shorts", productId: "shorts", style: "Plain", fabric: "Mesh", sizes: { M: 10 } },
  ];
  it("splits the lines by part, no rush", () => {
    const e = buildEstimate(items, prices, null, false);
    expect(partTotals(e, "OR-00001-1")).toEqual({ USD: 10000 });
    expect(partTotals(e, "OR-00001-2")).toEqual({ USD: 5000 });
  });
  it("a percent rush follows each part's amount", () => {
    const e = buildEstimate(items, prices, { kind: "percent", value: 1000, currency: "USD" }, true);
    expect(partTotals(e, "OR-00001-1")).toEqual({ USD: 11000 });
    expect(partTotals(e, "OR-00001-2")).toEqual({ USD: 5500 });
  });
  it("a flat rush follows each part's pieces", () => {
    const e = buildEstimate(items, prices, { kind: "flat", value: 100, currency: "USD" }, true);
    expect(partTotals(e, "OR-00001-1")).toEqual({ USD: 11000 });
    expect(partTotals(e, "OR-00001-2")).toEqual({ USD: 6000 });
  });
});
