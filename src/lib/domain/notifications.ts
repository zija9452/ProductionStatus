import { dataOf, kindOf, SUBMITTED_PRINT_FILES, type HistoryData } from "./history-kind";

/**
 * Admin notifications (spec 009 part 1): every history row that reaches Admin's inbox is a notification.
 * Pure rules only; reads live in `src/lib/requests/notifications.ts`.
 */

/** History rows with this `to_label` are Admin notifications. */
export const ADMIN_LABEL = "Admin";

/** Rows with this `to_label` ring the Filing Checker (owner 2026-11-07). */
export const CHECKER_LABEL = "Filing Checker";

/** A history row as the bells read it: its kind and data (typed history, owner 2026-11-17), the text only to show. */
export type NotifRow = { action: string; kind?: string | null; data?: HistoryData | null; fromLabel?: string; toLabel?: string };

/** "Submitted Rev 3" (a numbered Rev): its number, else null. */
const numberedRev = (h: NotifRow) => (kindOf(h) === "rev_submitted" ? dataOf(h).rev ?? null : null);

/** The Checker's bell row: the designer's files to check. */
export function checkerNotifText(h: NotifRow): { text: string; tone: NotifTone } {
  if (numberedRev(h) !== null) return { text: "New files to check", tone: "review" };
  // Their chats (owner 2026-11-20).
  if (kindOf(h) === "message_from_designer") return { text: "Message from the designer", tone: "msg" };
  if (kindOf(h) === "message_from_incharge") return { text: "Message from the Incharge", tone: "msg" };
  return { text: h.action, tone: "review" };
}

/** How far back the bell looks, and how many rows it lists. */
export const NOTIF_DAYS = 30;
export const NOTIF_LIMIT = 30;

export type NotifTone = "new" | "msg" | "review" | "change";

/** What Admin's bell row says for a history row ("Submitted", "Customer message", …), by its kind. */
export function notifText(h: NotifRow, type: "mockup" | "order"): { text: string; tone: NotifTone } {
  const k = kindOf(h);
  const d = dataOf(h);
  if (k === "submitted") return { text: type === "mockup" ? "New mockup request" : "New order request", tone: "new" };
  if (k === "article_added") return { text: "Customer added an article", tone: "new" };
  // 014: a held order part whose design was just approved.
  if (k === "released") return { text: "Design approved, ready to start", tone: "new" };
  if (k === "customer_message") return { text: "Customer message", tone: "msg" };
  if (k === "customer_replied") return { text: "Customer replied", tone: "msg" };
  // The customer's own changes (not Admin recording them from a call).
  if (k === "customer_changes" && !d.byAdmin) return { text: "Customer wants changes", tone: "change" };
  if (k === "change_requested") return { text: "Change requested on an approved article", tone: "change" };
  if (k === "approved_by_incharge") return { text: "Ready for your review", tone: "review" };
  // The designer straight to Admin (self review).
  const rev = numberedRev(h);
  if (rev !== null) return { text: `Rev ${rev} ready for your review`, tone: "review" };
  if (k === "message_from_incharge") return { text: "Message from the Incharge", tone: "msg" };
  if (k === "message_from_designer") return { text: "Message from the designer", tone: "msg" };
  if (k === "tp_photos_admin") return { text: "Test print photos · send to customer", tone: "review" };
  if (k === "tp_change_requested") return { text: "Change requested on an approved test print", tone: "change" };
  // Spec 019: a stage's offline work that could not be applied (the order was taken back, a shortfall was lost…).
  if (k === "offline_not_applied") return { text: "Offline work not applied", tone: "change" };
  return { text: h.action, tone: "review" };
}

/** True when a move lands in Admin's inbox, so open Admin screens should refetch. */
export const reachesAdmin = (toLabel: string) => toLabel === ADMIN_LABEL;

/**
 * Customer notifications: history rows sent to the customer, and dispatch. Production stage moves are NOT sent
 * (owner, 2026-10-26: production runs on the office server, customers get no stage updates).
 */
export const CUSTOMER_LABELS = ["Customer", "Dispatched"];

export const reachesCustomer = (toLabel: string) => CUSTOMER_LABELS.includes(toLabel);

/** What the customer's bell row says; `showNote` is false where the note is staff-only (production notes). */
export function customerNotifText(h: NotifRow, type: "mockup" | "order"): { text: string; tone: NotifTone; showNote: boolean } {
  const k = kindOf(h);
  const d = dataOf(h);
  // A shipment (owner 2026-11-17): the pieces, courier and tracking number are in the note.
  if (h.toLabel === "Dispatched" && k === "partially_dispatched") return { text: "Part of your order is dispatched", tone: "review", showNote: true };
  if (h.toLabel === "Dispatched") return { text: "Your order is dispatched", tone: "review", showNote: k === "dispatched" };
  if (k === "sent_to_customer") return { text: type === "mockup" ? "Your mockup is ready for approval" : "Ready for your check", tone: "new", showNote: true };
  if (k === "tp_sent_to_customer") return { text: "Your test print is ready for approval", tone: "new", showNote: true };
  if (k === "question_to_customer") return { text: "J&S needs your answer", tone: "change", showNote: true };
  if (k === "replied_to_customer") return { text: "J&S sent you a message", tone: "msg", showNote: true };
  if (k === "reopened" && d.reopenFor === "changes") return { text: "We are working on your changes", tone: "review", showNote: true };
  if (k === "reopened" && d.reopenFor === "customer") return { text: "An approved article is open again for your answer", tone: "new", showNote: true };
  // An article's change request, or a test print's, accepted.
  if (k === "change_accepted" || k === "tp_change_accepted") return { text: "J&S accepted your change request", tone: "review", showNote: true };
  if (k === "change_declined") return { text: "J&S replied to your change request", tone: "change", showNote: true };
  if (k === "cancelled") return { text: "An article of your order was cancelled", tone: "change", showNote: true };
  return { text: h.action, tone: "review", showNote: false };
}

/**
 * Incharge and designer notifications (owner 2026-10-26): history rows sent to "<Dept> Incharge" or to
 * "<Dept> Designer · <name>" (their own job), plus the chat rows of their chats. Each row says which chat tab to open.
 */
export type Dept = "mockup" | "filing";
const DEPT_NAME: Record<Dept, string> = { mockup: "Mockup", filing: "Filing" };
export const inchargeLabel = (d: Dept) => `${DEPT_NAME[d]} Incharge`;
export const designerPrefix = (d: Dept) => `${DEPT_NAME[d]} Designer`;

/** Chat history rows written so the other side's bell rings (they are not moves). */
export const ADMIN_MESSAGE = "Message from Admin";
export const DESIGNER_MESSAGE = "Message from Designer";
/** The Filing Checker writing in their chats (owner 2026-11-20). */
export const CHECKER_MESSAGE = "Message from Checker";

/** Who a move or chat row is for, by its `to_label`: Admin, a department's Incharge, or that department's designer. */
export function teamTarget(toLabel: string): { role: "incharge" | "designer"; dept: Dept } | null {
  const m = /^(Mockup|Filing) (Incharge|Designer)( · |$)/.exec(toLabel);
  if (!m) return null;
  return { role: m[2] === "Incharge" ? "incharge" : "designer", dept: m[1] === "Mockup" ? "mockup" : "filing" };
}

export type TeamChat = "admin_incharge" | "incharge_designer" | "admin_designer" | "checker_incharge" | "checker_designer";

/** The Checker's chat a bell row opens (owner 2026-11-20): with the Incharge or with the designer. */
export const checkerNotifChat = (fromLabel: string): "checker_incharge" | "checker_designer" => (/ Incharge$/.test(fromLabel) ? "checker_incharge" : "checker_designer");

/** What the Incharge's or designer's bell row says, and which chat tab it opens. */
export function teamNotifText(h: NotifRow, forRole: "incharge" | "designer"): { text: string; tone: NotifTone; chat: TeamChat } {
  const k = kindOf(h);
  const d = dataOf(h);
  const fromLabel = h.fromLabel ?? "";
  // "Sent back" itself, not "Sent back to Printing" (a test print sample going back).
  const plainBack = k === "sent_back" && !d.detail;
  if (forRole === "designer") {
    if (k === "assigned") return { text: "New job for you", tone: "new", chat: "incharge_designer" };
    if (k === "message_from_incharge") return { text: "Message from the Incharge", tone: "msg", chat: "incharge_designer" };
    // Admin straight to the designer (owner 2026-11-05): their own chat.
    if (k === "message_from_admin") return { text: "Message from Admin", tone: "msg", chat: "admin_designer" };
    if (k === "message_from_checker") return { text: "Message from the Checker", tone: "msg", chat: "checker_designer" };
    if (plainBack && fromLabel.startsWith(CHECKER_LABEL)) return { text: "The Checker sent it back", tone: "change", chat: "checker_designer" };
    if (plainBack) {
      return { text: fromLabel === "Admin" ? "Admin sent changes to you" : fromLabel === CHECKER_LABEL ? "The Checker sent it back" : "Sent back to you", tone: "change",
        chat: fromLabel === "Admin" ? "admin_designer" : "incharge_designer" };
    }
    return { text: h.action, tone: "review", chat: "incharge_designer" };
  }
  const rev = numberedRev(h);
  // A full order's files (owner 2026-11-20): no Rev.
  if (rev !== null && h.action === SUBMITTED_PRINT_FILES) return { text: "Print files ready for your review", tone: "review", chat: "incharge_designer" };
  if (rev !== null) return { text: `Rev ${rev} ready for your review`, tone: "review", chat: "incharge_designer" };
  if (k === "forwarded") return { text: "New job from Admin", tone: "new", chat: "admin_incharge" };
  if (k === "checked") return { text: "Checked files ready for you", tone: "review", chat: "checker_incharge" };
  if (k === "message_from_checker") return { text: "Message from the Checker", tone: "msg", chat: "checker_incharge" };
  if (k === "tp_done" && !d.detail) return { text: "Test print ready · send photos to Admin", tone: "review", chat: "admin_incharge" };
  if (k === "tp_approved") return { text: "Test print approved · make all sizes", tone: "review", chat: "incharge_designer" };
  if (k === "message_from_admin") return { text: "Message from Admin", tone: "msg", chat: "admin_incharge" };
  if (k === "message_from_designer") return { text: "Message from the designer", tone: "msg", chat: "incharge_designer" };
  if (plainBack) {
    return fromLabel === "Admin"
      ? { text: "Admin sent it back", tone: "change", chat: "admin_incharge" }
      : { text: "The designer sent it back", tone: "change", chat: "incharge_designer" };
  }
  return { text: h.action, tone: "review", chat: fromLabel === "Admin" ? "admin_incharge" : "incharge_designer" };
}

/** Which chat tab an Admin notification opens: anything from an Incharge → their chat; anything else → the customer's. */
export const adminNotifChat = (fromLabel: string): "admin_incharge" | "admin_designer" | "customer" =>
  (/ Incharge$/.test(fromLabel) ? "admin_incharge" : / Designer( · |$)/.test(fromLabel) ? "admin_designer" : "customer");
