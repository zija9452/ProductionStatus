/**
 * Mockup state machine (spec §5, §9; prototype `actionsFor` + action handlers). Pure: decides which actions a person
 * may take and what each action does. The server applies the result.
 */
import type { Holder } from "./request";
import type { HistoryKind } from "./history-kind";

export type MockupAction =
  | "forward"        // Admin → Mockup Incharge
  | "ask"            // Admin → Customer (question)
  | "send"           // Admin → Customer (mockup ready)
  | "admin_approve"  // Admin marks it approved for the customer (they said OK in chat, by phone…)
  | "assign"         // Incharge → Designer
  | "approve"        // Incharge → Admin (pending rev approved)
  | "submit"         // Designer → Incharge (new revision)
  | "back"           // one step back, with a note
  | "c_approve"      // Customer approves
  | "c_changes"      // Customer asks for changes → Admin
  | "c_reply";       // Customer answers a question → Admin

export type Actor =
  | { role: "admin" }
  | { role: "incharge"; department: "mockup" | "filing"; userId?: string }
  | { role: "designer"; department: "mockup" | "filing"; userId: string }
  | { role: "checker"; userId: string }
  | { role: "camera"; userId: string }
  | { role: "customer"; ownsRequest: boolean };

export type MockupState = { at: Holder; pendingRev: number | null; designerId: string | null };

export const NOTE_MSG = {
  back: "Write the reason before sending back.",
  ask: "Write your question for the customer.",
  changes: "Write what you want changed first.",
  reply: "Write a reply first.",
  files: "Upload the mockup files first.",
  designer: "Choose a designer.",
  moved: "This request was already moved. Refresh to see where it is.",
} as const;

/** Actions this actor may take on a mockup in this state (empty = no action box). */
export function allowedActions(actor: Actor, s: MockupState): MockupAction[] {
  switch (actor.role) {
    case "admin":
      // Admin can record an approval the customer gave by phone / WhatsApp.
      if (s.at === "client") return ["admin_approve"];
      if (s.at !== "admin") return [];
      return s.pendingRev ? ["send", "back"] : ["forward", "ask"];
    case "incharge":
      if (actor.department !== "mockup" || s.at !== "incharge") return [];
      // No "Back to Admin" (owner 2026-10-26): questions for Admin go in the Admin ↔ Incharge chat.
      return s.pendingRev ? ["approve", "back"] : ["assign"];
    case "designer":
      if (actor.department !== "mockup" || s.at !== "designer" || s.designerId !== actor.userId) return [];
      // No "Back to Incharge with query" (owner 2026-10-26): the designer asks in the chat with the Incharge.
      return ["submit"];
    case "customer":
      if (!actor.ownsRequest) return [];
      // Two buttons in the chat (owner 2026-10-26): Approve (no note, done at once) or Request changes (the request
      // goes back to Admin and the chat opens for the details).
      if (s.at === "client") return ["c_approve", "c_changes"];
      if (s.at === "client_q") return ["c_reply"];
      return [];
    case "checker":
      // The Checker only checks order files (owner 2026-11-07).
      return [];
    case "camera":
      // Camera only photographs test prints (owner 2026-11-11).
      return [];
  }
}

export type MoveInput = {
  note: string; designerId?: string | null; files?: number;
  /** The designer is also the Mockup Incharge: their own submission skips their review and goes to Admin. */
  selfReview?: boolean;
};

export type Move = {
  to: Holder;
  /** Typed history (owner 2026-11-17): what the move is, as stored on its history row. */
  kind: HistoryKind;
  action: string;
  /** Labels for history rows. */
  fromLabel: string;
  toLabel: string;
  note: string;
  backs: number;          // added to request.backs
  customerChanges: number;
  revBump: boolean;       // designer submit: rev + 1 and pending = new rev
  clearPending: boolean;
  markSent: boolean;      // admin send: sentRev = pendingRev, pending cleared
  setDesigner?: string;
  start: boolean;         // first forward starts the job
  message?: { from: "admin" | "customer" | "system"; text: string };
};

/** Who holds the request now, as written in history (prototype `holderName`). */
export function holderLabel(at: Holder, designerName?: string | null): string {
  switch (at) {
    case "admin": return "Admin";
    case "incharge": return "Mockup Incharge";
    case "designer": return `Mockup Designer · ${designerName ?? ""}`.trim();
    case "client": case "client_q": return "Customer";
    case "done": return "Done";
    default: return at;
  }
}

/** Where "back" goes from each holder. */
const BACK: Partial<Record<Holder, Holder>> = { incharge: "admin", designer: "incharge" };

/**
 * Computes the move for an allowed action, or an error message. `designerName` labels the designer in history;
 * `newDesignerName` is the name for an assignment.
 */
export function planMove(
  action: MockupAction, s: MockupState, input: MoveInput,
  names: { designer?: string | null; newDesigner?: string | null } = {},
): Move | { error: string } {
  const note = input.note.trim();
  const base = { note, backs: 0, customerChanges: 0, revBump: false, clearPending: false, markSent: false, start: false };
  const from = holderLabel(s.at, names.designer);
  switch (action) {
    case "forward":
      return { ...base, to: "incharge", kind: "forwarded" as const, action: "Forwarded", fromLabel: from, toLabel: holderLabel("incharge"), start: true };
    case "ask":
      if (!note) return { error: NOTE_MSG.ask };
      return { ...base, to: "client_q", kind: "question_to_customer" as const, action: "Question to customer", fromLabel: from, toLabel: "Customer", message: { from: "admin", text: note } };
    case "send":
      return { ...base, to: "client", kind: "sent_to_customer" as const, action: "Sent to customer", fromLabel: from, toLabel: "Customer", markSent: true };
    case "assign":
      if (!input.designerId) return { error: NOTE_MSG.designer };
      return {
        ...base, to: "designer", kind: "assigned" as const, action: `Assigned to ${names.newDesigner ?? ""}`.trim(), fromLabel: from,
        toLabel: holderLabel("designer", names.newDesigner), setDesigner: input.designerId,
      };
    case "approve":
      return { ...base, to: "admin", kind: "approved_by_incharge" as const, action: "Approved by Incharge", fromLabel: from, toLabel: "Admin" };
    case "submit":
      if (!input.files) return { error: NOTE_MSG.files };
      if (input.selfReview) return { ...base, to: "admin", kind: "rev_submitted" as const, action: "Submitted Rev", fromLabel: from, toLabel: "Admin", revBump: true };
      return { ...base, to: "incharge", kind: "rev_submitted" as const, action: "Submitted Rev", fromLabel: from, toLabel: holderLabel("incharge"), revBump: true };
    case "back": {
      if (!note) return { error: NOTE_MSG.back };
      // Admin with a pending revision sends it back to the Incharge; Incharge with a pending revision back to the designer.
      const to: Holder | undefined = s.at === "admin" ? "incharge" : s.at === "incharge" && s.pendingRev ? "designer" : BACK[s.at];
      if (!to) return { error: NOTE_MSG.moved };
      return {
        ...base, to, kind: "sent_back" as const, action: "Sent back", fromLabel: from, toLabel: holderLabel(to, names.designer), backs: 1,
        clearPending: to === "designer",
      };
    }
    case "c_approve":
      return { ...base, to: "done", kind: "customer_approved" as const, action: "Approved", fromLabel: "Customer", toLabel: "Done", message: { from: "system", text: "You approved the mockup." } };
    case "admin_approve":
      return {
        ...base, to: "done", kind: "admin_approved_for_customer" as const, action: "Approved by Admin for the customer", fromLabel: "Admin", toLabel: "Done",
        message: { from: "system", text: "J&S recorded your approval of this mockup." },
      };
    case "c_changes":
      // No note needed: the customer writes the details in the chat right after.
      return {
        ...base, to: "admin", kind: "customer_changes" as const, action: "Customer requested changes", fromLabel: "Customer", toLabel: "Admin", customerChanges: 1,
        message: note ? { from: "customer", text: `Changes: ${note}` } : { from: "system", text: "Changes requested. Tell us below what to change." },
      };
    case "c_reply":
      if (!note) return { error: NOTE_MSG.reply };
      return { ...base, to: "admin", kind: "customer_replied" as const, action: "Customer replied", fromLabel: "Customer", toLabel: "Admin", message: { from: "customer", text: note } };
  }
}

/** Button labels exactly as in the prototype. */
export const ACTION_LABEL: Record<MockupAction, string> = {
  forward: "Send to Mockup Incharge",
  ask: "Ask customer",
  send: "Send mockup to customer",
  admin_approve: "✓ Customer approved",
  assign: "Assign",
  approve: "Approve · send to Admin",
  submit: "Submit Rev",
  back: "↩ Back",
  c_approve: "Approve mockup",
  c_changes: "Request changes",
  c_reply: "Send reply",
};

/** "↩ Back to …" label for the current holder. */
export function backLabel(s: MockupState): string {
  if (s.at === "admin") return "↩ Back to Incharge";
  if (s.at === "incharge") return s.pendingRev ? "↩ Back to Designer" : "↩ Back to Admin";
  return "↩ Back to Incharge with query";
}
