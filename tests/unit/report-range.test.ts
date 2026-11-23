import { describe, expect, it } from "vitest";
import { checkRange, daysIn, todayPk, validDay } from "@/lib/domain/report-range";

describe("report range", () => {
  it("checkRange", () => {
    expect(checkRange("2026-02-01", "2026-02-10")).toEqual({ ok: true, from: "2026-02-01", to: "2026-02-10" });
    expect(checkRange("2026-02-01", "2026-02-01").ok).toBe(true);
    expect(checkRange("2026-02-10", "2026-02-01")).toEqual({ ok: false, error: "From date is after the To date." });
    expect(checkRange("2026-02-30", "2026-03-01").ok).toBe(false);
    expect(checkRange(undefined, "2026-03-01").ok).toBe(false);
  });
  it("helpers", () => {
    expect(daysIn("2026-01-01", "2026-01-31")).toBe(31);
    expect(validDay("2026-02-29")).toBeNull();
    expect(todayPk(new Date("2026-11-20T20:30:00Z"))).toBe("2026-11-21");
  });
});
