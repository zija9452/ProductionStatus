import { describe, expect, it } from "vitest";
import {
  canRaise, CF_MSG, cfStatus, hasQuestion, type CfLast, cfCodeFor, confirmationActions, firstHolder, nextStep, validatePieces, type CfActor, type CfState,
} from "@/lib/domain/confirmation";

const designer: CfActor = { role: "designer", department: "filing", userId: "d1" };
const incharge: CfActor = { role: "incharge", department: "filing", userId: "i1" };
const admin: CfActor = { role: "admin", department: null, userId: "a1" };
const part = { type: "order", at: "designer", designerId: "d1", testPrint: "none" };

describe("canRaise", () => {
  it("the part's own Filing Designer while it is with them", () => expect(canRaise(part, designer, false)).toBeNull());
  it("not another designer", () => expect(canRaise(part, { ...designer, userId: "d2" }, false)).toBe(CF_MSG.notYours));
  it("not a mockup designer", () => expect(canRaise(part, { ...designer, department: "mockup" }, false)).toBe(CF_MSG.notYours));
  it("not once the part has left the designer", () => expect(canRaise({ ...part, at: "checker" }, designer, false)).toBe(CF_MSG.notWithYou));
  it("not on a mockup", () => expect(canRaise({ ...part, type: "mockup" }, designer, false)).toBe(CF_MSG.notWithYou));
  it("not during a test print (owner 2026-11-19)", () => {
    expect(canRaise({ ...part, testPrint: "needed" }, designer, false)).toBe(CF_MSG.testPrint);
    expect(canRaise({ ...part, testPrint: "customer" }, designer, false)).toBe(CF_MSG.testPrint);
  });
  it("after an approved test print", () => expect(canRaise({ ...part, testPrint: "approved" }, designer, false)).toBeNull());
  it("not while a whole-order one is open", () => expect(canRaise(part, designer, true)).toBe(CF_MSG.wholeOpen));
});

describe("firstHolder", () => {
  it("goes to the Filing Incharge", () => expect(firstHolder(false)).toBe("incharge"));
  it("an Incharge who designs asks Admin straight", () => expect(firstHolder(true)).toBe("admin"));
  it("Send to Admin (owner 2026-11-19)", () => expect(firstHolder(false, "admin")).toBe("admin"));
  it("Send to Incharge is the default", () => expect(firstHolder(false, "incharge")).toBe("incharge"));
});

const st = (holder: CfState["holder"], dir: CfState["dir"]): CfState => ({ holder, dir, status: "open" });

describe("confirmationActions", () => {
  it("Incharge with the question: answer or pass to Admin", () => expect(confirmationActions(incharge, st("incharge", "ask"))).toEqual(["answer", "pass_up"]));
  // Or ask Admin again (owner 2026-11-21).
  it("Incharge with Admin's answer: pass to the designer, or ask Admin again", () => expect(confirmationActions(incharge, st("incharge", "answer"))).toEqual(["pass_down", "reask"]));
  it("Admin with the question: answer", () => expect(confirmationActions(admin, st("admin", "ask"))).toEqual(["answer"]));
  it("Admin cannot act on one held by the Incharge (no cancel, owner 2026-11-19)", () => expect(confirmationActions(admin, st("incharge", "ask"))).toEqual([]));
  it("the Incharge cannot act while Admin holds it", () => expect(confirmationActions(incharge, st("admin", "ask"))).toEqual([]));
  it("a mockup Incharge cannot act", () => expect(confirmationActions({ ...incharge, department: "mockup" }, st("incharge", "ask"))).toEqual([]));
  it("the designer has nothing to press", () => expect(confirmationActions(designer, st("incharge", "ask"))).toEqual([]));
  it("nothing on a closed one", () => expect(confirmationActions(admin, { ...st("admin", "ask"), status: "confirmed" })).toEqual([]));
});

describe("nextStep (step by step both ways, owner 2026-11-19)", () => {
  it("Incharge answers: confirmed with the designer", () =>
    expect(nextStep(st("incharge", "ask"), "answer", false)).toEqual({ holder: "designer", dir: "answer", status: "confirmed" }));
  it("Incharge passes up: Admin holds the question", () =>
    expect(nextStep(st("incharge", "ask"), "pass_up", false)).toEqual({ holder: "admin", dir: "ask", status: "open" }));
  it("Admin answers: back to the Incharge, not the designer", () =>
    expect(nextStep(st("admin", "ask"), "answer", false)).toEqual({ holder: "incharge", dir: "answer", status: "open" }));
  it("Incharge passes the answer down: confirmed", () =>
    expect(nextStep(st("incharge", "answer"), "pass_down", false)).toEqual({ holder: "designer", dir: "answer", status: "confirmed" }));
  it("Admin answers one sent straight to Admin: straight back, confirmed", () =>
    expect(nextStep(st("admin", "ask"), "answer", true)).toEqual({ holder: "designer", dir: "answer", status: "confirmed" }));
  it("Admin answers an Incharge who designs: confirmed with them", () =>
    expect(nextStep(st("admin", "ask"), "answer", true)).toEqual({ holder: "designer", dir: "answer", status: "confirmed" }));
});

describe("asking Admin again (reask)", () => {
  const incharge: CfActor = { role: "incharge", department: "filing", userId: "i1" };
  const withAnswer: CfState = { holder: "incharge", dir: "answer", status: "open" };
  it("the Incharge holding Admin's answer can pass it down or ask again", () =>
    expect(confirmationActions(incharge, withAnswer)).toEqual(["pass_down", "reask"]));
  it("not while the question is still with them", () =>
    expect(confirmationActions(incharge, { ...withAnswer, dir: "ask" })).not.toContain("reask"));
  it("opens with Admin again", () => expect(nextStep(withAnswer, "reask", false)).toEqual({ holder: "admin", dir: "ask", status: "open" }));
});

describe("cfStatus (the Status column)", () => {
  const at = "2026-11-21T06:00:00.000Z";
  const last = (x: Partial<CfLast>): CfLast => ({ ch: "incharge_designer", src: "internal", who: "Hifza", at, admin: false, asker: true, first: true, ...x });
  const s = (status: string, l: CfLast | null) => cfStatus({ status, last: l, customer: "test" });
  it("the designer's question", () => expect(s("open", last({}))).toMatchObject({ label: "Designer asked", tone: "warn", who: "Hifza" }));
  it("asked again", () => expect(s("open", last({ first: false })).label).toBe("Designer asked again"));
  it("the Incharge sent it up", () => expect(s("open", last({ ch: "admin_incharge", asker: false, first: false, who: "Hunain" }))).toMatchObject({ label: "Sent to Admin", tone: "warn" }));
  it("Admin asked the customer", () => expect(s("open", last({ ch: "customer", src: "admin", admin: true, asker: false }))).toMatchObject({ label: "Asked customer", tone: "warn" }));
  it("the customer replied, named as the customer", () => expect(s("open", last({ ch: "customer", src: "customer", asker: false, who: "" }))).toMatchObject({ label: "💬 Customer replied", tone: "ok", who: "test" }));
  it("Admin replied", () => expect(s("open", last({ ch: "admin_incharge", admin: true, asker: false })).label).toBe("Admin replied"));
  it("the Incharge replied to the designer", () => expect(s("open", last({ asker: false, first: false })).label).toBe("Incharge replied"));
  it("closed ones say so", () => {
    expect(s("confirmed", last({})).label).toBe("✓ Confirmed");
    expect(s("cancelled", null).tone).toBe("bad");
  });
});

describe("validatePieces", () => {
  it("takes the ticked rows", () => expect(validatePieces([2, 4], 5, [])).toEqual({ rows: [2, 4] }));
  it("needs at least one", () => expect(validatePieces([], 5, [])).toEqual({ error: CF_MSG.pieces }));
  it("no row twice or outside the sheet", () => {
    expect(validatePieces([2, 2], 5, [])).toEqual({ error: CF_MSG.pieces });
    expect(validatePieces([6], 5, [])).toEqual({ error: CF_MSG.pieces });
    expect(validatePieces([0], 5, [])).toEqual({ error: CF_MSG.pieces });
  });
  it("not a row already held (confirmation or shortfall)", () => expect(validatePieces([3], 5, [3])).toEqual({ error: CF_MSG.held }));
  it("every piece ticked → Whole order", () => expect(validatePieces([1, 2, 3], 3, [])).toEqual({ error: CF_MSG.allPieces }));
  it("nothing left with the held ones → Whole order", () => expect(validatePieces([1, 2], 3, [3])).toEqual({ error: CF_MSG.allPieces }));
  it("every piece, only some parts → the rest goes on", () => expect(validatePieces([1, 2, 3], 3, [], [1, 2, 3])).toEqual({ rows: [1, 2, 3] }));
  it("every piece, one of them whole → still some parts go on", () => expect(validatePieces([1, 2, 3], 3, [], [2])).toEqual({ rows: [1, 2, 3] }));
});

describe("a pieces entry waits for its answer (sfActionsFor)", () => {
  it("nothing to press while waiting, the designer's fix once confirmed", async () => {
    const { sfActionsFor } = await import("@/lib/domain/shortfall");
    const sf = { at: "designer" as const, status: "open", fixed: false, designerId: "d1" };
    expect(sfActionsFor(designer, { ...sf, waiting: true })).toEqual([]);
    expect(sfActionsFor(designer, sf)).toEqual(["fix"]);
  });
});

describe("cfCodeFor", () => {
  it("numbers after the part", () => expect(cfCodeFor("OR-1001-2", 1)).toBe("OR-1001-2-C1"));
});

describe("history kinds of the steps", () => {
  it("each step's text gives its kind", async () => {
    const { historyKind } = await import("@/lib/domain/history-kind");
    const { cfAction } = await import("@/lib/domain/confirmation");
    expect(historyKind(cfAction(null, "asked")).kind).toBe("confirmation_asked");
    expect(historyKind(cfAction("OR-1001-2-C1", "sent to Admin")).kind).toBe("confirmation_passed");
    expect(historyKind(cfAction("OR-1001-2-C1", "answered")).kind).toBe("confirmation_answered");
    expect(historyKind(cfAction(null, "confirmed")).kind).toBe("confirmation_confirmed");
    expect(historyKind(cfAction(null, "cancelled")).kind).toBe("confirmation_cancelled");
  });
});

describe("hasQuestion (owner 2026-11-19: words or a picture)", () => {
  it("words only", () => expect(hasQuestion("Navy?", 0)).toBe(true));
  it("a picture only", () => expect(hasQuestion("  ", 1)).toBe(true));
  it("neither", () => expect(hasQuestion(" ", 0)).toBe(false));
});
