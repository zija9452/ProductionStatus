import { describe, expect, it } from "vitest";
import { checkerNotifText, customerNotifText, notifText, teamNotifText, type NotifTone, type TeamChat } from "@/lib/domain/notifications";
import { withKind } from "@/lib/domain/history-kind";

/*
 * Typed history (owner 2026-11-17): the bell wording moved from the action text to the row's kind and data. The
 * functions below are the text-based ones as they were, kept as the reference: the new ones must say exactly the same
 * for every action, label and request type.
 */
function legacy_checkerNotifText(action: string): { text: string; tone: NotifTone } {
  const rev = /^Submitted Rev (\d+)/.exec(action);
  if (rev) return { text: "New files to check", tone: "review" };
  // The Checker's chats (owner 2026-11-20).
  if (action === "Message from Designer") return { text: "Message from the designer", tone: "msg" };
  if (action === "Message from Incharge") return { text: "Message from the Incharge", tone: "msg" };
  return { text: action, tone: "review" };
}

function legacy_notifText(action: string, type: "mockup" | "order"): { text: string; tone: NotifTone } {
  if (action === "Submitted") return { text: type === "mockup" ? "New mockup request" : "New order request", tone: "new" };
  if (action === "Article added") return { text: "Customer added an article", tone: "new" };
  // 014: a held order part whose design was just approved.
  if (action === "Design approved · ready to start") return { text: "Design approved, ready to start", tone: "new" };
  if (action === "Customer message") return { text: "Customer message", tone: "msg" };
  if (action === "Customer replied") return { text: "Customer replied", tone: "msg" };
  if (action === "Customer requested changes") return { text: "Customer wants changes", tone: "change" };
  if (action.startsWith("Change requested")) return { text: "Change requested on an approved article", tone: "change" };
  if (action === "Approved by Incharge") return { text: "Ready for your review", tone: "review" };
  // The designer straight to Admin (self review).
  const rev = /^Submitted Rev (\d+)/.exec(action);
  if (rev) return { text: `Rev ${rev[1]} ready for your review`, tone: "review" };
  if (action === "Message from Incharge") return { text: "Message from the Incharge", tone: "msg" };
  if (action === "Message from Designer") return { text: "Message from the designer", tone: "msg" };
  if (action === "Test print photos to Admin") return { text: "Test print photos · send to customer", tone: "review" };
  if (action.startsWith("Test print change requested")) return { text: "Change requested on an approved test print", tone: "change" };
  return { text: action, tone: "review" };
}

function legacy_customerNotifText(action: string, toLabel: string, type: "mockup" | "order"): { text: string; tone: NotifTone; showNote: boolean } {
  // A shipment (owner 2026-11-17): the pieces, courier and tracking number are in the note.
  if (toLabel === "Dispatched" && action === "Partially dispatched") return { text: "Part of your order is dispatched", tone: "review", showNote: true };
  if (toLabel === "Dispatched") return { text: "Your order is dispatched", tone: "review", showNote: action === "Dispatched" };
  if (action === "Sent to customer") return { text: type === "mockup" ? "Your mockup is ready for approval" : "Ready for your check", tone: "new", showNote: true };
  if (action === "Test print sent to customer") return { text: "Your test print is ready for approval", tone: "new", showNote: true };
  if (action === "Question to customer") return { text: "J&S needs your answer", tone: "change", showNote: true };
  if (action === "Replied to customer") return { text: "J&S sent you a message", tone: "msg", showNote: true };
  if (action === "Reopened for changes") return { text: "We are working on your changes", tone: "review", showNote: true };
  if (action === "Reopened for customer") return { text: "An approved article is open again for your answer", tone: "new", showNote: true };
  if (action.startsWith("Change accepted")) return { text: "J&S accepted your change request", tone: "review", showNote: true };
  if (action === "Change declined") return { text: "J&S replied to your change request", tone: "change", showNote: true };
  if (action === "Cancelled by Admin") return { text: "An article of your order was cancelled", tone: "change", showNote: true };
  return { text: action, tone: "review", showNote: false };
}

function legacy_teamNotifText(action: string, fromLabel: string, forRole: "incharge" | "designer"): { text: string; tone: NotifTone; chat: TeamChat } {
  if (forRole === "designer") {
    if (action.startsWith("Assigned to")) return { text: "New job for you", tone: "new", chat: "incharge_designer" };
    if (action === "Message from Incharge") return { text: "Message from the Incharge", tone: "msg", chat: "incharge_designer" };
    // Admin straight to the designer (owner 2026-11-05): their own chat.
    if (action === "Message from Admin") return { text: "Message from Admin", tone: "msg", chat: "admin_designer" };
    if (action === "Sent back") {
      return { text: fromLabel === "Admin" ? "Admin sent changes to you" : fromLabel === "Filing Checker" ? "The Checker sent it back" : "Sent back to you", tone: "change",
        chat: fromLabel === "Admin" ? "admin_designer" : fromLabel === "Filing Checker" ? "checker_designer" : "incharge_designer" };
    }
    return { text: action, tone: "review", chat: "incharge_designer" };
  }
  const rev = /^Submitted Rev (\d+)/.exec(action);
  if (rev) return { text: `Rev ${rev[1]} ready for your review`, tone: "review", chat: "incharge_designer" };
  if (action === "Forwarded") return { text: "New job from Admin", tone: "new", chat: "admin_incharge" };
  if (action === "Checked") return { text: "Checked files ready for you", tone: "review", chat: "checker_incharge" };
  if (action === "Test print done") return { text: "Test print ready · send photos to Admin", tone: "review", chat: "admin_incharge" };
  if (action.startsWith("Test print approved")) return { text: "Test print approved · make all sizes", tone: "review", chat: "incharge_designer" };
  if (action === "Message from Admin") return { text: "Message from Admin", tone: "msg", chat: "admin_incharge" };
  if (action === "Message from Designer") return { text: "Message from the designer", tone: "msg", chat: "incharge_designer" };
  if (action === "Sent back") {
    return fromLabel === "Admin"
      ? { text: "Admin sent it back", tone: "change", chat: "admin_incharge" }
      : { text: "The designer sent it back", tone: "change", chat: "incharge_designer" };
  }
  return { text: action, tone: "review", chat: fromLabel === "Admin" ? "admin_incharge" : "incharge_designer" };
}


const ACTIONS = [
  "Submitted", "Article added", "Design approved · ready to start", "Customer message", "Customer replied",
  "Customer requested changes", "Customer requested changes (recorded by Admin)", "Change requested", "Change requested (approve)",
  "Approved by Incharge", "Approved by Incharge · sent to production", "Submitted Rev", "Submitted Rev 3", "Message from Incharge",
  "Message from Designer", "Message from Admin", "Test print photos to Admin", "Test print photos to Filing Incharge",
  "Test print change requested", "Test print change requested · Rev 2 · approve", "Partially dispatched", "Dispatched",
  "Sent to customer", "Test print sent to customer", "Test print sent to Printing", "Question to customer", "Replied to customer",
  "Reopened for changes", "Reopened for customer", "Change accepted", "Change accepted (approved)", "Change accepted · test print",
  "Change declined", "Cancelled by Admin", "Assigned to Hifza", "Assigned to", "Sent back", "Sent back to Printing", "Forwarded", "Checked",
  "Test print done", "Test print done · photos", "Test print approved", "Test print approved · Rev 2",
  "Test print approved by Admin for the customer", "Approved", "Approved (recorded by Admin)", "Approved by Admin for the customer",
  "Printing completed", "Packed completed", "Shipment completed", "On hold · waiting for design approval", "Deadline changed · 2026-11-19 → 2026-11-17",
  "Priority changed · Normal → Rush", "Shortfall OR-1-S1", "Message marked as handled", "Something else",
];
const FROM = ["Admin", "Filing Checker", "Filing Incharge", "Mockup Incharge", "Customer", "Filing Designer · Hifza", "Printing", "Shipment"];
const TO = ["Admin", "Customer", "Dispatched", "Filing Incharge"];
const TYPES = ["mockup", "order"] as const;

describe("bell wording by kind = the old text-based wording", () => {
  for (const action of ACTIONS) {
    it(action, () => {
      for (const fromLabel of FROM) for (const toLabel of TO) {
        // Rows as read from the DB (kind and data stored) and as built in memory (no kind: from the action).
        for (const row of [withKind({ action, fromLabel, toLabel }), { action, fromLabel, toLabel }]) {
          expect(checkerNotifText(row)).toEqual(legacy_checkerNotifText(action));
          for (const type of TYPES) {
            expect(notifText(row, type)).toEqual(legacy_notifText(action, type));
            expect(customerNotifText(row, type)).toEqual(legacy_customerNotifText(action, toLabel, type));
          }
          for (const role of ["incharge", "designer"] as const) expect(teamNotifText(row, role)).toEqual(legacy_teamNotifText(action, fromLabel, role));
        }
      }
    });
  }
});
