import { describe, expect, it } from "vitest";
import { adminDesignerIds, canWrite, chatActions, chatKey, chatsFor, channelsFor, inChat, inCustomerChat, channelTab, channelTitle, buttonMoves, forwardSendsMockup, testPrintHandOff, moveChannel, moveRev, sendsBackToDesigner, sendsBackToIncharge } from "@/lib/domain/channels";

const admin = { role: "admin" as const, userId: "a", alsoIncharge: false };
const inch = { role: "incharge" as const, userId: "s", alsoIncharge: false };
const ali = { role: "designer" as const, userId: "ali", alsoIncharge: false };

describe("channelsFor", () => {
  it("Admin talks to the customer and the Incharge, and reads the designer chat once there is one", () => {
    expect(channelsFor(admin, { designerId: null, at: "admin" })).toEqual(["customer", "admin_incharge"]);
    expect(channelsFor(admin, { designerId: "ali", at: "designer" })).toEqual(["customer", "admin_incharge", "incharge_designer"]);
  });
  it("Incharge has the designer tab while assigning, or once someone else designs it", () => {
    expect(channelsFor(inch, { designerId: null, at: "incharge" })).toEqual(["admin_incharge", "incharge_designer"]);
    expect(channelsFor(inch, { designerId: "ali", at: "designer" })).toEqual(["admin_incharge", "incharge_designer"]);
    expect(channelsFor(inch, { designerId: "s", at: "designer" })).toEqual(["admin_incharge"]);
    expect(channelsFor(inch, { designerId: null, at: "admin" })).toEqual(["admin_incharge"]);
  });
  it("designer talks only to the Incharge, only on their own job; never the customer", () => {
    expect(channelsFor(ali, { designerId: "ali", at: "designer" })).toEqual(["incharge_designer"]);
    expect(channelsFor(ali, { designerId: "sara", at: "designer" })).toEqual([]);
    expect(channelsFor({ ...ali, userId: "s", alsoIncharge: true }, { designerId: "s", at: "designer" })).toEqual([]);
  });
  it("production has no chats", () => {
    expect(channelsFor({ role: "cutting", userId: "c", alsoIncharge: false }, { designerId: "ali", at: "cutting" })).toEqual([]);
  });
  it("Admin only reads the Incharge ↔ designer chat", () => {
    expect(canWrite("admin", "incharge_designer")).toBe(false);
    expect(canWrite("admin", "admin_incharge")).toBe(true);
    expect(canWrite("incharge", "incharge_designer")).toBe(true);
  });
});

describe("chat tabs and their buttons", () => {
  it("tab labels name the other side", () => {
    const n = { customer: "SS Sports", designer: "Ali" };
    expect(channelTab("customer", "admin", n)).toBe("SS Sports");
    expect(channelTab("admin_incharge", "admin", n)).toBe("Incharge");
    expect(channelTab("admin_incharge", "incharge", n)).toBe("Admin");
    expect(channelTab("incharge_designer", "incharge", n)).toBe("Ali");
    expect(channelTab("incharge_designer", "incharge", { ...n, designer: null })).toBe("Designer");
    expect(channelTab("incharge_designer", "designer", n)).toBe("Incharge");
    expect(channelTab("incharge_designer", "admin", n)).toBe("Incharge ↔ Ali");
  });
  it("each move sits in the tab of the person it goes to", () => {
    expect(chatActions("admin", "admin_incharge", ["forward"])).toEqual(["forward"]);
    expect(chatActions("admin", "customer", ["send", "back"])).toEqual(["send"]);
    expect(chatActions("admin", "admin_incharge", ["send", "back"])).toEqual(["back"]);
    expect(chatActions("incharge", "incharge_designer", ["assign"])).toEqual(["assign"]);
    expect(chatActions("incharge", "admin_incharge", ["approve", "back"])).toEqual(["approve"]);
    expect(chatActions("incharge", "incharge_designer", ["approve", "back"])).toEqual(["back"]);
    expect(chatActions("designer", "incharge_designer", ["submit"])).toEqual([]);
    expect(chatActions("incharge", "admin_incharge", ["produce", "approve", "back"])).toEqual(["approve"]);
  });
});

describe("channelTitle", () => {
  const names = { customer: "SS Sports", incharge: "Mockup Incharge", designer: "Ali" };
  it("names the other side", () => {
    expect(channelTitle("customer", "admin", names)).toBe("Chat with SS Sports");
    expect(channelTitle("admin_incharge", "admin", names)).toBe("Chat with Mockup Incharge");
    expect(channelTitle("admin_incharge", "incharge", names)).toBe("Chat with Admin");
    expect(channelTitle("incharge_designer", "incharge", names)).toBe("Chat with Ali");
    expect(channelTitle("incharge_designer", "designer", names)).toBe("Chat with Mockup Incharge");
  });
});

describe("moveChannel", () => {
  it("puts move notes in the chat of the two people involved", () => {
    expect(moveChannel("Admin", "Mockup Incharge")).toBe("admin_incharge");
    expect(moveChannel("Filing Incharge", "Admin")).toBe("admin_incharge");
    expect(moveChannel("Mockup Incharge", "Mockup Designer · Ali")).toBe("incharge_designer");
    expect(moveChannel("Filing Designer · Ali", "Filing Incharge")).toBe("incharge_designer");
  });
  it("customer and production moves belong to no staff chat", () => {
    expect(moveChannel("Customer", "Admin")).toBeNull();
    expect(moveChannel("Admin", "Customer")).toBeNull();
    expect(moveChannel("Filing Incharge", "Printing")).toBeNull();
  });
});

describe("chat history rows", () => {
  it("the Incharge's message is a chat step (not a move) and rings Admin's bell", async () => {
    const { CHAT_ACTIONS } = await import("@/lib/domain/request");
    const { INCHARGE_MESSAGE } = await import("@/lib/domain/channels");
    const { notifText } = await import("@/lib/domain/notifications");
    expect(CHAT_ACTIONS).toContain(INCHARGE_MESSAGE);
    expect(notifText({ action: INCHARGE_MESSAGE }, "mockup")).toEqual({ text: "Message from the Incharge", tone: "msg" });
  });
});

describe("moveRev", () => {
  it("submit, approval and sending to the customer carry that revision's pictures", () => {
    expect(moveRev({ action: "Submitted Rev 2", rev: 1 })).toBe(2);
    expect(moveRev({ action: "Approved by Incharge", rev: 2 })).toBe(2);
    expect(moveRev({ action: "Sent to customer", rev: 3 })).toBe(3);
  });
  it("other moves carry none", () => {
    expect(moveRev({ action: "Forwarded", rev: 0 })).toBeNull();
    expect(moveRev({ action: "Sent back", rev: 2 })).toBeNull();
    expect(moveRev({ action: "Approved by Incharge", rev: 0 })).toBeNull();
  });
});

describe("sendsBackToDesigner", () => {
  it("only the Incharge, in the designer chat, while a revision waits for their review", () => {
    expect(sendsBackToDesigner("incharge", "incharge_designer", { at: "incharge", pendingRev: 1 })).toBe(true);
    expect(sendsBackToDesigner("incharge", "admin_incharge", { at: "incharge", pendingRev: 1 })).toBe(false);
    expect(sendsBackToDesigner("incharge", "incharge_designer", { at: "designer", pendingRev: null })).toBe(false);
    expect(sendsBackToDesigner("incharge", "incharge_designer", { at: "incharge", pendingRev: null })).toBe(false);
    expect(sendsBackToDesigner("admin", "incharge_designer", { at: "incharge", pendingRev: 1 })).toBe(false);
  });
});

describe("forwardSendsMockup", () => {
  const review = { type: "mockup", at: "admin", pendingRev: 2 };
  const rev2 = [{ scope: "mockup_rev", rev: 2 }, { scope: "mockup_rev", rev: 2 }];
  it("Admin forwarding the pending revision to the customer sends the mockup", () => {
    expect(forwardSendsMockup("admin", "customer", review, rev2)).toBe(true);
    // Article-wise: unchanged articles keep Rev 1 pictures next to the Rev 2 ones.
    expect(forwardSendsMockup("admin", "customer", review, [...rev2, { scope: "mockup_rev", rev: 1 }])).toBe(true);
  });
  it("anything else stays a message", () => {
    expect(forwardSendsMockup("admin", "customer", review, [{ scope: "reply", rev: null }])).toBe(false);
    expect(forwardSendsMockup("admin", "customer", review, [...rev2, { scope: "design", rev: null }])).toBe(false);
    expect(forwardSendsMockup("admin", "customer", review, [{ scope: "mockup_rev", rev: 1 }])).toBe(false);
    expect(forwardSendsMockup("admin", "admin_incharge", review, rev2)).toBe(false);
    expect(forwardSendsMockup("admin", "customer", { ...review, at: "incharge" }, rev2)).toBe(false);
    expect(forwardSendsMockup("admin", "customer", { ...review, type: "order" }, rev2)).toBe(false);
  });
});

describe("Admin works by message and forward", () => {
  it("a message to the Incharge while Admin reviews sends it back", () => {
    expect(sendsBackToIncharge("admin", "admin_incharge", { at: "admin", pendingRev: 2 })).toBe(true);
    expect(sendsBackToIncharge("admin", "admin_incharge", { at: "admin", pendingRev: null })).toBe(false);
    expect(sendsBackToIncharge("admin", "admin_incharge", { at: "incharge", pendingRev: 2 })).toBe(false);
    expect(sendsBackToIncharge("admin", "customer", { at: "admin", pendingRev: 2 })).toBe(false);
    expect(sendsBackToIncharge("incharge", "admin_incharge", { at: "admin", pendingRev: 2 })).toBe(false);
  });
  it("Admin gets no Send-mockup / Back buttons; others keep theirs", () => {
    expect(buttonMoves("admin", ["send", "back"])).toEqual([]);
    expect(buttonMoves("admin", ["forward"])).toEqual([]);
    expect(buttonMoves("incharge", ["approve", "back"])).toEqual(["approve", "back"]);
  });
});

describe("testPrintHandOff (spec 012)", () => {
  const ready = { type: "order", at: "incharge", testPrint: "ready" };
  it("Incharge sending photos of the ready sample to Admin hands the order to Admin", () => {
    expect(testPrintHandOff("incharge", "admin_incharge", ready, 2)).toBe("tp_photos");
    expect(testPrintHandOff("incharge", "admin_incharge", ready, 0)).toBeNull();
    expect(testPrintHandOff("incharge", "incharge_designer", ready, 2)).toBeNull();
  });
  it("Admin sending the photos to the customer asks for approval", () => {
    expect(testPrintHandOff("admin", "customer", { ...ready, at: "admin" }, 1)).toBe("tp_send");
    expect(testPrintHandOff("admin", "customer", { ...ready, at: "incharge" }, 1)).toBeNull();
  });
  it("nothing else", () => {
    expect(testPrintHandOff("incharge", "admin_incharge", { ...ready, testPrint: "needed" }, 2)).toBeNull();
    expect(testPrintHandOff("incharge", "admin_incharge", { ...ready, type: "mockup" }, 2)).toBeNull();
  });
  it("these hand-offs are never buttons", () => {
    expect(buttonMoves("admin", ["tp_send", "admin_approve"])).toEqual(["admin_approve"]);
    expect(buttonMoves("incharge", ["tp_photos", "assign"])).toEqual([]);
  });
});

describe("chatsFor (a designer chat per designer, owner 2026-10-28)", () => {
  const r = { designerId: "ali", at: "designer", articleWise: true, designers: ["ali", "sara", "ali", null] };
  it("Incharge and Admin get one chat per designer", () => {
    expect(chatsFor({ role: "incharge", userId: "i", alsoIncharge: false }, r).map(chatKey))
      .toEqual(["admin_incharge", "incharge_designer:ali", "incharge_designer:sara"]);
    expect(chatsFor({ role: "admin", userId: "a", alsoIncharge: false }, r).map(chatKey))
      .toEqual(["customer", "admin_incharge", "incharge_designer:ali", "incharge_designer:sara"]);
  });
  it("a designer only their own; an Incharge designing has none with themselves", () => {
    expect(chatsFor({ role: "designer", userId: "sara", alsoIncharge: false }, r).map(chatKey)).toEqual(["incharge_designer:sara"]);
    expect(chatsFor({ role: "designer", userId: "zed", alsoIncharge: false }, r)).toEqual([]);
    expect(chatsFor({ role: "incharge", userId: "ali", alsoIncharge: true }, r).map(chatKey)).toEqual(["admin_incharge", "incharge_designer:sara"]);
  });
  it("rows belong to their designer's chat; older rows to the request designer", () => {
    const sara = { channel: "incharge_designer" as const, peerId: "sara" };
    expect(inChat(sara, { peerId: "sara" }, "ali")).toBe(true);
    expect(inChat(sara, { peerId: null }, "ali")).toBe(false);
    expect(inChat({ channel: "admin_incharge", peerId: null }, { peerId: null }, "ali")).toBe(true);
  });
});

describe("inCustomerChat", () => {
  it("the mockup sent and the customer's answers on articles", () => {
    expect(inCustomerChat({ action: "Sent to customer", itemId: "a" })).toBe(true);
    expect(inCustomerChat({ action: "Customer requested changes", itemId: "a" })).toBe(true);
    expect(inCustomerChat({ action: "Approved (recorded by Admin)", itemId: "a" })).toBe(true);
    expect(inCustomerChat({ action: "Approved by Incharge", itemId: "a" })).toBe(false);
    expect(inCustomerChat({ action: "Sent back", itemId: "a" })).toBe(false);
    expect(inCustomerChat({ action: "Approved", itemId: null })).toBe(false);
  });
});

describe("Admin ↔ designer chat (owner 2026-11-05)", () => {
  const admin = { role: "admin" as const, userId: "a", alsoIncharge: false };
  const aqsa = { role: "designer" as const, userId: "d1", alsoIncharge: false };
  const r = { designerId: null, at: "designer", articleWise: true, designers: ["d1", "d2"] };
  it("Admin's changes straight to a designer belong to their chat", () => {
    expect(moveChannel("Admin", "Mockup Designer · Aqsa")).toBe("admin_designer");
    expect(moveChannel("Mockup Designer · Aqsa", "Admin")).toBe("admin_designer");
  });
  it("only designers Admin dealt with get the chat", () => {
    const ids = adminDesignerIds({
      history: [{ fromLabel: "Admin", toLabel: "Mockup Designer · Aqsa", peerId: "d1" }, { fromLabel: "Mockup Incharge", toLabel: "Mockup Designer · B", peerId: "d2" }],
      messages: [],
    });
    expect(ids).toEqual(["d1"]);
    expect(chatsFor(admin, { ...r, adminDesigners: ids })).toContainEqual({ channel: "admin_designer", peerId: "d1" });
    expect(chatsFor(admin, { ...r, adminDesigners: ids })).not.toContainEqual({ channel: "admin_designer", peerId: "d2" });
    expect(chatsFor(aqsa, { ...r, adminDesigners: ids })).toContainEqual({ channel: "admin_designer", peerId: "d1" });
    expect(chatsFor({ ...aqsa, userId: "d2" }, { ...r, adminDesigners: ids }).some((c) => c.channel === "admin_designer")).toBe(false);
  });
  it("both sides write; tabs name the other side", () => {
    expect(canWrite("admin", "admin_designer")).toBe(true);
    expect(channelTab("admin_designer", "admin", { customer: "C", designer: "Aqsa" })).toBe("Aqsa");
    expect(channelTab("admin_designer", "designer", { customer: "C", designer: "Aqsa" })).toBe("Admin");
  });
});

describe("chatsFor: an order's designers each have their own chat (owner 2026-11-07)", () => {
  const r = { designerId: "designer2", at: "incharge", designers: ["designer1", "designer2"] };
  it("Incharge and Admin see one chat per designer", () => {
    expect(chatsFor(inch, r).map(chatKey)).toEqual(["admin_incharge", "incharge_designer:designer1", "incharge_designer:designer2"]);
    expect(chatsFor(admin, r).map(chatKey)).toEqual(["customer", "admin_incharge", "incharge_designer:designer1", "incharge_designer:designer2"]);
  });
  it("one designer only: a single plain chat as before", () => {
    expect(chatsFor(inch, { ...r, designers: ["designer2"] }).map(chatKey)).toEqual(["admin_incharge", "incharge_designer"]);
  });
  it("the designer sees only their own", () => {
    expect(chatsFor({ role: "designer", userId: "designer2", alsoIncharge: false }, r).map(chatKey)).toEqual(["incharge_designer:designer2"]);
  });
});
