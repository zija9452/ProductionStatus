import { describe, expect, it } from "vitest";
import { customerNotifText, notifText, reachesAdmin, reachesCustomer } from "@/lib/domain/notifications";

describe("notifText", () => {
  it("names new requests by type", () => {
    expect(notifText({ action: "Submitted" }, "mockup")).toEqual({ text: "New mockup request", tone: "new" });
    expect(notifText({ action: "Submitted" }, "order")).toEqual({ text: "New order request", tone: "new" });
  });
  it("customer messages and replies", () => {
    expect(notifText({ action: "Customer message" }, "mockup").tone).toBe("msg");
    expect(notifText({ action: "Customer replied" }, "order")).toEqual({ text: "Customer replied", tone: "msg" });
    expect(notifText({ action: "Customer requested changes" }, "mockup")).toEqual({ text: "Customer wants changes", tone: "change" });
  });
  it("incharge approval is ready for review; anything else keeps its action", () => {
    expect(notifText({ action: "Approved by Incharge" }, "mockup")).toEqual({ text: "Ready for your review", tone: "review" });
    expect(notifText({ action: "Sent back" }, "order").text).toBe("Sent back");
  });
});

describe("reachesAdmin", () => {
  it("only moves to Admin", () => {
    expect(reachesAdmin("Admin")).toBe(true);
    expect(reachesAdmin("Mockup Incharge")).toBe(false);
    expect(reachesAdmin("Customer")).toBe(false);
  });
});

describe("customer notifications", () => {
  it("mockup sent, J&S message and question show the note", () => {
    expect(customerNotifText({ action: "Sent to customer", toLabel: "Customer" }, "mockup")).toEqual({ text: "Your mockup is ready for approval", tone: "new", showNote: true });
    expect(customerNotifText({ action: "Replied to customer", toLabel: "Customer" }, "order").text).toBe("J&S sent you a message");
    expect(customerNotifText({ action: "Question to customer", toLabel: "Customer" }, "mockup").showNote).toBe(true);
  });
  it("dispatch hides the production note", () => {
    expect(customerNotifText({ action: "Packing completed", toLabel: "Dispatched" }, "order")).toEqual({ text: "Your order is dispatched", tone: "review", showNote: false });
  });
  it("only moves to the customer and dispatch reach the customer, never production stages", () => {
    expect(reachesCustomer("Customer")).toBe(true);
    expect(reachesCustomer("Dispatched")).toBe(true);
    expect(reachesCustomer("Stitching")).toBe(false);
    expect(reachesCustomer("Admin")).toBe(false);
  });
});

describe("Incharge and designer notifications", () => {
  it("finds who a row is for", async () => {
    const { teamTarget } = await import("@/lib/domain/notifications");
    expect(teamTarget("Mockup Incharge")).toEqual({ role: "incharge", dept: "mockup" });
    expect(teamTarget("Filing Designer · Ali")).toEqual({ role: "designer", dept: "filing" });
    expect(teamTarget("Admin")).toBeNull();
    expect(teamTarget("Customer")).toBeNull();
    expect(teamTarget("Printing")).toBeNull();
  });
  it("says what happened and opens the right chat", async () => {
    const { teamNotifText } = await import("@/lib/domain/notifications");
    expect(teamNotifText({ action: "Forwarded", fromLabel: "Admin" }, "incharge")).toEqual({ text: "New job from Admin", tone: "new", chat: "admin_incharge" });
    expect(teamNotifText({ action: "Message from Admin", fromLabel: "Admin" }, "incharge").chat).toBe("admin_incharge");
    expect(teamNotifText({ action: "Submitted Rev 2", fromLabel: "Mockup Designer · Ali" }, "incharge")).toEqual({ text: "Rev 2 ready for your review", tone: "review", chat: "incharge_designer" });
    expect(teamNotifText({ action: "Message from Designer", fromLabel: "Mockup Designer · Ali" }, "incharge").chat).toBe("incharge_designer");
    expect(teamNotifText({ action: "Sent back", fromLabel: "Admin" }, "incharge").text).toBe("Admin sent it back");
    expect(teamNotifText({ action: "Sent back", fromLabel: "Mockup Designer · Ali" }, "incharge").text).toBe("The designer sent it back");
    expect(teamNotifText({ action: "Assigned to Ali", fromLabel: "Mockup Incharge" }, "designer")).toEqual({ text: "New job for you", tone: "new", chat: "incharge_designer" });
    expect(teamNotifText({ action: "Message from Incharge", fromLabel: "Mockup Incharge" }, "designer").text).toBe("Message from the Incharge");
    expect(teamNotifText({ action: "Sent back", fromLabel: "Mockup Incharge" }, "designer").text).toBe("Sent back to you");
  });
  it("chat rows of every pair are chat steps, not moves", async () => {
    const { CHAT_ACTIONS } = await import("@/lib/domain/request");
    expect(CHAT_ACTIONS).toEqual(expect.arrayContaining(["Message from Admin", "Message from Designer", "Message from Incharge"]));
  });
});

describe("adminNotifChat", () => {
  it("opens the Incharge chat for anything the Incharge sent, the customer chat otherwise", async () => {
    const { adminNotifChat } = await import("@/lib/domain/notifications");
    expect(adminNotifChat("Mockup Incharge")).toBe("admin_incharge");
    expect(adminNotifChat("Filing Incharge")).toBe("admin_incharge");
    expect(adminNotifChat("Customer")).toBe("customer");
  });
});

describe("order parts on hold (014)", () => {
  it("Admin's bell when a held part is released; the customer's when one is cancelled", () => {
    expect(notifText({ action: "Design approved · ready to start" }, "order")).toEqual({ text: "Design approved, ready to start", tone: "new" });
    expect(customerNotifText({ action: "Cancelled by Admin", toLabel: "Customer" }, "order")).toEqual({ text: "An article of your order was cancelled", tone: "change", showNote: true });
  });
});
