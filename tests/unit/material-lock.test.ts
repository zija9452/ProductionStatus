import { describe, expect, it } from "vitest";
import type { FabricLine } from "@/lib/domain/fabric-use";
import { hasGaps, settleMaterial, sizesDiff, type SettleInput } from "@/lib/domain/material-lock";

const style = (front: [number, number] | null): FabricLine => ({
  sizes: { S: 2 }, panels: ["Front", "Back"],
  dims: { Small: { ...(front ? { Front: front } : {}), Back: [22, 31.5] } },
});
const input = (live: FabricLine[], o: Partial<SettleInput> = {}): SettleInput =>
  ({ live, printed: false, consumed: false, redos: [], widths: [60, 64], gsm: 160, ...o });

describe("material lock (spec 018, owner 2026-11-28)", () => {
  it("follows the style live until Printing, nothing saved", () => {
    const s = settleMaterial(null, input([style([22, 31.5])]));
    expect(s.material).toBeNull();
    expect(s.changed).toBe(false);
    expect(s.lines[0].dims.Small.Front).toEqual([22, 31.5]);
  });

  it("copies the sizes and saves the paper at Printing; a later style edit does not move it", () => {
    const first = settleMaterial(null, input([style([22, 31.5])], { printed: true }));
    expect(first.changed).toBe(true);
    // 2 × (22.5 × 32 + 22.5 × 32) = 2880 in² → 64": 45" = 1.14 m
    expect(first.material!.paper).toEqual({ byWidth: { 60: 1.22, 64: 1.14 }, missing: false });
    expect(first.material!.fabric).toBeNull();
    const edited = settleMaterial(first.material, input([style([10, 10])], { printed: true }));
    expect(edited.changed).toBe(false);
    expect(edited.lines[0].dims.Small.Front).toEqual([22, 31.5]);
    expect(edited.material!.paper!.byWidth[64]).toBe(1.14);
  });

  it("saves the fabric at Transfer with the fixed margin and GSM, once", () => {
    const p = settleMaterial(null, input([style([22, 31.5])], { printed: true })).material;
    const t = settleMaterial(p, input([style([22, 31.5])], { printed: true, consumed: true }));
    expect(t.material!.fabric).toMatchObject({ margin: { w: 0.5, h: 0.5 }, gsm: 160, missing: false });
    expect(t.material!.fabric!.kg).toBeGreaterThan(0);
    // Settling again (the one-time fill run twice) changes nothing.
    expect(settleMaterial(t.material, input([style([22, 31.5])], { printed: true, consumed: true })).changed).toBe(false);
  });

  it("keeps empty cells empty until Admin fetches them; then works the saved figure out again", () => {
    const p = settleMaterial(null, input([style(null)], { printed: true }));
    expect(p.material!.paper!.missing).toBe(true);
    expect(hasGaps(p.lines)).toBe(true);
    // The style gets its Front: nothing happens by itself.
    const live = [style([22, 31.5])];
    const quiet = settleMaterial(p.material, input(live, { printed: true }));
    expect(quiet.changed).toBe(false);
    expect(quiet.lines[0].dims.Small.Front).toBeUndefined();
    // Admin fetches: only the empty cell is filled, the paper is worked out again.
    const f = settleMaterial(p.material, input(live, { printed: true }), "missing");
    expect(f.filled).toEqual(["Front · Small"]);
    expect(f.material!.paper).toEqual({ byWidth: { 60: 1.22, 64: 1.14 }, missing: false });
  });

  it("fetching never changes a copied value; taking all again does, and the diff says what", () => {
    const p = settleMaterial(null, input([style([2, 31.5])], { printed: true })).material!;
    const live = [style([22, 31.5])];
    expect(settleMaterial(p, input(live, { printed: true }), "missing").lines[0].dims.Small.Front).toEqual([2, 31.5]);
    const all = settleMaterial(p, input(live, { printed: true }), "all");
    expect(all.lines[0].dims.Small.Front).toEqual([22, 31.5]);
    expect(sizesDiff(p.lines, all.material!.lines)).toEqual(["Front · Small: 2 × 31.5 → 22 × 31.5"]);
  });

  it("saves a shortfall's own paper and fabric from the order's copy", () => {
    const p = settleMaterial(null, input([style([22, 31.5])], { printed: true, consumed: true })).material;
    const redo = { code: "OR-1-1-S1", size: "S", part: "Front", qty: 1, printed: true, done: true };
    const s = settleMaterial(p, input([style([10, 10])], { printed: true, consumed: true, redos: [redo] }));
    // One Front from the copy (22 × 31.5), not the edited style: 22.5 × 32 = 720 in² → 64": 0.29 m
    expect(s.material!.redo["OR-1-1-S1"].paper!.byWidth[64]).toBe(0.29);
    expect(s.material!.redo["OR-1-1-S1"].fabric!.kg).toBeGreaterThan(0);
  });

  it("adds a roll width a saved paper lacks, keeping the others", () => {
    const p = settleMaterial(null, input([style([22, 31.5])], { printed: true, widths: [64] })).material!;
    const s = settleMaterial({ ...p, paper: { ...p.paper!, byWidth: { 64: 9 } } }, input([style([22, 31.5])], { printed: true, widths: [58, 64] }));
    expect(s.material!.paper!.byWidth[64]).toBe(9);
    expect(s.material!.paper!.byWidth[58]).toBeCloseTo(2880 / 58 / 39.37, 2);
  });
});
