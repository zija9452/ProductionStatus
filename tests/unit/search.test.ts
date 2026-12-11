import { describe, expect, it } from "vitest";
import { codeCandidates, exactCodes, matchesSearch, matchesWords, mayBeDate, searchWords } from "@/lib/domain/search";

describe("search boxes (owner 2026-12-11)", () => {
  it("splits words, lower case", () => {
    expect(searchWords("  Lions, FC  jersey ")).toEqual(["lions", "fc", "jersey"]);
    expect(searchWords("")).toEqual([]);
  });

  it("reads numbers as exact codes", () => {
    expect(codeCandidates("OR-12", ["MR", "OR"])).toEqual(["OR-00012"]);
    expect(codeCandidates("or12", ["MR", "OR"])).toEqual(["OR-00012"]);
    expect(codeCandidates("00012", ["MR", "OR"])).toEqual(["MR-00012", "OR-00012"]);
    expect(codeCandidates("OR-1691-1", ["OR"])).toEqual(["OR-01691-1"]);
    expect(codeCandidates("sf-7", ["SF", "OR"])).toEqual(["SF-007"]);
    expect(codeCandidates("INV-3", ["OR"])).toBeNull(); // not a kind this box has
    expect(codeCandidates("11-12", ["OR"])).toBeNull(); // a date, not a code
    expect(codeCandidates("lions", ["OR"])).toBeNull();
  });

  it("a number finds only that order and its parts", () => {
    expect(matchesSearch("12", ["OR-00012"], [])).toBe(true);
    expect(matchesSearch("12", ["OR-00012-2"], [])).toBe(true);
    expect(matchesSearch("12", ["OR-00120"], [])).toBe(false);
    expect(matchesSearch("OR-12", ["OR-01234"], ["Team 12"])).toBe(false);
    expect(matchesSearch("12 13", ["MR-00013"], [])).toBe(true);
  });

  it("other words match in any order", () => {
    expect(matchesSearch("jersey lions", ["OR-00001"], ["Lions FC", "Jersey · Round Neck"])).toBe(true);
    expect(matchesSearch("jersey tigers", ["OR-00001"], ["Lions FC", "Jersey"])).toBe(false);
    expect(matchesSearch("lions 12", ["OR-00012"], ["Lions FC"])).toBe(true); // mixed: words, the number inside the code
    expect(matchesWords("fc lio", "Lions FC")).toBe(true);
    expect(matchesWords("", "x")).toBe(true);
  });

  it("only date-like words search dates", () => {
    expect(mayBeDate("11")).toBe(true);
    expect(mayBeDate("december")).toBe(true);
    expect(mayBeDate("lions")).toBe(false);
  });

  it("exact only when every word is a code", () => {
    expect(exactCodes("12 lions", ["OR"])).toBeNull();
    expect(exactCodes("12, 13", ["OR"])).toEqual(["OR-00012", "OR-00013"]);
  });
});
