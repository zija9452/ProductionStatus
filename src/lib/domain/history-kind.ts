/**
 * Typed history (owner 2026-11-17, best practice): every request_history row has a fixed `kind` code and structured
 * `data`, next to its human `action` text. Code reads the kind and the data, never the text, so renaming a text or a
 * new wording can't silently break a count, a date or a Rev number.
 *
 * `historyKind` gives the kind (and data) of an action text. It is used when a row is written (`withKind`) and once to
 * fill the rows written before. No imports: a plain script can load it for that backfill.
 */

/** Spec 019 action texts: the details (who did it, when it was pressed offline, why) go in the note. */
export const OFFLINE_ALREADY_DONE = "Already done (offline)";
export const OFFLINE_NOT_APPLIED = "Not applied (offline)";

/** Spec 020 action texts. */
export const SAMPLE_APPROVED = "Sample approved";
export const SAMPLE_DECLINED = "Sample declined";
/** A sample's article design approved by Admin, without the customer (owner 2026-12-12). */
export const SAMPLE_DESIGN_APPROVED = "Design approved by Admin";

export const HISTORY_KINDS = [
  // Request start and the design team
  "submitted", "forwarded", "assigned", "rev_submitted", "checked", "approved_by_incharge", "to_production",
  "sent_back", "article_added", "old_design_ordered",
  // Spec 020: Admin approved a sample request with its products, or declined it
  "sample_approved", "sample_declined", "sample_design_approved", "office_pictures_added", "machine_changed",
  // With the customer
  "sent_to_customer", "question_to_customer", "customer_replied", "customer_approved", "admin_approved_for_customer",
  "customer_changes", "reopened", "change_requested", "change_accepted", "change_declined",
  // Test print
  "tp_sent", "tp_at_camera", "tp_photos_incharge", "tp_photos_admin", "tp_sent_to_customer", "tp_approved",
  "tp_change_requested", "tp_change_accepted", "tp_done", "tp_received",
  // Production and shipping
  "stage_completed", "packed", "packed_waiting", "sent_to_shipment_early", "dispatched", "partially_dispatched",
  "shipment_completed", "created_at_shipment",
  // Order parts
  "on_hold", "released", "cancelled", "merged",
  // Shortfalls
  "shortfall_reported", "shortfall_merged", "shortfall_cancelled",
  // Confirmations (spec 016): asked, passed up to Admin, answered, answer back with the designer, cancelled
  "confirmation_asked", "confirmation_passed", "confirmation_answered", "confirmation_confirmed", "confirmation_cancelled",
  // Admin settings on an order
  "deadline_changed", "priority_changed",
  // Spec 018: Admin fetched an order's sizes from its style (the empty ones, or all again)
  "sizes_fetched",
  // Offline sync (spec 019): a device's action that was already done by a colleague, or not applied (grey rows, not moves)
  "offline_already_done", "offline_not_applied",
  // Chats (not steps of the work)
  "customer_message", "replied_to_customer", "chat_handled", "message_from_incharge", "message_from_admin", "message_from_designer",
  "message_from_checker",
  "other",
] as const;
export type HistoryKind = (typeof HISTORY_KINDS)[number];

/** Structured facts of a row (only what code needs). */
export type HistoryData = {
  /** stage_completed: the stage key (printing, transfer, cutting, received, stitching, finishing, packing, shipment). */
  stage?: string;
  /** Rev named in the action (rev_submitted "Submitted Rev 3", tp_approved "· Rev 2", tp_change_requested "· Rev 2"). */
  rev?: number;
  /** deadline_changed: the dates before (null = none) and after. */
  from?: string | null; to?: string;
  /** tp_change_requested: the customer asked to approve another Rev (not changes). */
  approve?: boolean;
  /** assigned: who; tp_sent: to which stage. */
  name?: string;
  /** customer_approved / customer_changes recorded by Admin for the customer. */
  byAdmin?: boolean;
  /** change_accepted: the asked Rev is approved now ("Change accepted (approved)"); else reopened for a new one. */
  approved?: boolean;
  /** reopened: for the customer's answer, or for changes by the team. */
  reopenFor?: "customer" | "changes";
  /** dispatched / partially_dispatched: the pieces in that shipment. */
  qty?: number;
  /** Words after the usual ones ("Sent back to Printing" → "to Printing", "Test print done · photos" → "photos"). */
  detail?: string;
};

const STAGE_KEY: Record<string, string> = {
  // "Designing completed": an order entered at Shipment with its steps (owner 2026-11-17).
  Designing: "designing", Printing: "printing", Transfer: "transfer", Cutting: "cutting", Receiving: "received", Stitching: "stitching",
  Finishing: "finishing", Packed: "packing", Shipment: "shipment",
};

/** The stage key of "<Stage> completed" ("Receiving completed" → received), or null. */
export const completedStageOf = (action: string): string | null => {
  const m = /^(\w+) completed$/.exec(action);
  return m ? STAGE_KEY[m[1]] ?? null : null;
};

const revIn = (s: string) => {
  const m = /Rev (\d+)/.exec(s);
  return m ? Number(m[1]) : undefined;
};

/** The kind and data of a history row from its action text (and labels where the text alone is not enough). */
export function historyKind(action: string, fromLabel = "", toLabel = ""): { kind: HistoryKind; data: HistoryData } {
  const a = action.trim();
  const k = (kind: HistoryKind, data: HistoryData = {}) => ({ kind, data });
  void fromLabel;

  // Spec 019: before the stage check, so "… completed" words in these rows never count as a move.
  if (a === OFFLINE_ALREADY_DONE) return k("offline_already_done");
  if (a === OFFLINE_NOT_APPLIED) return k("offline_not_applied");

  const stage = completedStageOf(a);
  if (stage) return k("stage_completed", { stage });
  if (a === "Shipment completed") return k("shipment_completed");

  // Chats
  if (a === "Customer message") return k("customer_message");
  if (a === "Replied to customer") return k("replied_to_customer");
  if (a === "Message marked as handled") return k("chat_handled");
  if (a === "Message from Incharge") return k("message_from_incharge");
  if (a === "Message from Admin") return k("message_from_admin");
  if (a === "Message from Designer") return k("message_from_designer");
  if (a === "Message from Checker") return k("message_from_checker");

  // Start and design team
  if (a === "Submitted") return k("submitted");
  if (a === SAMPLE_APPROVED) return k("sample_approved");
  if (a === SAMPLE_DESIGN_APPROVED) return k("sample_design_approved");
  if (a === SAMPLE_DECLINED) return k("sample_declined");
  // A full order's print files (owner 2026-11-20: no Rev on an order; the Rev number stays in data.rev).
  if (a === SUBMITTED_PRINT_FILES) return k("rev_submitted");
  if (a === "Forwarded") return k("forwarded");
  if (a.startsWith("Assigned to")) return k("assigned", { name: a.slice("Assigned to".length).trim() || undefined });
  if (/^Submitted Rev\b/.test(a)) return k("rev_submitted", revIn(a) ? { rev: revIn(a) } : {});
  if (a === "Checked") return k("checked");
  if (a === "Approved by Incharge") return k("approved_by_incharge");
  if (a === "Approved by Incharge · sent to production" || a === "Released to production" || a.startsWith("Add-on · reused print files")) return k("to_production");
  if (a.startsWith("Sent back")) return k("sent_back", { ...(toLabel ? { name: toLabel } : {}), ...(a !== "Sent back" ? { detail: a.slice("Sent back".length).trim() } : {}) });
  if (a === "Article added") return k("article_added");
  if (a.startsWith("Old design ordered")) return k("old_design_ordered");
  if (/^Added \d+ office picture/.test(a)) return k("office_pictures_added");
  if (a.startsWith("Machine changed")) return k("machine_changed");

  // Test print (before the general "Approved…" and "Change…" rules)
  if (a.startsWith("Test print sent to customer")) return k("tp_sent_to_customer");
  if (a.startsWith("Test print sent to ")) return k("tp_sent", { name: a.slice("Test print sent to ".length) });
  if (a === "Test print with Camera for photos") return k("tp_at_camera");
  if (a === "Test print photos to Filing Incharge") return k("tp_photos_incharge");
  if (a === "Test print photos to Admin") return k("tp_photos_admin");
  if (a.startsWith("Test print approved")) return k("tp_approved", { ...(revIn(a) ? { rev: revIn(a) } : {}), ...(a.includes("by Admin") ? { byAdmin: true } : {}) });
  if (a.startsWith("Test print change requested")) return k("tp_change_requested", { ...(revIn(a) ? { rev: revIn(a) } : {}), ...(a.endsWith("· approve") ? { approve: true } : {}) });
  if (a === "Change accepted · test print") return k("tp_change_accepted");
  if (a.startsWith("Test print done")) return k("tp_done", a !== "Test print done" ? { detail: a.slice("Test print done".length).replace(/^\s*·\s*/, "") } : {});
  if (a === "Test print sample received") return k("tp_received");

  // With the customer
  if (a === "Sent to customer") return k("sent_to_customer");
  if (a === "Question to customer") return k("question_to_customer");
  if (a === "Customer replied") return k("customer_replied");
  if (a === "Approved by Admin for the customer") return k("admin_approved_for_customer");
  if (/^Approved( \(recorded by Admin\))?$/.test(a)) return k("customer_approved", a.includes("recorded by Admin") ? { byAdmin: true } : {});
  if (a.startsWith("Customer requested changes")) return k("customer_changes", a.includes("recorded by Admin") ? { byAdmin: true } : {});
  if (a.startsWith("Reopened for")) return k("reopened", { reopenFor: a === "Reopened for customer" ? "customer" : "changes" });
  if (a.startsWith("Change requested")) return k("change_requested", a.endsWith("(approve)") ? { approve: true } : {});
  if (a.startsWith("Change accepted")) return k("change_accepted", a.endsWith("(approved)") ? { approved: true } : {});
  if (a === "Change declined") return k("change_declined");

  // Production and shipping
  if (a === "Packed") return k("packed");
  if (a === "Packed · waiting for the other parts") return k("packed_waiting");
  if (a === "Sent to Shipment early by Admin") return k("sent_to_shipment_early");
  if (a === "Dispatched") return k("dispatched");
  if (a === "Partially dispatched") return k("partially_dispatched");
  if (a.startsWith("Created at Shipment")) return k("created_at_shipment");

  // Order parts
  if (a === "On hold · waiting for design approval") return k("on_hold");
  if (a === "Design approved · ready to start") return k("released");
  if (a === "Cancelled by Admin") return k("cancelled");
  if (a.startsWith("Merged with")) return k("merged");

  // Shortfalls
  if (a === "Shortfall reported") return k("shortfall_reported");
  // Confirmations (spec 016): "Confirmation asked", "Confirmation OR-1-2-C1 asked" …
  const cf = /^Confirmation (?:\S+ )?(asked|sent to Admin|answered|confirmed|cancelled)$/.exec(a);
  if (cf) {
    const kinds = { asked: "confirmation_asked", "sent to Admin": "confirmation_passed", answered: "confirmation_answered",
      confirmed: "confirmation_confirmed", cancelled: "confirmation_cancelled" } as const;
    return k(kinds[cf[1] as keyof typeof kinds]);
  }
  // A confirmation entry merging back says "Confirmation OR-1-2-C1 merged" (owner 2026-11-21), the same kind.
  if (/^(?:Shortfall|Confirmation) \S+ merged/.test(a)) return k("shortfall_merged");
  if (/^Shortfall \S+ cancelled/.test(a)) return k("shortfall_cancelled");
  if (/^Shortfall \S+$/.test(a)) return k("shortfall_reported");

  // Admin settings
  const dl = /^Deadline changed · (\S*) → (\S+)$/.exec(a);
  if (dl) return k("deadline_changed", { from: dl[1] || null, to: dl[2] });
  if (a.startsWith("Priority changed")) return k("priority_changed");
  if (a === "Missing sizes fetched from the style" || a === "Sizes taken from the style again") return k("sizes_fetched");

  return k("other");
}

/** A history row ready to insert: its kind and data from its action (a given kind/data wins). */
export function withKind<R extends { action: string; fromLabel?: string; toLabel?: string; kind?: HistoryKind; data?: HistoryData }>(row: R): R & { kind: HistoryKind; data: HistoryData } {
  const k = historyKind(row.action, row.fromLabel, row.toLabel);
  return { ...row, kind: row.kind ?? k.kind, data: { ...k.data, ...(row.data ?? {}) } };
}

/** The kind of a row read back: the stored one, or (rows built in memory, tests) from its action. */
export const kindOf = (h: { action: string; kind?: string | null; fromLabel?: string; toLabel?: string }): HistoryKind =>
  (h.kind as HistoryKind | null | undefined) ?? historyKind(h.action, h.fromLabel, h.toLabel).kind;

/** A row a writer inserts: it names its own kind (best practice: the writer says what happened), data where it has facts. */
type Written = { action: string; fromLabel?: string; toLabel?: string; kind: HistoryKind; data?: HistoryData };

/**
 * Rows ready for `insert(requestHistory).values(…)`: the writer's kind, its data with the facts the action states
 * (Rev, stage, dates) filled in. Outside production a kind that does not match the action is an error, so a wrong
 * label can never be stored quietly.
 */
export function withKinds<R extends Written>(rows: R): R & { data: HistoryData };
export function withKinds<R extends Written>(rows: R[]): (R & { data: HistoryData })[];
export function withKinds<R extends Written>(rows: R | R[]) {
  const one = (row: R) => {
    const k = historyKind(row.action, row.fromLabel, row.toLabel);
    if (k.kind !== row.kind && process.env.NODE_ENV !== "production") {
      throw new Error(`History kind "${row.kind}" does not match "${row.action}" (expected "${k.kind}").`);
    }
    return { ...row, data: { ...k.data, ...(row.data ?? {}) } };
  };
  return Array.isArray(rows) ? rows.map(one) : one(rows);
}

/** Chat rows: not steps of the work (lists' "last action" and non-Admin panels leave them out). */
/** The designer's "Submit" on a full order (owner 2026-11-20); a test print still says "Submitted Rev n". */
export const SUBMITTED_PRINT_FILES = "Submitted print files";

export const CHAT_KINDS: HistoryKind[] = ["customer_message", "replied_to_customer", "chat_handled", "message_from_incharge", "message_from_admin", "message_from_designer", "message_from_checker"];

/** The data of a row read back: the stored data, or (rows built in memory, tests) from its action. */
export const dataOf = (h: { action: string; kind?: string | null; data?: HistoryData | null; fromLabel?: string; toLabel?: string }): HistoryData =>
  h.kind ? (h.data ?? {}) : historyKind(h.action, h.fromLabel, h.toLabel).data;

/** Is this row the given stage's completion ("cutting", "received" …)? */
export const isStageDone = (h: { action: string; kind?: string | null; data?: HistoryData | null }, stage: string) =>
  kindOf(h) === "stage_completed" && dataOf(h).stage === stage;

/**
 * Shortfall history (owner 2026-11-17, typed like request history): each shortfall_history row's fixed code. The
 * writers set it themselves (no text mapping); `data.stage` on "stage_completed", `data.code` the other shortfall or
 * order a merge / move names.
 */
export const SF_HISTORY_KINDS = [
  "reported", "moved", "merged", "child_merged", "assigned", "file_fixed", "sent_back", "approved_by_incharge", "stage_completed", "cancelled", "other",
  // The fix checked by the Filing Checker (or a designer picked), owner 2026-11-21.
  "checked",
] as const;
export type SfHistoryKind = (typeof SF_HISTORY_KINDS)[number];
export type SfHistoryData = { stage?: string; code?: string; qty?: number; files?: number };
