import { describe, expect, it } from "vitest";
import { fromWire, toWire } from "@/lib/offline/wire";

describe("offline wire JSON (background reads keep dates, owner 2026-12-03)", () => {
  it("keeps Date, Map, Set and bigint, deep inside", () => {
    const v = { r: { code: "OR-1", at: new Date("2026-12-03T10:00:00Z"), history: [{ at: new Date(0), note: "x" }] },
      m: new Map([["a", 1]]), s: new Set([1, 2]), n: BigInt(5), none: null, text: "2026-12-03T10:00:00.000Z" };
    const back = fromWire<typeof v>(toWire(v));
    expect(back.r.at).toBeInstanceOf(Date);
    expect(back.r.at.toISOString()).toBe("2026-12-03T10:00:00.000Z");
    expect(back.r.history[0].at.getTime()).toBe(0);
    expect(back.m.get("a")).toBe(1);
    expect([...back.s]).toEqual([1, 2]);
    expect(back.n).toBe(BigInt(5));
    expect(back.none).toBeNull();
    // A string that only looks like a date stays a string.
    expect(back.text).toBe("2026-12-03T10:00:00.000Z");
  });
  it("a top-level date and an invalid date", () => {
    expect(fromWire<Date>(toWire(new Date(1000))).getTime()).toBe(1000);
    expect(Number.isNaN(fromWire<Date>(toWire(new Date(NaN))).getTime())).toBe(true);
  });
  it("an ordinary object with other keys is left alone", () => {
    expect(fromWire(toWire({ $d: "x", other: 1 }))).toEqual({ $d: "x", other: 1 });
  });
});
