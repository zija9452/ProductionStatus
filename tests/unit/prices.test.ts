import { describe, expect, it } from "vitest";
import { centsOk, checkSizePrices, fabricLines, MAX_EXTRA_SIZES, money, nextExtraSize, priceInput, readPercent, readPrice, rushLabel, rushOf } from "@/lib/domain/prices";

describe("price list Oversize (owner 2026-12-09)", () => {
  it("+ offers the next size", () => {
    expect(nextExtraSize([])).toBe("2XL");
    expect(nextExtraSize(["2XL"])).toBe("3XL");
    expect(nextExtraSize(["2XL", "3xl"])).toBe("4XL");
    expect(nextExtraSize(["XL"])).toBe("2XL");
    expect(nextExtraSize(["XXL"])).toBe("3XL");
    expect(nextExtraSize(["9XL"])).toBe("10XL");
    expect(nextExtraSize(["Youth"])).toBe("");
  });

  it("checks the Oversize prices", () => {
    expect(checkSizePrices([{ size: " 2xl ", price: 1200 }])).toEqual({ ok: true, list: [{ size: "2XL", price: 1200 }] });
    expect(checkSizePrices([{ size: "2XL", price: 1 }, { size: "2xl", price: 2 }])).toEqual({ ok: false, error: "2XL is there twice." });
    expect(checkSizePrices([{ size: " ", price: 1 }])).toEqual({ ok: false, error: "Oversize 1: write the size (e.g. 2XL)." });
    const many = Array.from({ length: MAX_EXTRA_SIZES + 1 }, (_, i) => ({ size: `${i + 2}XL`, price: 1 }));
    expect(checkSizePrices(many).ok).toBe(false);
  });
});

describe("price list currency (owner 2026-12-09)", () => {
  it("shows dollars with cents and rupees whole", () => {
    expect(money(1250, "USD")).toBe("$12.50");
    expect(money(125000050, "USD")).toBe("$1,250,000.50");
    expect(money(150000, "PKR")).toBe("Rs 1,500");
  });
  it("reads a typed price into cents", () => {
    expect(readPrice("12.5", "USD")).toEqual({ ok: true, cents: 1250 });
    expect(readPrice("1,200.99", "USD")).toEqual({ ok: true, cents: 120099 });
    expect(readPrice("12.555", "USD").ok).toBe(false);
    expect(readPrice("1500", "PKR")).toEqual({ ok: true, cents: 150000 });
    expect(readPrice("15.5", "PKR").ok).toBe(false);
    expect(readPrice("", "USD").ok).toBe(false);
    expect(priceInput(1250, "USD")).toBe("12.50");
    expect(priceInput(150000, "PKR")).toBe("1500");
  });
  it("server check", () => {
    expect(centsOk(1250, "USD")).toBe(true);
    expect(centsOk(1250, "PKR")).toBe(false);
    expect(centsOk(-1, "USD")).toBe(false);
  });
});


describe("fabricLines", () => {
  it("names each kit piece's product before its fabric; a single piece is just the fabric", () => {
    expect(fabricLines([{ product: "Jersey", fabric: "Polyzone 160 GSM" }, { product: "Shorts", fabric: "Mesh 160 GSM" }])).toEqual(["Jersey: Polyzone 160 GSM", "Shorts: Mesh 160 GSM"]);
    expect(fabricLines([{ product: "Jersey", fabric: "Polyzone 160 GSM" }])).toEqual(["Polyzone 160 GSM"]);
  });
});

describe("rush charge", () => {
  it("reads a percent in hundredths, above 0 and at most 100", () => {
    expect(readPercent("10")).toEqual({ ok: true, value: 1000 });
    expect(readPercent("12.5%")).toEqual({ ok: true, value: 1250 });
    expect(readPercent("0").ok).toBe(false);
    expect(readPercent("101").ok).toBe(false);
    expect(readPercent("ten").ok).toBe(false);
  });
  it("labels flat and percent per piece", () => {
    expect(rushLabel({ kind: "flat", value: 150, currency: "USD" })).toBe("$1.50 per piece");
    expect(rushLabel({ kind: "flat", value: 10000, currency: "PKR" })).toBe("Rs 100 per piece");
    expect(rushLabel({ kind: "percent", value: 2000, currency: "USD" })).toBe("20% of the item's price, per piece");
  });
  it("is null when the customer has none", () => {
    expect(rushOf({ rushKind: null, rushValue: null, rushCurrency: "USD" })).toBeNull();
    expect(rushOf({ rushKind: "percent", rushValue: 1000, rushCurrency: "USD" })).toEqual({ kind: "percent", value: 1000, currency: "USD" });
  });
});
