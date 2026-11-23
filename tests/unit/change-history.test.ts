import { describe, expect, it } from "vitest";
import { changeStep, resolvedChanges, tookTime, type ChangeHistoryRow } from "@/lib/domain/change-history";

let n = 0;
const row = (action: string, min: number, extra: Partial<ChangeHistoryRow> = {}): ChangeHistoryRow => ({
  id: `h${++n}`, itemId: "a", action, at: new Date(Date.UTC(2026, 10, 6, 0, min)), actorId: "admin", note: "", rev: 1, baseRev: null, ...extra,
});

describe("change request decision record (owner 2026-11-06)", () => {
  it("knows which actions open and close a request", () => {
    expect(changeStep({ action: "Change requested (approve)" })).toEqual({ open: "approve" });
    expect(changeStep({ action: "Change requested" })).toEqual({ open: "changes" });
    expect(changeStep({ action: "Change accepted (approved)" })).toEqual({ close: "approved" });
    expect(changeStep({ action: "Change accepted" })).toEqual({ close: "reopened" });
    expect(changeStep({ action: "Change declined" })).toEqual({ close: "declined" });
    expect(changeStep({ action: "Reopened for changes" })).toEqual({ close: "reopened" });
    expect(changeStep({ action: "Reopened for customer" })).toEqual({ close: "reopened" });
    expect(changeStep({ action: "Sent back" })).toBeNull();
  });

  it("pairs each request with Admin's decision, newest first", () => {
    const out = resolvedChanges([
      row("Change requested (approve)", 0, { actorId: "cust", note: "use rev 3", baseRev: 3 }),
      row("Change accepted (approved)", 120, { note: "ok", baseRev: 3 }),
      row("Change requested", 200, { actorId: "cust", note: "bigger logo", rev: 3, baseRev: 3 }),
      row("Change declined", 210, { note: "order printed" }),
    ]);
    expect(out.map((x) => x.result)).toEqual(["declined", "approved"]);
    expect(out[1]).toMatchObject({ kind: "approve", askedRev: 3, approvedRev: 1, askedNote: "use rev 3", askedBy: "cust", decidedBy: "admin", decidedNote: "ok", decidedRev: 3 });
    expect(out[0]).toMatchObject({ kind: "changes", askedNote: "bigger logo", decidedRev: null });
  });

  it("a newer request before a decision replaces the older one", () => {
    const out = resolvedChanges([
      row("Change requested", 0, { baseRev: 1 }), row("Change requested (approve)", 5, { baseRev: 2 }), row("Reopened for customer", 9),
    ]);
    expect(out.map((x) => [x.result, x.kind])).toEqual([["reopened", "approve"], ["replaced", "changes"]]);
  });

  it("Admin reopening without a request is recorded with no request", () => {
    const [x] = resolvedChanges([row("Reopened for customer", 0, { note: "phone call" })]);
    expect(x).toMatchObject({ kind: null, askedAt: null, result: "reopened", decidedNote: "phone call" });
  });

  it("keeps articles apart and skips rows without an article; open requests are not resolved", () => {
    const out = resolvedChanges([
      row("Change requested", 0), row("Change requested", 1, { itemId: "b" }), row("Change declined", 2, { itemId: "b" }),
      row("Change declined", 3, { itemId: null }),
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].itemId).toBe("b");
  });

  it("time taken", () => {
    const t = new Date(0);
    expect(tookTime(t, new Date(30 * 60000))).toBe("30m");
    expect(tookTime(t, new Date(2 * 3600000))).toBe("2h");
    expect(tookTime(t, new Date(3 * 86400000))).toBe("3d");
  });
});
