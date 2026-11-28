import { describe, expect, it } from "vitest";
import type { FabricLine } from "@/lib/domain/fabric-use";
import { orderPanels, paperMetres, paperRow, paperTotal, printedMetres, redoPanels, rollWidthOf, type OrderPaper, type Panel } from "@/lib/domain/paper-layout";

const line: FabricLine = {
  sizes: { S: 3, M: 1 }, panels: ["Front", "Back", "Right Sleeve", "Left Sleeve", "Neck"],
  dims: {
    Small: { Front: [22, 31.5], Back: [22, 31.5], "Right Sleeve": [17.5, 10.6], "Left Sleeve": [17.5, 10.6], Neck: [18, 2.25] },
    Medium: { Front: [24, 32.5], Back: [24, 32.5], "Right Sleeve": [18.5, 11.1], "Left Sleeve": [18.5, 11.1] },
  },
};

describe("printing paper in metres (owner 2026-11-25, area method 2026-11-28)", () => {
  it("reads the roll width from a paper size and turns sq ft into metres", () => {
    expect(rollWidthOf("64X400")).toBe(64);
    expect(rollWidthOf("60 x 200")).toBe(60);
    expect(rollWidthOf("big")).toBeNull();
    expect(printedMetres("12.5", "m", 64)).toBe(12.5);
    // 64" × 1 m = 64 × 39.37 / 144 sq ft.
    expect(printedMetres(String((64 * 39.37) / 144), "sqft", 64)).toBeCloseTo(1, 6);
    expect(printedMetres("10", "sqft", null)).toBeNull();
    expect(printedMetres(null, "m", 64)).toBeNull();
  });

  it("works out the metres from the panels' area with 0.5\" between them, no wastage (owner 2026-11-28)", () => {
    // Two 30 × 10 panels: 2 × 30.5 × 10.5 = 640.5 in²; on 64" that is 10.0078" long = 0.25 m.
    const two: Panel[] = [{ w: 30, h: 10, label: "a" }, { w: 30, h: 10, label: "b" }];
    expect(paperMetres(two, 64)).toBe(Math.round((640.5 / 64 / 39.37) * 100) / 100);
    expect(paperMetres(two, 60)).toBe(Math.round((640.5 / 60 / 39.37) * 100) / 100);
    // A narrower roll takes more metres for the same area.
    const panels = orderPanels([line]);
    expect(paperMetres(panels, 60)!).toBeGreaterThan(paperMetres(panels, 64)!);
    // A 40 × 10 panel fits a 20" roll turned; a 70 × 70 one fits no 64" roll.
    expect(paperMetres([{ w: 40, h: 10, label: "t" }], 20)).not.toBeNull();
    expect(paperMetres([{ w: 70, h: 70, label: "x" }], 64)).toBeNull();
    expect(paperMetres([], 64)).toBe(0);
  });

  it("counts every measured panel of the order, and only the shortfall's part for a shortfall", () => {
    // S: 3 × 5 panels; M: 1 × 4 (no Neck size) = 19.
    expect(orderPanels([line])).toHaveLength(19);
    expect(redoPanels([line], { size: "S", part: "Front", qty: 2 }).map((p) => p.label)).toEqual(["S Front", "S Front"]);
    // A sleeve is redone one at a time.
    expect(redoPanels([line], { size: "M", part: "Sleeve", qty: 1 })).toHaveLength(1);
  });

  it("puts estimate and used side by side, adding shortfalls printed again", () => {
    const p: OrderPaper = {
      est: { 60: 10, 64: 9 }, redoEst: { "OR-1-1-S1": { 60: 1.2, 64: 1 } },
      used: { m: 9.5, width: 64 }, redoUsed: { "OR-1-1-S1": { m: 1.5, width: 60 } }, printed: false,
    };
    expect(paperRow(p, undefined, "estimate").byWidth).toEqual({ 60: 10, 64: 9 });
    // Paper counts until Printing (owner 2026-11-25): a shortfall printed again, or a printed order, needs none.
    expect(paperRow(p, "OR-1-1-S1", "estimate")).toMatchObject({ byWidth: {}, printed: true });
    expect(paperRow({ ...p, redoUsed: {} }, "OR-1-1-S1", "estimate").byWidth).toEqual({ 60: 1.2, 64: 1 });
    expect(paperRow({ ...p, printed: true }, undefined, "estimate")).toMatchObject({ byWidth: {}, printed: true });
    // Order on 64" (9) + shortfall on its own 60" run (1.2) = 10.2; used 9.5 + 1.5 = 11.
    expect(paperRow(p, undefined, "consumed")).toMatchObject({ width: 64, est: 10.2, used: 11, diff: 0.8 });
    const none = paperRow({ ...p, used: null, redoUsed: {} }, undefined, "consumed");
    expect(none).toMatchObject({ est: null, used: null, diff: null });
    expect(paperTotal([paperRow(p, undefined, "consumed"), none])).toMatchObject({ used: 11, est: 10.2, diff: 0.8, open: 1 });
  });
});
