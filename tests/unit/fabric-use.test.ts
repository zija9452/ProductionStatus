import { describe, expect, it } from "vitest";
import { codeMatches, codeTokens, fabricRows, fabricTiles, gsmOfText, last30Days, orderFabric, partPanels, sizeKey, type FabricLine } from "@/lib/domain/fabric-use";

// ss sports · Round Neck Jersey · Small (owner 2026-11-24), inches.
const small: Record<string, [number, number]> = {
  Front: [22.1727, 31.5556], Back: [22.1727, 31.5556], "Right Sleeve": [17.5, 10.608], "Left Sleeve": [17.5, 10.608],
  Neck: [18, 2.25], "Twill Tape": [12, 1.5],
};
const line: FabricLine = { sizes: { Small: 100 }, panels: Object.keys(small), dims: { Small: small } };

describe("orderFabric (spec 017)", () => {
  it("100 Small at 160 GSM: 18.88 kg without margin, 19.92 kg with 0.5 / 0.5", () => {
    expect(orderFabric({ lines: [line], redos: [], gsm: 160 }, { w: 0, h: 0 })).toMatchObject({ pieces: 100, kg: 18.88, missing: [] });
    expect(orderFabric({ lines: [line], redos: [], gsm: 160 }, { w: 0.5, h: 0.5 })).toMatchObject({ pieces: 100, orderKg: 19.92, kg: 19.92 });
  });
  it("matches sizes without case and reports panels with no width / height", () => {
    const r = orderFabric({ lines: [{ ...line, sizes: { small: 1, Medium: 2 } }], redos: [], gsm: 160 }, { w: 0, h: 0 });
    expect(r.pieces).toBe(3);
    expect(r.measured).toBe(1);
    expect(r.bySize.map((x) => [x.size, x.qty, x.pieceIn2 === null])).toEqual([["small", 1, false], ["Medium", 2, true]]);
    expect(r.missing).toContain("size Medium: no width / height");
    expect(orderFabric({ lines: [{ ...line, sizes: { S: 100 } }], redos: [], gsm: 160 }, { w: 0, h: 0 }).kg).toBe(18.88);
  });
  it("adds a redo's part only (one sleeve), and flags a missing GSM or style", () => {
    const r = orderFabric({ lines: [line], redos: [{ code: "OR-1-1-S1", size: "Small", part: "Sleeve", qty: 10, done: true }], gsm: 160 }, { w: 0, h: 0 });
    // 10 × 17.5 × 10.608 in² × 0.00064516 × 160 ÷ 1000 = 0.19 kg
    expect(r.redoKg).toBe(0.19);
    expect(r.kg).toBe(19.07);
    expect(orderFabric({ lines: [line], redos: [], gsm: null }, { w: 0, h: 0 }).missing).toContain("fabric has no GSM");
    expect(orderFabric({ lines: [{ ...line, noStyle: true }], redos: [], gsm: 160 }, { w: 0, h: 0 }).missing).toEqual(["style not in the catalog"]);
  });
});

it("partPanels: exact name, one sleeve, or every panel with the word", () => {
  expect(partPanels("Neck", ["Front", "Neck", "Neck/Patti"])).toEqual(["Neck"]);
  expect(partPanels("Sleeve", ["Front", "Right Sleeve", "Left Sleeve"])).toEqual(["Right Sleeve"]);
  expect(partPanels("Front", ["Front Left", "Front Right", "Back"])).toEqual(["Front Left", "Front Right"]);
  expect(partPanels("Back", ["Front"])).toEqual([]);
});

it("gsmOfText reads the GSM an order keeps", () => {
  expect(gsmOfText("Polyzone 160 GSM")).toBe(160);
  expect(gsmOfText("Dri-fit 140gsm")).toBe(140);
  expect(gsmOfText("Micro mesh")).toBeNull();
});

it("sizeKey: an order sheet's S / XL and a style's Small / X-Large are the same size", () => {
  const same = [["S", "Small"], ["M", "Medium"], ["L", "Large"], ["XL", "X-Large"], ["XL", "Extra Large"], ["XS", "X-Small"],
    ["2XL", "XXL"], ["2XL", "XX-Large"], ["3XL", "XXXL"], ["xl", "XL"]];
  for (const [a, b] of same) expect(sizeKey(a)).toBe(sizeKey(b));
  expect(sizeKey("S")).not.toBe(sizeKey("XS"));
  expect(sizeKey("L")).not.toBe(sizeKey("XL"));
  expect(sizeKey("10")).toBe("10");
});

describe("shortfalls that still need fabric (owner 2026-11-25)", () => {
  const line: FabricLine = { sizes: { S: 6 }, panels: ["Front", "Back", "Sleeve"], dims: { S: { Front: [20, 28], Back: [20, 28], Sleeve: [16, 8] } } };
  const waiting = { code: "OR-1-1-S1", size: "S", part: "Front", qty: 2, done: false, foundAt: "cutting", at: "printing", dept: "Printing" };
  const used = { id: "o1", lines: [line], redos: [waiting], gsm: 200, consumed: true };
  const m = { w: 0, h: 0 };
  const r = orderFabric(used, m);
  it("keeps a waiting shortfall out of the used fabric, and in the needed", () => {
    expect(r.redoKg).toBe(0);
    expect(r.pendingKg).toBeGreaterThan(0);
    expect(r.pendingPcs).toBe(2);
    expect(r.kg).toBe(r.orderKg);
    expect(r.redos[0]).toMatchObject({ code: "OR-1-1-S1", done: false, kg: r.pendingKg });
  });
  it("Estimate: a used order's waiting shortfall is its own row, with its code and where it is", () => {
    const rows = fabricRows([used], m, "estimate");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ key: "o1:OR-1-1-S1", kg: r.pendingKg, pcs: 2, sf: { code: "OR-1-1-S1", at: "printing" } });
  });
  it("Consumed: the used order alone, until the shortfall went through Transfer again", () => {
    expect(fabricRows([used], m, "consumed")).toMatchObject([{ key: "o1", kg: r.orderKg, pcs: 6, shortfallKg: 0 }]);
    const done = { ...used, redos: [{ ...waiting, done: true }] };
    expect(fabricRows([done], m, "estimate")).toEqual([]);
    const [row] = fabricRows([done], m, "consumed");
    expect(row.shortfallKg).toBe(r.pendingKg);
    expect(row.kg).toBe(Math.round((r.orderKg + r.pendingKg) * 100) / 100);
  });
  it("Consumed: an order through Printing only shows (its paper used) with no fabric yet (owner 2026-11-25)", () => {
    const printedOnly = { ...used, consumed: false, printedAt: "2026-11-20T10:00:00.000Z" };
    expect(fabricRows([printedOnly], m, "consumed")).toMatchObject([{ key: "o1", kg: 0, pcs: 6, shortfallKg: 0 }]);
    expect(fabricRows([{ ...used, consumed: false }], m, "consumed")).toEqual([]);
  });
  it("Estimate: an order not through Transfer yet, and its waiting shortfall, each a row", () => {
    const rows = fabricRows([{ ...used, consumed: false }], m, "estimate");
    expect(rows.map((x) => x.key)).toEqual(["o1", "o1:OR-1-1-S1"]);
    expect(rows[0].kg).toBe(r.orderKg);
  });
});

describe("Consumed search (owner 2026-11-25)", () => {
  it("reads several order numbers, by number or code", () => {
    expect(codeTokens("1691, or-01700  OR-01701-2 5").map((t) => t.code)).toEqual(["OR-01691", "OR-01700", "OR-01701-2", "OR-00005"]);
    const t = codeTokens("1691");
    expect(codeMatches(t, ["OR-01691-1"], "")).toBe(true);
    expect(codeMatches(t, ["OR-16910-1"], "")).toBe(false);
    expect(codeMatches(codeTokens("1691-1-S1"), ["OR-01691-1", "OR-01691-1-S1"], "")).toBe(true);
    expect(codeTokens("100000")[0].code).toBe("OR-100000");
    expect(codeMatches(codeTokens("testing"), ["OR-1-1"], "Fabric testing")).toBe(true);
  });
  it("covers the last 30 days, today included", () => {
    expect(last30Days("2026-11-25")).toEqual({ from: "2026-10-27", to: "2026-11-25" });
    expect(last30Days("2026-03-01")).toEqual({ from: "2026-01-31", to: "2026-03-01" });
  });
  it("totals each fabric on its own", () => {
    const line: FabricLine = { sizes: { S: 2 }, panels: ["Front"], dims: { S: { Front: [20, 28] } } };
    const o = (id: string, fabric: string, customerId: string) => ({ id, fabric, customerId, gsm: 200, lines: [line], redos: [], consumed: true });
    const t = fabricTiles(fabricRows([o("a", "Mesh 200 GSM", "c1"), o("b", "Mesh 200 GSM", "c2"), o("c", "Silk 120 GSM", "c1")], { w: 0, h: 0 }, "consumed"));
    expect(t.map((x) => [x.name, x.orders, x.pcs, x.customers])).toEqual([["Mesh 200 GSM", 2, 4, 2], ["Silk 120 GSM", 1, 2, 1]]);
  });
});

describe("saved fabric (spec 018)", () => {
  it("uses the kg saved at Transfer for the order and a redone shortfall, as they are", () => {
    const r = orderFabric({ lines: [line], redos: [{ code: "OR-1-1-S1", size: "Small", part: "Sleeve", qty: 10, done: true, frozenKg: 0.5 }], gsm: 160, frozenKg: 20 }, { w: 0, h: 0 });
    expect(r).toMatchObject({ orderKg: 20, redoKg: 0.5, kg: 20.5 });
    // A waiting one is still worked out (its fabric is not used yet).
    const w = orderFabric({ lines: [line], redos: [{ code: "OR-1-1-S2", size: "Small", part: "Sleeve", qty: 10, done: false, frozenKg: 9 }], gsm: 160 }, { w: 0, h: 0 });
    expect(w.pendingKg).toBe(0.19);
  });
});
