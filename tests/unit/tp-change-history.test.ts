import { describe, expect, it } from "vitest";
import { tpResolvedChanges } from "@/lib/domain/change-history";

const t = (m: number) => new Date(Date.UTC(2026, 10, 12, 8, m));
const row = (action: string, m: number, note = "", actorId: string | null = null) => ({ action, at: t(m), note, actorId });

describe("test print change records (owner 2026-11-12)", () => {
  it("pairs a request with Admin's decision", () => {
    const r = tpResolvedChanges([
      row("Test print change requested · Rev 1", 0, "Colors darker"),
      row("Change accepted · test print", 5, "OK", "admin"),
      row("Customer requested changes", 5),
      row("Test print change requested · Rev 2 · approve", 10, "Rev 1 was better"),
      row("Change accepted · test print", 15, "", "admin"),
      row("Test print approved · Rev 1", 15),
      row("Test print change requested · Rev 1", 20, "small fix"),
      row("Change declined", 25, "No", "admin"),
    ]);
    expect(r.map((x) => [x.kind, x.n, x.result, x.decidedN])).toEqual([
      ["changes", 1, "declined", null], ["approve", 2, "approved", 1], ["changes", 1, "reopened", null],
    ]);
    expect(r[2].askedNote).toBe("Colors darker");
  });
  it("a second request while one is open replaces it", () => {
    const r = tpResolvedChanges([row("Test print change requested · Rev 1", 0), row("Test print change requested · Rev 1", 3, "new")]);
    expect(r.map((x) => x.result)).toEqual(["replaced"]);
  });
});
