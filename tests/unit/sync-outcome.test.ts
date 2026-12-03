import { describe, expect, it } from "vitest";
import { completeOutcome, reportOutcome, shortfallNextOutcome, refusedGroupMessage } from "@/lib/domain/sync-outcome";

const order = (at: string, openShortfalls = 0) => ({ at, openShortfalls });
const done = (stage: string, actorName: string | null = "Sara") => ({ kind: "stage_completed", stage, actorName });

describe("order Complete sent from a device (FR-024…028)", () => {
  it("still where the worker saw it → apply", () => {
    expect(completeOutcome({ expectAt: "cutting", order: order("cutting"), history: [] })).toEqual({ do: "apply" });
  });
  it("order not found → refused", () => {
    expect(completeOutcome({ expectAt: "cutting", order: null, history: [] })).toMatchObject({ do: "refuse", reason: "not_found" });
  });
  it("a colleague at the same stage already completed it → counts as done, with their name", () => {
    const r = completeOutcome({ expectAt: "cutting", order: order("received"), history: [done("printing"), done("cutting", "Sara"), done("received", "Ali")] });
    expect(r).toEqual({ do: "already_done", message: "Already completed by Sara" });
  });
  it("no name known → 'a colleague'", () => {
    expect(completeOutcome({ expectAt: "cutting", order: order("received"), history: [done("cutting", null)] }))
      .toEqual({ do: "already_done", message: "Already completed by a colleague" });
  });
  it("Packing done by a colleague (packed rows count too)", () => {
    expect(completeOutcome({ expectAt: "packing", order: order("shipment"), history: [{ kind: "packed", actorName: "Ali" }] }))
      .toMatchObject({ do: "already_done" });
  });
  it("Packing with an open shortfall (Admin added one) → not applied, calm words", () => {
    expect(completeOutcome({ expectAt: "packing", order: order("packing", 1), history: [] }))
      .toEqual({ do: "refuse", reason: "shortfall_open", message: "Admin added a shortfall · wait for the missing pieces" });
  });
  it("test print taken back by Admin → not applied ('both kept')", () => {
    const r = completeOutcome({ expectAt: "printing", order: order("admin"), history: [done("designing"), { kind: "tp_change_accepted", actorName: "Admin" }] });
    expect(r).toEqual({ do: "refuse", reason: "taken_back", message: "Taken back by Admin" });
  });
  it("customer approved an earlier Rev (tp_approved) also counts as taken back", () => {
    expect(completeOutcome({ expectAt: "transfer", order: order("admin"), history: [{ kind: "tp_approved", actorName: null }] }))
      .toMatchObject({ reason: "taken_back" });
  });
  it("the newest relevant row decides: completed after a take-back → already done", () => {
    const h = [{ kind: "tp_change_accepted", actorName: "Admin" }, done("cutting", "Sara")];
    expect(completeOutcome({ expectAt: "cutting", order: order("received"), history: h })).toMatchObject({ do: "already_done" });
  });
  it("moved some other way → not applied, plain reason", () => {
    expect(completeOutcome({ expectAt: "cutting", order: order("hold"), history: [] }))
      .toEqual({ do: "refuse", reason: "moved", message: "This order is no longer at Cutting" });
  });
});

describe("shortfall reported from a device (FR-023a)", () => {
  it("order still at the stage → apply (the normal checks still run)", () => {
    expect(reportOutcome({ expectAt: "stitching", order: order("stitching"), history: [] })).toEqual({ do: "apply" });
  });
  it("a colleague completed the order meanwhile → not applied; ask Admin to create it", () => {
    expect(reportOutcome({ expectAt: "stitching", order: order("finishing"), history: [done("stitching", "Ali")] }))
      .toEqual({ do: "refuse", reason: "moved", message: "Already completed by Ali · your shortfall was not saved, ask Admin to create it" });
  });
  it("order moved otherwise → not applied", () => {
    expect(reportOutcome({ expectAt: "stitching", order: order("admin"), history: [] })).toMatchObject({ do: "refuse", reason: "moved" });
  });
});

describe("shortfall card 'next' from a device (FR-023b)", () => {
  const sf = (at: string, status = "open") => ({ at, status });
  it("still at the stage → apply", () => {
    expect(shortfallNextOutcome({ expectAt: "cutting", shortfall: sf("cutting"), history: [] })).toEqual({ do: "apply" });
  });
  it("merged into its order meanwhile → counts as done", () => {
    expect(shortfallNextOutcome({ expectAt: "cutting", shortfall: sf("received", "merged"), history: [] })).toMatchObject({ do: "already_done" });
  });
  it("cancelled by Admin → not applied", () => {
    expect(shortfallNextOutcome({ expectAt: "cutting", shortfall: sf("cutting", "cancelled"), history: [] }))
      .toEqual({ do: "refuse", reason: "cancelled", message: "Cancelled by Admin" });
  });
  it("a colleague sent it on → counts as done", () => {
    expect(shortfallNextOutcome({ expectAt: "cutting", shortfall: sf("received"), history: [done("cutting", "Sara")] }))
      .toEqual({ do: "already_done", message: "Already completed by Sara" });
  });
  it("not found → refused", () => {
    expect(shortfallNextOutcome({ expectAt: "cutting", shortfall: null, history: [] })).toMatchObject({ reason: "not_found" });
  });
});

describe("a refused group", () => {
  it("every action of the group gets the refused part's words", () => {
    expect(refusedGroupMessage("Shortfall", "Only 2 pieces are left")).toBe("Not sent · Shortfall: Only 2 pieces are left");
  });
});

describe("Admin hears about offline work not applied (T046)", () => {
  it("the bell row says so", async () => {
    const { notifText } = await import("@/lib/domain/notifications");
    expect(notifText({ action: "Not applied (offline)", kind: "offline_not_applied" }, "order")).toEqual({ text: "Offline work not applied", tone: "change" });
  });
});

describe("a workflow move pressed offline (staff_action)", () => {
  it("still where and as it was seen → apply", async () => {
    const { staffActionOutcome } = await import("@/lib/domain/sync-outcome");
    expect(staffActionOutcome({ expectAt: "admin", expectRev: 0, request: { at: "admin", rev: 0 } })).toEqual({ do: "apply" });
  });
  it("moved by someone else, or a new Rev meanwhile → not applied, calm words", async () => {
    const { staffActionOutcome } = await import("@/lib/domain/sync-outcome");
    expect(staffActionOutcome({ expectAt: "admin", expectRev: 0, request: { at: "incharge", rev: 0 } }))
      .toEqual({ do: "refuse", reason: "moved", message: "Already moved on by someone else (now with the Filing Incharge)" });
    expect(staffActionOutcome({ expectAt: "incharge", expectRev: 1, request: { at: "incharge", rev: 2 } }))
      .toMatchObject({ do: "refuse", reason: "moved", message: "Changed meanwhile (new revision); open it again" });
  });
  it("not found → refused", async () => {
    const { staffActionOutcome } = await import("@/lib/domain/sync-outcome");
    expect(staffActionOutcome({ expectAt: "admin", expectRev: 0, request: null })).toMatchObject({ reason: "not_found" });
  });
});
