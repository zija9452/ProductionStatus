import { describe, expect, it } from "vitest";
import { articleVersions, CHANGE_MSG, planChangeDecision, planChangeRequest, planCustomerOnRev, REV_MSG, sentRevs } from "@/lib/domain/articles";

describe("customer answers on any Rev they were sent (owner 2026-11-04/05)", () => {
  const sent = [1, 3];
  it("✓ any sent Rev, any time, also while new pictures are being made", () => {
    expect(planCustomerOnRev({ stage: "client" }, "ok", 1, sent, "")).toEqual({ approve: true, baseRev: 1 });
    expect(planCustomerOnRev({ stage: "designer" }, "ok", 1, sent, "")).toEqual({ approve: true, baseRev: 1 });
  });
  it("not on an approved article, a Rev never sent, or changes without a note", () => {
    expect(planCustomerOnRev({ stage: "approved" }, "ok", 1, sent, "")).toEqual({ error: REV_MSG.done });
    expect(planCustomerOnRev({ stage: "client" }, "ok", 2, sent, "")).toEqual({ error: REV_MSG.notSent });
    expect(planCustomerOnRev({ stage: "client" }, "changes", 1, sent, " ")).toEqual({ error: REV_MSG.note });
  });
  it("changes when it waits for them go to Admin; an older Rev becomes the base", () => {
    expect(planCustomerOnRev({ stage: "client" }, "changes", 1, sent, "x")).toEqual({ approve: false, to: "admin", add: false, logRev: 3, baseRev: 1 });
    expect(planCustomerOnRev({ stage: "client" }, "changes", 3, sent, "x")).toEqual({ approve: false, to: "admin", add: false, logRev: 3, baseRev: null });
  });
  it("more changes while it is being designed stay where it is", () => {
    expect(planCustomerOnRev({ stage: "designer" }, "changes", 3, sent, "x")).toEqual({ approve: false, to: "designer", add: true, logRev: 3, baseRev: null });
  });
  it("sent revisions of one article", () => {
    expect(sentRevs([{ itemId: "a", action: "Sent to customer", rev: 3 }, { itemId: "a", action: "Sent to customer", rev: 1 }, { itemId: "b", action: "Sent to customer", rev: 2 }], "a")).toEqual([1, 3]);
  });
  it("Rev 4 not sent yet: more changes count in Rev 4 (no new number)", () => {
    // Pictures at revs 1, 3 (sent), 5 (Rev 3 made, not sent) and next 6. Customer asked on 1 and 3; more changes logged on 3.
    const v = articleVersions([1, 3, 5, 6], [1, 3, 3]);
    expect(v.get(5)).toBe("3");
    expect(v.get(6)).toBe("3.1");
  });
});

describe("change request on an approved article (owner 2026-11-05)", () => {
  const ok = { stage: "approved" as const, approvedRev: 1 };
  it("customer asks; nothing changes yet", () => {
    expect(planChangeRequest(ok, "approve", 3, [1, 3], "")).toEqual({ ok: true });
    expect(planChangeRequest(ok, "changes", 1, [1, 3], "bigger logo")).toEqual({ ok: true });
    expect(planChangeRequest(ok, "approve", 1, [1, 3], "")).toEqual({ error: CHANGE_MSG.sameRev });
    expect(planChangeRequest(ok, "changes", 3, [1, 3], " ")).toEqual({ error: REV_MSG.note });
    expect(planChangeRequest(ok, "approve", 2, [1, 3], "")).toEqual({ error: REV_MSG.notSent });
    expect(planChangeRequest({ stage: "client", approvedRev: null }, "approve", 1, [1], "")).toEqual({ error: CHANGE_MSG.notApproved });
  });
  it("Admin accepts or declines (a reason for the customer)", () => {
    const a = { stage: "approved" as const, changeReqRev: 3, changeReqKind: "approve" as const };
    expect(planChangeDecision(a, true, "")).toEqual({ set: "approve" });
    expect(planChangeDecision({ ...a, changeReqKind: "changes" }, true, "")).toEqual({ error: CHANGE_MSG.reopen });
    expect(planChangeDecision(a, false, "")).toEqual({ error: CHANGE_MSG.reason });
    expect(planChangeDecision(a, false, "printing started")).toEqual({ set: "decline" });
    expect(planChangeDecision({ ...a, changeReqRev: null }, true, "")).toEqual({ error: CHANGE_MSG.none });
  });
});
