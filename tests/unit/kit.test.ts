import { describe, expect, it } from "vitest";
import { isKitCategory } from "@/lib/domain/kit";

describe("isKitCategory (owner 2026-12-09: fixed list)", () => {
  it("Basketball of any kind, American Football, Soccer", () => {
    for (const g of ["Basketball", "Basketball Reversible", "basketball (reversible)", "American Football", "Soccer"]) expect(isKitCategory(g)).toBe(true);
  });
  it("not the others", () => {
    for (const g of ["Baseball", "T-Shirts", "Hoodies", "", null]) expect(isKitCategory(g)).toBe(false);
  });
});
