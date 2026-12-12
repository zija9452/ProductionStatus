import { describe, expect, it } from "vitest";
import { sampleTitle } from "@/lib/requests/create-sample";

describe("sample title (owner 2026-12-12: long notes)", () => {
  it("takes the first line of a many-line note", () => {
    expect(sampleTitle("\n  Mesh jersey sample\nline 2\nline 3\nline 4\nline 5\nline 6\nline 7\nline 8\nline 9\nline 10\nline 11")).toBe("Mesh jersey sample");
  });
  it("cuts a long first line at a word, with …", () => {
    const t = sampleTitle("Make a sample piece of this design in mesh fabric with the club crest on the chest and numbers on the back please");
    expect(t.length).toBeLessThanOrEqual(80);
    expect(t.endsWith("…")).toBe(true);
    expect(t).not.toMatch(/\s…$/);
  });
  it("an empty note is a Sample request", () => {
    expect(sampleTitle("  \n ")).toBe("Sample request");
  });
});
