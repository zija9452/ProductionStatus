import { describe, expect, it } from "vitest";
import { type Actor } from "@/lib/domain/mockup-flow";
import { allowedOrderActions, deadlineOk, isMachine, sampleReceived, TP_AT_CAMERA, TP_RECEIVED, orderHolderLabel, ORDER_NOTE_MSG, canApproveTpRev, inTestPrint, lastTpRev, nextPrintVersion, tpApproved, tpChangePending, planOrderMove, printVersion, productionTarget, testPrintReturn, testPrintRounds, tpPhotos, type OrderState } from "@/lib/domain/order-flow";

const admin: Actor = { role: "admin" };
const finch: Actor = { role: "incharge", department: "filing" };
const minch: Actor = { role: "incharge", department: "mockup" };
const usman: Actor = { role: "designer", department: "filing", userId: "usman" };
const st = (o: Partial<OrderState>): OrderState => ({ at: "admin", pendingRev: null, designerId: null, rev: 0, kind: "new", canReuse: false, testPrint: "none", ...o });
const items = [{ id: "j", categoryName: "Jersey" }, { id: "s", categoryName: "Shorts" }];

describe("allowedOrderActions", () => {
  it("admin: new → forward/ask; sent to admin with a print file → release/back", () => {
    expect(allowedOrderActions(admin, st({}))).toEqual(["forward", "ask"]);
    expect(allowedOrderActions(admin, st({ pendingRev: 1, rev: 1 }))).toEqual(["release", "back"]);
  });
  it("a new order's first visit at the Filing Incharge has no production option", () =>
    expect(allowedOrderActions(finch, st({ at: "incharge" }))).toEqual(["assign"]));
  it("an add-on's first visit is assign only, no reuse (owner 2026-11-23)", () => {
    expect(allowedOrderActions(finch, st({ at: "incharge", kind: "addon", canReuse: true }))).toEqual(["assign"]);
    expect(allowedOrderActions(finch, st({ at: "incharge", kind: "addon", canReuse: false }))).toEqual(["assign"]);
  });
  it("after the Checker: production or back (no Admin step, owner 2026-11-07)", () =>
    expect(allowedOrderActions(finch, st({ at: "incharge", pendingRev: 1, rev: 1 }))).toEqual(["produce", "back"]));
  it("mockup staff never act on orders; only the assigned filing designer", () => {
    expect(allowedOrderActions(minch, st({ at: "incharge" }))).toEqual([]);
    expect(allowedOrderActions(usman, st({ at: "designer", designerId: "usman" }))).toEqual(["submit"]);
    expect(allowedOrderActions(usman, st({ at: "designer", designerId: "bilal" }))).toEqual([]);
  });
});

describe("planOrderMove", () => {
  it("production goes to Printing when any article is printed; notes plain articles", () => {
    const m = planOrderMove("produce", st({ at: "incharge", pendingRev: 2, rev: 2 }), { note: "", items, routes: { j: "printing", s: "cutting" } });
    expect(m).toMatchObject({ to: "printing", sendRev: 2, start: true, note: "Shorts straight to Cutting", clearPending: true });
  });
  it("all plain → straight to Cutting", () =>
    expect(planOrderMove("produce", st({ at: "incharge", pendingRev: 1, rev: 1 }), { note: "", items, routes: { j: "cutting", s: "cutting" } }))
      .toMatchObject({ to: "cutting", note: "" }));
  it("routes must cover every article", () =>
    expect(planOrderMove("produce", st({ at: "incharge", pendingRev: 1, rev: 1 }), { note: "", items, routes: { j: "printing" } }))
      .toEqual({ error: ORDER_NOTE_MSG.routes }));
  it("reuse sends Rev 1 of the previous order's files", () =>
    expect(planOrderMove("reuse", st({ at: "incharge", kind: "addon", canReuse: true }), { note: "", items, routes: { j: "printing", s: "printing" } }, { reuseFrom: "OR-2150" }))
      .toMatchObject({ to: "printing", sendRev: 1, action: "Add-on · reused print files from OR-2150" }));
  it("send-backs need a note and count", () => {
    expect(planOrderMove("back", st({ at: "incharge" }), { note: "", items })).toEqual({ error: ORDER_NOTE_MSG.back });
    expect(planOrderMove("back", st({ at: "incharge", pendingRev: 1, rev: 1, designerId: "u" }), { note: "Font wrong", items }, { designer: "Usman" }))
      .toMatchObject({ to: "designer", backs: 1, clearPending: true, toLabel: "Filing Designer · Usman" });
  });
  it("submit needs files", () =>
    expect(planOrderMove("submit", st({ at: "designer", designerId: "u" }), { note: "", items, files: 0 })).toEqual({ error: ORDER_NOTE_MSG.files }));
});

describe("Filing Checker (owner 2026-11-07)", () => {
  const checker = { role: "checker" as const, userId: "k" };
  it("the designer's files go to the Checker first", () =>
    expect(planOrderMove("submit", st({ at: "designer", designerId: "u" }), { note: "", items, files: 2 }))
      .toMatchObject({ to: "checker", toLabel: "Filing Checker", revBump: true }));
  it("the Checker sends them to the Incharge or back to the designer", () => {
    expect(allowedOrderActions(checker, st({ at: "checker", pendingRev: 2, rev: 2 }))).toEqual(["checked", "back"]);
    expect(allowedOrderActions(checker, st({ at: "incharge", pendingRev: 2, rev: 2 }))).toEqual([]);
    expect(planOrderMove("checked", st({ at: "checker", pendingRev: 2, rev: 2 }), { note: "", items }))
      .toMatchObject({ to: "incharge", action: "Checked", fromLabel: "Filing Checker", toLabel: "Filing Incharge" });
    expect(planOrderMove("back", st({ at: "checker", pendingRev: 2, rev: 2 }), { note: "Front logo wrong", items }))
      .toMatchObject({ to: "designer", backs: 1, clearPending: true });
    expect(planOrderMove("back", st({ at: "checker", pendingRev: 2, rev: 2 }), { note: "", items })).toEqual({ error: ORDER_NOTE_MSG.back });
  });
  it("Checker off: another Filing Designer checks, or straight to the Incharge", () => {
    const hira = { role: "designer" as const, department: "filing" as const, userId: "hira" };
    const sent = planOrderMove("submit", st({ at: "designer", designerId: "u" }), { note: "", items, files: 1, checkTo: { id: "hira", name: "Hira" } });
    expect(sent).toMatchObject({ to: "checker", toLabel: "Filing Checker · Hira", setChecker: "hira" });
    expect(planOrderMove("submit", st({ at: "designer", designerId: "u" }), { note: "", items, files: 1, checkTo: "incharge" }))
      .toMatchObject({ to: "incharge", toLabel: "Filing Incharge" });
    const s = st({ at: "checker", pendingRev: 2, rev: 2, checkerId: "hira" });
    expect(allowedOrderActions(hira, s)).toEqual(["checked", "back"]);
    // The Checker leaves it to the one chosen.
    expect(allowedOrderActions(checker, s)).toEqual([]);
    expect(allowedOrderActions({ ...hira, userId: "samra" }, s)).toEqual([]);
    expect(planOrderMove("checked", s, { note: "", items })).toMatchObject({ to: "incharge", setChecker: null });
  });
});

it("production target", () => {
  expect(productionTarget(["cutting", "printing"])).toBe("printing");
  expect(productionTarget(["cutting"])).toBe("cutting");
});

describe("Admin assigns a new order (owner 2026-11-06)", () => {
  it("to the Filing Incharge by default, or straight to a Filing Designer", () => {
    expect(planOrderMove("forward", st({}), { note: "", items })).toMatchObject({ to: "incharge", start: true });
    expect(planOrderMove("forward", st({}), { note: "", designerId: "usman", items }, { newDesigner: "Usman" }))
      .toMatchObject({ to: "designer", setDesigner: "usman", start: true, action: "Assigned to Usman", fromLabel: "Admin" });
    expect(allowedOrderActions(usman, st({ at: "designer", designerId: "usman" }))).toEqual(["submit"]);
  });
});

describe("test print (spec 012)", () => {
  const cust: Actor = { role: "customer", ownsRequest: true };
  it("Incharge sends the designer's one-size file to Printing as a test print", () => {
    const s = st({ at: "incharge", pendingRev: 1, rev: 1, testPrint: "needed" });
    expect(allowedOrderActions(finch, s)).toEqual(["test_print", "back"]);
    expect(planOrderMove("test_print", s, { note: "", items })).toMatchObject({ to: "printing", testPrint: "printing", clearPending: true, sendRev: 1 });
  });
  it("Cutting completing a test print sends it to Camera (owner 2026-11-11)", () => {
    expect(testPrintReturn("cutting", "printing")).toMatchObject({ to: "camera", testPrint: "ready", fromLabel: "Cutting", toLabel: "Camera" });
    expect(testPrintReturn("transfer", "printing")).toBeNull();
    expect(testPrintReturn("printing", "printing")).toBeNull();
    expect(testPrintReturn("cutting", "none")).toBeNull();
    expect(testPrintReturn("cutting", "approved")).toBeNull();
  });
  it("TP Rev history: one round per sample, with the customer's answer", () => {
    const t = (d: number) => new Date(2026, 10, d);
    const h = (action: string, d: number, extra: Partial<{ fromLabel: string; rev: number; note: string }> = {}) =>
      ({ action, at: t(d), fromLabel: extra.fromLabel ?? "x", rev: extra.rev ?? 1, note: extra.note ?? "" });
    const rounds = testPrintRounds([
      h("Forwarded", 1), h("Test print sent to Printing", 2, { rev: 1 }), h("Test print done", 3), h("Test print sent to customer", 4),
      h("Customer requested changes", 5, { fromLabel: "Customer", note: "darker blue" }),
      h("Test print sent to Printing", 6, { rev: 2 }), h("Test print done", 7), h("Test print sent to customer", 8),
      h("Test print approved by Admin for the customer", 9, { fromLabel: "Admin" }), h("Customer requested changes", 10),
    ]);
    expect(rounds).toHaveLength(2);
    expect(rounds[0]).toMatchObject({ n: 1, fileRev: 1, result: "changes", by: "Customer", note: "darker blue" });
    expect(rounds[1]).toMatchObject({ n: 2, fileRev: 2, result: "approved", by: "Admin" });
    // Admin accepts a change request after approval (owner 2026-11-12): the approval comes off for everyone.
    const reopened = testPrintRounds([
      h("Test print sent to Printing", 2, { rev: 1 }), h("Test print sent to customer", 4), h("Test print approved", 5, { fromLabel: "Customer" }),
      h("Test print change requested · Rev 1", 6, { note: "lighter" }), h("Change accepted · test print", 7, { fromLabel: "Admin" }),
      h("Customer requested changes", 7, { fromLabel: "Customer", note: "lighter" }), h("Test print sent to Printing", 8, { rev: 2 }),
    ]);
    expect(tpApproved(reopened)).toBeNull();
    expect(reopened.map((x) => x.result)).toEqual(["changes", null]);
    expect(reopened[0].note).toBe("lighter");
    // The Incharge sending a file back and printing again is still the same TP Rev; only customer changes add one.
    const same = testPrintRounds([h("Test print sent to Printing", 1, { rev: 1 }), h("Test print sent to Cutting", 2, { rev: 2 })]);
    expect(same).toHaveLength(1);
    expect(same[0]).toMatchObject({ n: 1, fileRev: 2 });
    expect(inTestPrint("printing")).toBe(true);
    expect(inTestPrint("approved")).toBe(false);
  });
  it("photos: Camera saves → Filing Incharge checks → Admin → customer (owner 2026-11-16)", () => {
    const camera = { role: "camera" as const, userId: "cam" };
    expect(allowedOrderActions(camera, st({ at: "camera", rev: 1, testPrint: "ready" }))).toEqual(["tp_photos"]);
    expect(allowedOrderActions(camera, st({ at: "printing", rev: 1, testPrint: "printing" }))).toEqual([]);
    expect(allowedOrderActions(finch, st({ at: "camera", rev: 1, testPrint: "ready" }))).toEqual(["back"]);
    // The sample is not right: back to the designer for a new file, test print needed again (owner 2026-11-06).
    expect(planOrderMove("back", st({ at: "camera", rev: 3, testPrint: "ready" }), { note: "brighter red", items }))
      .toMatchObject({ to: "designer", testPrint: "needed", backs: 1, fromLabel: "Filing Incharge" });
    // Camera only saves the photos; they go to the Filing Incharge, who checks them (owner 2026-11-16).
    expect(planOrderMove("tp_photos", st({ at: "camera", testPrint: "ready" }), { note: "", items })).toMatchObject({ to: "incharge", fromLabel: "Camera", toLabel: "Filing Incharge" });
    const checking = st({ at: "incharge", designerId: "usman", rev: 2, testPrint: "ready" });
    expect(allowedOrderActions(finch, checking)).toEqual(["tp_ok", "back"]);
    expect(allowedOrderActions(camera, checking)).toEqual([]);
    expect(allowedOrderActions(usman, checking)).toEqual([]);
    expect(planOrderMove("tp_ok", checking, { note: "", items })).toMatchObject({ to: "admin", toLabel: "Admin" });
    expect(planOrderMove("back", checking, { note: "blurry", items, backTo: "camera" })).toMatchObject({ to: "camera", testPrint: "ready", toLabel: "Camera" });
    expect(planOrderMove("back", checking, { note: "red too dark", items, backTo: "designer" })).toMatchObject({ to: "designer", testPrint: "needed", clearPending: true });
    expect(allowedOrderActions(admin, st({ at: "admin", rev: 1, testPrint: "ready" }))).toEqual(["tp_send", "back"]);
    // Admin sends the photos back (owner 2026-11-11): Camera retakes; the designer makes a new file; or the Incharge.
    const ready = st({ at: "admin", rev: 2, testPrint: "ready" });
    expect(planOrderMove("back", ready, { note: "blurry", items, backTo: "camera" })).toMatchObject({ to: "camera", testPrint: "ready", toLabel: "Camera" });
    expect(planOrderMove("back", ready, { note: "red too dark", items, backTo: "designer" })).toMatchObject({ to: "designer", testPrint: "needed", clearPending: true });
    expect(planOrderMove("back", ready, { note: "see it", items, backTo: "incharge" })).toMatchObject({ to: "incharge", testPrint: "ready" });
    expect(allowedOrderActions(finch, st({ at: "incharge", rev: 2, testPrint: "ready" }))).toEqual(["tp_ok", "back"]);
    expect(planOrderMove("tp_send", st({ at: "admin", testPrint: "ready" }), { note: "", items })).toMatchObject({ to: "client", testPrint: "customer" });
  });
  it("customer approves (→ Incharge, make all sizes) or asks for changes (→ Admin, test print again)", () => {
    const s = st({ at: "client", rev: 1, testPrint: "customer" });
    expect(allowedOrderActions(cust, s)).toEqual(["c_approve", "c_changes"]);
    expect(allowedOrderActions(admin, s)).toEqual(["admin_approve"]);
    expect(planOrderMove("c_approve", s, { note: "", items })).toMatchObject({ to: "admin", toLabel: "Admin", testPrint: "approved" });
    expect(planOrderMove("admin_approve", s, { note: "", items })).toMatchObject({ to: "incharge", testPrint: "approved", fromLabel: "Admin" });
    expect(planOrderMove("c_changes", s, { note: "", items })).toMatchObject({ to: "admin", testPrint: "needed" });
    // Their changes are their chat message naming the Rev, like a mockup's (owner 2026-11-06).
    expect(planOrderMove("c_changes", s, { note: "darker blue", items, tpRev: 1 })).toMatchObject({
      message: { from: "customer", text: "Test print · Rev 1 · changes:\ndarker blue" }, note: "darker blue" });
  });
  it("after approval the Incharge assigns all sizes, then normal production", () => {
    expect(allowedOrderActions(finch, st({ at: "incharge", rev: 1, testPrint: "approved" }))).toEqual(["assign"]);
    expect(allowedOrderActions(finch, st({ at: "incharge", pendingRev: 2, rev: 2, testPrint: "approved" }))).toEqual(["produce", "back"]);
  });
  it("orders without a test print are unchanged", () => {
    expect(allowedOrderActions(finch, st({ at: "incharge", pendingRev: 1, rev: 1 }))).toEqual(["produce", "back"]);
    expect(allowedOrderActions(cust, st({ at: "client" }))).toEqual([]);
  });
});

describe("held and cancelled order parts (014)", () => {
  it("nobody can move them and they say why", () => {
    const s = { at: "hold", rev: 0, pendingRev: null, testPrint: "none", kind: "new", designerId: null, canReuse: false } as never;
    for (const actor of [{ role: "admin" }, { role: "incharge", department: "filing" }, { role: "customer", ownsRequest: true }] as never[]) {
      expect(allowedOrderActions(actor, s)).toEqual([]);
    }
    expect(orderHolderLabel("hold")).toBe("On hold · design not approved");
    expect(orderHolderLabel("cancelled")).toBe("Cancelled");
  });
});

describe("test print photos like a mockup revision (owner 2026-11-06)", () => {
  const f = (id: string, rev: number, isMain = false, scope = "tp_photo") => ({ id, scope, rev, isMain });
  const files = [f("a", 1), f("b", 1, true), f("c", 2, true), f("x", 3, false, "reply")];
  it("one TP Rev's photos, main first; the newest TP Rev", () => {
    expect(tpPhotos(files, 1).map((x) => x.id)).toEqual(["b", "a"]);
    expect(lastTpRev(files)).toBe(2);
    expect(lastTpRev([])).toBeNull();
  });
});

describe("print file versions like a mockup (owner 2026-11-06)", () => {
  const pf = (rev: number) => ({ scope: "print_rev", rev });
  it("Incharge changes keep the number; the customer's test print changes make a new one (owner 2026-11-12: no 1.1)", () => {
    const files = [pf(1), pf(2)];
    expect(printVersion(files, [], 1)).toBe("1");
    expect(printVersion(files, [], 2)).toBe("1");
    const asked = [{ action: "Customer requested changes", rev: 2 }];
    expect(nextPrintVersion(files, asked)).toBe("2");
    expect(printVersion([...files, pf(3), pf(4)], asked, 4)).toBe("2");
    expect(nextPrintVersion([], [])).toBe("1");
  });
});

describe("test print after approval, like a mockup (owner 2026-11-06)", () => {
  const t = (d: number) => new Date(2026, 10, d);
  const h = (action: string, d: number, note = "") => ({ action, at: t(d), fromLabel: "Customer", rev: 1, note });
  const two = [
    h("Test print sent to Printing", 1), h("Test print sent to customer", 2), h("Customer requested changes", 3, "brighter"),
    h("Test print sent to Printing", 4), h("Test print sent to customer", 5),
  ];
  it("any Rev they were sent can be approved while not approved yet", () => {
    const rounds = testPrintRounds(two);
    expect(canApproveTpRev("customer", rounds, 1)).toBeNull();
    expect(canApproveTpRev("approved", rounds, 1)).toMatch(/already approved/);
    expect(canApproveTpRev("customer", rounds, 3)).toMatch(/not sent/);
    // Approving Rev 1 marks Rev 1, not the newest one.
    const after = testPrintRounds([...two, h("Test print approved · Rev 1", 6)]);
    expect(tpApproved(after)?.n).toBe(1);
    expect(after[1].result).toBeNull();
  });
  it("a change asked after approval waits until Admin answers", () => {
    expect(tpChangePending([h("Test print change requested", 1, "logo bigger")])).toMatchObject({ note: "logo bigger" });
    // Like a mockup: changes on a Rev, or approve another Rev instead.
    expect(tpChangePending([h("Test print change requested · Rev 2 · approve", 1)])).toMatchObject({ kind: "approve", n: 2 });
    expect(tpChangePending([h("Test print change requested · Rev 1", 1, "x")])).toMatchObject({ kind: "changes", n: 1 });
    expect(tpChangePending([h("Test print change requested", 1), h("Change declined", 2)])).toBeNull();
    expect(tpChangePending([h("Test print change requested", 1), h("Change accepted · test print", 2)])).toBeNull();
  });
});

describe("machine and deadline (owner 2026-11-11)", () => {
  it("knows the machines (Admin's active list, owner 2026-11-12)", () => {
    const active = ["Mimaki 2-Head", "Grando 2Pass"];
    expect(isMachine("Mimaki 2-Head", active)).toBe(true);
    expect(isMachine("Grando 2Pass", active)).toBe(true);
    expect(isMachine("Epson", active)).toBe(false);
    expect(isMachine(null, active)).toBe(false);
  });
  it("takes a real date from today on", () => {
    const now = new Date("2026-11-11T10:00:00Z");
    expect(deadlineOk("2026-11-18", now)).toBe(true);
    expect(deadlineOk("2026-11-11", now)).toBe(true);
    expect(deadlineOk("2026-11-01", now)).toBe(false);
    expect(deadlineOk("2026-02-30", now)).toBe(false);
    expect(deadlineOk("18/11/2026", now)).toBe(false);
    expect(deadlineOk(null, now)).toBe(false);
  });
});

describe("sample received (owner 2026-11-11)", () => {
  const h = (action: string, d: number) => ({ action, at: new Date(2026, 10, d) });
  it("counts only a Received after the last time it went to Camera", () => {
    expect(sampleReceived([])).toBe(false);
    expect(sampleReceived([h(TP_AT_CAMERA, 1)])).toBe(false);
    expect(sampleReceived([h(TP_AT_CAMERA, 1), h(TP_RECEIVED, 2)])).toBe(true);
    // Sent back, printed again: a new round needs a new Received.
    expect(sampleReceived([h(TP_AT_CAMERA, 1), h(TP_RECEIVED, 2), h(TP_AT_CAMERA, 5)])).toBe(false);
  });
});
