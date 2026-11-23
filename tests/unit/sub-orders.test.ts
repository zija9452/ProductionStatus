import { describe, expect, it } from "vitest";
import { canCancelPart, holdWith, canDispatchGroup, groupStatus, HOLD_MSG, partCode, releases, splitOrder, waitingParts } from "@/lib/domain/sub-orders";

describe("part codes (014)", () => {
  it("OR-n-k, also for one part", () => {
    expect(partCode("OR-1001", 3)).toBe("OR-1001-3");
    expect(partCode("OR-1001", 1)).toBe("OR-1001-1");
  });
});

describe("splitOrder: one part per article", () => {
  const lines = [
    { code: "MR-1", itemId: "a", pending: false },
    { code: "MR-1", itemId: "b", pending: true },
    { code: "OLD", itemId: "c", pending: false, old: true },
  ];
  it("numbers parts in picked order and holds only pending MR articles", () => {
    expect(splitOrder(lines, "new").map((x) => [x.itemId, x.partNo, x.hold])).toEqual([["a", 1, false], ["b", 2, true], ["c", 3, false]]);
  });
  it("never holds an old design or an add-on", () => {
    expect(splitOrder([{ code: "OLD", itemId: "c", pending: true, old: true }], "new")[0].hold).toBe(false);
    expect(splitOrder([{ code: "MR-1", itemId: "b", pending: true }], "addon")[0].hold).toBe(false);
  });
});

describe("releases: an article's approval frees its held parts", () => {
  it("only when it becomes approved with a Rev", () => {
    expect(releases({ stage: "client" }, { stage: "approved", approvedRev: 2 })).toBe(true);
    expect(releases({ stage: "admin" }, { stage: "approved", approvedRev: 1 })).toBe(true);
    expect(releases({ stage: "client" }, { stage: "designer", approvedRev: null })).toBe(false);
    expect(releases({ stage: "approved" }, { stage: "approved", approvedRev: 3 })).toBe(false);
    expect(releases({ stage: "client" }, { stage: "approved", approvedRev: null })).toBe(false);
  });
});

describe("cancel a held part", () => {
  it("Admin only, only while held", () => {
    expect(canCancelPart("hold", "admin")).toBe(true);
    expect(canCancelPart("hold", "incharge")).toBe(false);
    expect(canCancelPart("admin", "admin")).toBe(false);
    expect(HOLD_MSG).toBe("This article is on hold until its design is approved.");
  });
});

describe("dispatch together", () => {
  const p = (at: string, packed = false) => ({ at: at as never, packedAt: packed ? new Date() : null });
  it("waits until every part is packed; cancelled parts don't count", () => {
    expect(canDispatchGroup([p("packing", true), p("printing")])).toBe(false);
    expect(canDispatchGroup([p("packing", true), p("packing", true), p("cancelled")])).toBe(true);
    expect(canDispatchGroup([p("packing", true), p("done")])).toBe(true);
    expect(waitingParts([p("packing", true), p("printing"), p("hold"), p("cancelled")])).toBe(2);
  });
});

describe("groupStatus: one line for the customer", () => {
  const p = (at: string, started = false) => ({ at: at as never, packedAt: null, started });
  it("only Printing to Packing is 'in production'", () => {
    expect(groupStatus([p("admin"), p("admin"), p("hold"), p("hold")])).toBe("2 submitted · 2 waiting for mockup approval");
    expect(groupStatus([{ at: "client", packedAt: null, started: true, testPrint: "customer" }, { at: "hold", packedAt: null }]))
      .toBe("1 test print waiting for your approval · 1 waiting for mockup approval");
    expect(groupStatus([p("admin", true), p("designer", true), p("printing", true)])).toBe("2 preparing print files · 1 in production");
    expect(groupStatus([p("done"), p("done")])).toBe("2 dispatched");
    expect(groupStatus([p("cutting"), p("cancelled")])).toBe("1 in production · 1 cancelled");
  });
});

describe("holdWith: where the held design is", () => {
  it("staff see who, the customer sees J&S or their own turn", () => {
    expect(holdWith("designer", false, "Subhan")).toBe("with the designer · Subhan");
    expect(holdWith("incharge", false)).toBe("with the Mockup Incharge");
    expect(holdWith("admin", false)).toBe("with Admin");
    expect(holdWith("client", false)).toBe("with the customer for approval");
    expect(holdWith("client", true)).toBe("mockup waiting for your approval");
    expect(holdWith("designer", true, "Subhan")).toBe("being designed by J&S");
  });
});
