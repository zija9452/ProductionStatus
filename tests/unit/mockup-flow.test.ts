import { describe, expect, it } from "vitest";
import { allowedActions, backLabel, NOTE_MSG, planMove, type Actor, type MockupState } from "@/lib/domain/mockup-flow";

const admin: Actor = { role: "admin" };
const inch: Actor = { role: "incharge", department: "mockup" };
const filingInch: Actor = { role: "incharge", department: "filing" };
const ali: Actor = { role: "designer", department: "mockup", userId: "ali" };
const sara: Actor = { role: "designer", department: "mockup", userId: "sara" };
const cust: Actor = { role: "customer", ownsRequest: true };
const other: Actor = { role: "customer", ownsRequest: false };
const st = (at: MockupState["at"], pendingRev: number | null = null, designerId: string | null = null): MockupState => ({ at, pendingRev, designerId });

describe("allowedActions", () => {
  it("admin: new → forward/ask; pending → send/back; elsewhere nothing", () => {
    expect(allowedActions(admin, st("admin"))).toEqual(["forward", "ask"]);
    expect(allowedActions(admin, st("admin", 1))).toEqual(["send", "back"]);
    expect(allowedActions(admin, st("incharge"))).toEqual([]);
  });
  it("mockup incharge only; filing incharge never", () => {
    expect(allowedActions(inch, st("incharge"))).toEqual(["assign"]);
    expect(allowedActions(inch, st("incharge", 2))).toEqual(["approve", "back"]);
    expect(allowedActions(filingInch, st("incharge"))).toEqual([]);
  });
  it("only the assigned designer", () => {
    expect(allowedActions(ali, st("designer", null, "ali"))).toEqual(["submit"]);
    expect(allowedActions(sara, st("designer", null, "ali"))).toEqual([]);
  });
  it("customer only on their own request, only while it is with them", () => {
    expect(allowedActions(cust, st("client"))).toEqual(["c_approve", "c_changes"]);
    expect(allowedActions(cust, st("client_q"))).toEqual(["c_reply"]);
    expect(allowedActions(cust, st("admin"))).toEqual([]);
    expect(allowedActions(other, st("client"))).toEqual([]);
  });
});

describe("planMove", () => {
  it("forward starts the job and goes to the incharge", () => {
    const m = planMove("forward", st("admin"), { note: "" });
    expect(m).toMatchObject({ to: "incharge", action: "Forwarded", start: true, backs: 0 });
  });
  it("ask needs a question and posts it as a message", () => {
    expect(planMove("ask", st("admin"), { note: " " })).toEqual({ error: NOTE_MSG.ask });
    expect(planMove("ask", st("admin"), { note: "Vector logo?" })).toMatchObject({ to: "client_q", message: { from: "admin", text: "Vector logo?" } });
  });
  it("assign needs a designer", () => {
    expect(planMove("assign", st("incharge"), { note: "" })).toEqual({ error: NOTE_MSG.designer });
    expect(planMove("assign", st("incharge"), { note: "", designerId: "ali" }, { newDesigner: "Ali" }))
      .toMatchObject({ to: "designer", action: "Assigned to Ali", toLabel: "Mockup Designer · Ali", setDesigner: "ali" });
  });
  it("submit needs files and bumps the revision", () => {
    expect(planMove("submit", st("designer", null, "ali"), { note: "", files: 0 })).toEqual({ error: NOTE_MSG.files });
    expect(planMove("submit", st("designer", null, "ali"), { note: "", files: 2 })).toMatchObject({ to: "incharge", revBump: true });
  });
  it("an Incharge who designed it themselves skips their own review: straight to Admin", () => {
    expect(planMove("submit", st("designer", null, "subhan"), { note: "", files: 1, selfReview: true }))
      .toMatchObject({ to: "admin", toLabel: "Admin", revBump: true });
  });
  it("every send-back needs a note and counts", () => {
    expect(planMove("back", st("incharge"), { note: "" })).toEqual({ error: NOTE_MSG.back });
    expect(planMove("back", st("incharge"), { note: "Which crest?" })).toMatchObject({ to: "admin", backs: 1, clearPending: false });
    expect(planMove("back", st("incharge", 1, "ali"), { note: "Collar round" }, { designer: "Ali" })).toMatchObject({ to: "designer", backs: 1, clearPending: true, toLabel: "Mockup Designer · Ali" });
    expect(planMove("back", st("designer", null, "ali"), { note: "Which colour?" })).toMatchObject({ to: "incharge", backs: 1 });
    expect(planMove("back", st("admin", 1), { note: "Too dark" })).toMatchObject({ to: "incharge", backs: 1 });
  });
  it("admin send marks the revision as sent", () =>
    expect(planMove("send", st("admin", 1), { note: "" })).toMatchObject({ to: "client", markSent: true }));
  it("customer approve, changes and reply", () => {
    expect(planMove("c_approve", st("client"), { note: "" })).toMatchObject({ to: "done", action: "Approved" });
    expect(planMove("c_changes", st("client"), { note: "" })).toMatchObject({ to: "admin" });
    expect(planMove("c_changes", st("client"), { note: "Gold collar" })).toMatchObject({ to: "admin", customerChanges: 1 });
    expect(planMove("c_reply", st("client_q"), { note: "" })).toEqual({ error: NOTE_MSG.reply });
    expect(planMove("c_reply", st("client_q"), { note: "Sent" })).toMatchObject({ to: "admin", action: "Customer replied" });
  });
});

it("back labels follow the prototype", () => {
  expect(backLabel(st("admin", 1))).toBe("↩ Back to Incharge");
  expect(backLabel(st("incharge"))).toBe("↩ Back to Admin");
  expect(backLabel(st("incharge", 1))).toBe("↩ Back to Designer");
  expect(backLabel(st("designer"))).toBe("↩ Back to Incharge with query");
});

describe("approval while the mockup waits for the customer", () => {
  it("customer: Approve or Request changes; Admin can record an approval given by phone", () => {
    expect(allowedActions(cust, st("client"))).toEqual(["c_approve", "c_changes"]);
    expect(allowedActions(admin, st("client"))).toEqual(["admin_approve"]);
    expect(allowedActions(admin, st("incharge"))).toEqual([]);
  });
  it("approve needs no note; request changes needs none either and comes back to Admin", () => {
    expect(planMove("c_approve", st("client"), { note: "" })).toMatchObject({ to: "done" });
    expect(planMove("c_changes", st("client"), { note: "" })).toMatchObject({ to: "admin", customerChanges: 1, message: { from: "system" } });
    expect(planMove("admin_approve", st("client"), { note: "" })).toMatchObject({ to: "done", fromLabel: "Admin", action: "Approved by Admin for the customer" });
  });
});
