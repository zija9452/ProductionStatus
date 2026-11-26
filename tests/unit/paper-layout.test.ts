import { describe, expect, it } from "vitest";
import type { FabricLine } from "@/lib/domain/fabric-use";
import { layOut, orderPanels, paperRow, paperTotal, printedMetres, redoPanels, rollWidthOf, type Layout, type OrderPaper, type Panel } from "@/lib/domain/paper-layout";

const GAP = 0.5;
const E = 1e-6;
/** No two panels closer than the gap, every panel inside the roll's edges, each its own size (or turned). */
function checkLayout(l: Layout, panels: Panel[]) {
  expect(l.placed).toHaveLength(panels.length);
  for (const p of l.placed) {
    expect(p.x).toBeGreaterThanOrEqual(GAP - E);
    expect(p.y).toBeGreaterThanOrEqual(GAP - E);
    expect(p.x + p.w).toBeLessThanOrEqual(l.width - GAP + E);
    expect(p.y + p.h).toBeLessThanOrEqual(l.lengthIn - GAP + E);
  }
  for (let i = 0; i < l.placed.length; i++) for (let j = i + 1; j < l.placed.length; j++) {
    const a = l.placed[i], b = l.placed[j];
    const apart = a.x + a.w + GAP <= b.x + E || b.x + b.w + GAP <= a.x + E || a.y + a.h + GAP <= b.y + E || b.y + b.h + GAP <= a.y + E;
    expect(apart).toBe(true);
  }
  const sizes = (xs: { w: number; h: number }[]) => xs.map((p) => [Math.min(p.w, p.h), Math.max(p.w, p.h)].join("x")).sort();
  expect(sizes(l.placed)).toEqual(sizes(panels));
}

const line: FabricLine = {
  sizes: { S: 3, M: 1 }, panels: ["Front", "Back", "Right Sleeve", "Left Sleeve", "Neck"],
  dims: {
    Small: { Front: [22, 31.5], Back: [22, 31.5], "Right Sleeve": [17.5, 10.6], "Left Sleeve": [17.5, 10.6], Neck: [18, 2.25] },
    Medium: { Front: [24, 32.5], Back: [24, 32.5], "Right Sleeve": [18.5, 11.1], "Left Sleeve": [18.5, 11.1] },
  },
};

describe("paper layout (owner 2026-11-25: printing paper in metres)", () => {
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

  it("keeps 0.5\" between panels and from every edge, turning panels to fit", () => {
    const panels = orderPanels([line]);
    for (const w of [60, 64]) checkLayout(layOut(panels, w)!, panels);
    // Two 30" panels side by side need 0.5 + 30 + 0.5 + 30 + 0.5 = 61.5": on 60" they go one above the other.
    const two: Panel[] = [{ w: 30, h: 10, label: "a" }, { w: 30, h: 10, label: "b" }];
    expect(layOut(two, 64)!.lengthIn).toBeCloseTo(11, 6);
    expect(layOut(two, 60)!.lengthIn).toBeCloseTo(21.5, 6);
    // A 40 × 10 panel on a 20" roll only fits turned.
    const tall = layOut([{ w: 40, h: 10, label: "t" }], 20)!;
    expect(tall.placed[0].turned).toBe(true);
    expect(tall.lengthIn).toBeCloseTo(41, 6);
    expect(layOut([{ w: 70, h: 70, label: "x" }], 64)).toBeNull();
  });

  it("lays out every measured panel of the order, and only the shortfall's part for a shortfall", () => {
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
