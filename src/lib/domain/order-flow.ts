/**
 * Order (filing) state machine — spec §6.1, §6.2, §9; prototype `actionsFor` for orders, `sendToProd`, `reuseBox`.
 * Pure: which actions a person may take and what each does. The server applies the result.
 */
import { articleVersions, customerVersion, nextArticleVersion } from "./articles";
import type { Actor } from "./mockup-flow";
import type { Holder } from "./request";
import { dataOf, kindOf, type HistoryData, type HistoryKind } from "./history-kind";

export type OrderAction =
  | "forward" | "ask" | "assign" | "submit" | "approve" | "back"
  | "produce"   // Filing Incharge → production (after a print file)
  | "reuse"     // Filing Incharge, add-on first visit → production with the previous order's files
  | "release"   // Admin → production (after the Incharge sent it to Admin)
  | "checked"   // Filing Checker → Filing Incharge: the designer's files are right (owner 2026-11-07)
  | "c_reply"
  // Test print (spec 012)
  | "test_print"    // Filing Incharge → Printing → Transfer: one size printed as a sample
  | "tp_photos"     // Camera → Filing Incharge: photos of the printed sample (owner 2026-11-16: Camera only saves them)
  | "tp_ok"         // Filing Incharge → Admin: the sample and its photos are right (owner 2026-11-16)
  | "tp_send"       // Admin → customer: the sample photos (by forwarding them to the customer)
  | "c_approve"     // customer approves the test print
  | "c_changes"     // customer wants changes to the test print
  | "admin_approve"; // Admin records an approval the customer gave by phone

/**
 * Where an order is in its test print (spec 012): none (no test print, or reused files) → needed (designer makes one
 * size) → printing (sample through Printing and Transfer) → ready (back with the Incharge for photos) → customer
 * (photos with the customer) → approved (make all sizes, then normal production). Changes go back to needed.
 */
export type TestPrint = "none" | "needed" | "printing" | "ready" | "customer" | "approved";
export const TEST_PRINTS = ["none", "needed", "printing", "ready", "customer", "approved"] as const;

export type Route = "printing" | "cutting";

export type OrderState = {
  at: Holder; pendingRev: number | null; designerId: string | null; rev: number;
  kind: "new" | "addon" | null; canReuse: boolean;
  /** Test print stage (spec 012); "none" when the order has no test print. */
  testPrint: TestPrint;
  /** With the checker: who checks (null = any Filing Checker; owner 2026-11-07). */
  checkerId?: string | null;
};

/**
 * The Filing Incharge's hand-overs that reach Printing need the machine (owner 2026-11-12: the designer may leave it, the
 * Incharge is the last one who can choose it): Send to production / Reuse with an article for Printing, and a test
 * print sent to Printing. Not when everything goes straight to Cutting.
 */
export function needsMachine(action: string, a: { stage?: "printing" | "cutting"; routes?: Record<string, Route> }): boolean {
  if (action === "test_print") return a.stage !== "cutting";
  if (action === "produce" || action === "reuse") return !a.routes || Object.values(a.routes).some((x) => x !== "cutting");
  return false;
}

/** Print machines (owner 2026-11-12: Admin keeps the list in Administration → Machines): one of the active ones. */
export const isMachine = (m: unknown, active: string[]): m is string => typeof m === "string" && active.includes(m);

/** A deadline Admin picks (owner 2026-11-11): a real date, not before yesterday (time zones), within 2 years. */
export function deadlineOk(d: string | null | undefined, now = new Date()): d is string {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = Date.parse(`${d}T00:00:00Z`);
  if (Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== d) return false;
  const day = 86_400_000;
  return t >= now.getTime() - 2 * day && t <= now.getTime() + 730 * day;
}

/**
 * Admin changes an order part's deadline (owner 2026-11-16), any number of times, until it is dispatched. The history
 * row keeps both dates in its action: "Deadline changed · 2026-11-19 → 2026-11-17" (blank = none before).
 */
export const DEADLINE_CHANGED = "Deadline changed";
export const deadlineChangedAction = (from: string | null, to: string) => `${DEADLINE_CHANGED} · ${from ?? ""} → ${to}`;
/** The dates of a "Deadline changed" history row, or null for any other row (typed history: kind and data). */
export function deadlineChange(h: { action: string; kind?: string | null; data?: HistoryData | null }): { from: string | null; to: string } | null {
  if (kindOf(h) !== "deadline_changed") return null;
  const d = dataOf(h);
  return d.to ? { from: d.from ?? null, to: d.to } : null;
}
/** Priority switched by Admin in the same pop-up: "Priority changed · Normal → Rush". */
export const PRIORITY_CHANGED = "Priority changed";
/** A changed deadline shows "Changed" to the teams for 2 days. */
export const DEADLINE_NEW_MS = 2 * 86_400_000;
/** Holders where the deadline can still change: not when dispatched, cancelled or still a mockup step. */
export const deadlineOpen = (at: string) => !["done", "cancelled", "client", "client_q"].includes(at);

/** Where Admin sends a test print back (owner 2026-11-11). */
export type TpBackTo = "camera" | "designer" | "incharge";

/** Where the designer sends their files (owner 2026-11-07): the Filing Checker, one person of the filing team, or the Incharge. */
export type CheckTo = "checker" | "incharge" | { id: string; name: string };

/** May this person check the order now? A Filing Checker when nobody else was chosen; else only the chosen one. */
const checks = (s: OrderState, userId: string | undefined, isChecker: boolean) =>
  s.at === "checker" && !!s.pendingRev && (s.checkerId ? s.checkerId === userId : isChecker);

export const ORDER_NOTE_MSG = {
  back: "Write the reason before sending back.",
  ask: "Write your question for the customer.",
  reply: "Write a reply first.",
  files: "Upload the print files first.",
  machine: "Choose the machine.",
  deadline: "Choose the deadline date (today or later).",
  designer: "Choose a designer.",
  routes: "Choose Printing or Straight to Cutting for every article.",
  moved: "This request was already moved. Refresh to see where it is.",
} as const;


export function allowedOrderActions(actor: Actor, s: OrderState): OrderAction[] {
  switch (actor.role) {
    case "admin":
      // Test print photos with Admin: forward them to the customer; with the customer: record a phone approval.
      if (s.at === "client" && s.testPrint === "customer") return ["admin_approve"];
      if (s.at !== "admin") return [];
      // Or back (owner 2026-11-11): photos not clear → Camera; the sample not right → the designer or the Incharge.
      if (s.testPrint === "ready") return ["tp_send", "back"];
      return s.pendingRev ? ["release", "back"] : ["forward", "ask"];
    case "checker":
      // The designer's files come to the Checker first (owner 2026-11-07): right → Incharge, a mistake → designer.
      return checks(s, actor.userId, true) ? ["checked", "back"] : [];
    case "camera":
      // The printed sample (owner 2026-11-11): Camera photographs it and saves; the photos go to the Filing Incharge
      // (owner 2026-11-16: Camera can't send to Admin).
      return s.at === "camera" && s.testPrint === "ready" ? ["tp_photos"] : [];
    case "incharge":
      // Chosen to check (owner 2026-11-07: the Checker is off).
      if (actor.department === "filing" && checks(s, actor.userId, false)) return ["checked", "back"];
      // The sample is with Camera; the Filing Incharge sees it at the same time (owner 2026-11-11) and can still send
      // it back to the designer when it is not right. The photos are Camera's.
      if (actor.department === "filing" && s.at === "camera" && s.testPrint === "ready") return ["back"];
      if (actor.department !== "filing" || s.at !== "incharge") return [];
      // Test print: the one-size file goes to Printing; the printed sample's photos go to Admin.
      if (s.testPrint === "needed" && s.pendingRev) return ["test_print", "back"];
      // Camera's photos in, or sent here by Admin (owner 2026-11-16): right → Admin; else the designer makes a new test
      // print, or Camera takes the photos again.
      if (s.testPrint === "ready") return ["tp_ok", "back"];
      // Checked files: to Printing / Cutting, or back to the designer. No Admin step here (owner 2026-11-07).
      if (s.pendingRev) return ["produce", "back"];
      // First visit: assign only ("pehle bana to lo"). An add-on no longer reuses files (owner 2026-11-23): a designer
      // makes them, with the earlier order's folder path shown in the panel.
      // No "Back to Admin" (owner 2026-10-26): questions for Admin go in the Admin ↔ Incharge chat.
      return ["assign"];
    case "designer":
      // Another Filing Designer chosen to check (owner 2026-11-07: the Checker is off).
      if (actor.department === "filing" && checks(s, actor.userId, false)) return ["checked", "back"];
      if (actor.department !== "filing" || s.at !== "designer" || s.designerId !== actor.userId) return [];
      // No "Back to Incharge with query" (owner 2026-10-26): the designer asks in the chat with the Incharge.
      return ["submit"];
    case "customer":
      if (!actor.ownsRequest) return [];
      if (s.at === "client" && s.testPrint === "customer") return ["c_approve", "c_changes"];
      return s.at === "client_q" ? ["c_reply"] : [];
  }
}

export type OrderMove = {
  /** Typed history (owner 2026-11-17): what the move is, as stored on its history row. */
  to: Holder; kind: HistoryKind; action: string; fromLabel: string; toLabel: string; note: string;
  backs: number; revBump: boolean; clearPending: boolean;
  /** Production: the revision sent (pending, or 1 for reuse). */
  sendRev: number | null; start: boolean; setDesigner?: string; routes?: Record<string, Route>;
  message?: { from: "admin" | "customer" | "system"; text: string };
  /** New test print stage, when the move changes it. */
  testPrint?: TestPrint;
  /** Who checks from now (null clears it); left out = unchanged. */
  setChecker?: string | null;
};

const STAGE_NAME: Partial<Record<Holder, string>> = { printing: "Printing", cutting: "Cutting" };

export function orderHolderLabel(at: Holder, designerName?: string | null): string {
  switch (at) {
    case "admin": return "Admin";
    case "incharge": return "Filing Incharge";
    case "checker": return "Filing Checker";
    case "camera": return "Camera";
    case "designer": return designerName ? `Filing Designer · ${designerName}` : "Filing Designer";
    case "client": case "client_q": return "Customer";
    case "done": return "Dispatched";
    case "hold": return "On hold · design not approved";
    case "cancelled": return "Cancelled";
    default: return STAGE_NAME[at] ?? at.charAt(0).toUpperCase() + at.slice(1);
  }
}

/** Production target: Printing when any article is printed, else straight to Cutting (spec §6.2). */
export const productionTarget = (routes: Route[]): Holder => (routes.includes("printing") ? "printing" : "cutting");

type Item = { id: string; categoryName: string };

/** Checks routes cover exactly the order's items; returns the history note part ("Shorts straight to Cutting"). */
function checkRoutes(items: Item[], routes: Record<string, Route> | undefined): { note: string; to: Holder } | { error: string } {
  if (!routes || items.some((i) => routes[i.id] !== "printing" && routes[i.id] !== "cutting") || Object.keys(routes).length !== items.length) {
    return { error: ORDER_NOTE_MSG.routes };
  }
  const to = productionTarget(Object.values(routes));
  const plain = items.filter((i) => routes[i.id] === "cutting").map((i) => i.categoryName);
  return { to, note: to === "printing" && plain.length ? `${plain.join(", ")} straight to Cutting` : "" };
}

export function planOrderMove(
  action: OrderAction, s: OrderState,
  input: { note: string; designerId?: string | null; files?: number; routes?: Record<string, Route>; items: Item[]; stage?: "printing" | "cutting";
    /** The TP Rev the customer answers (their changes name it, like "Rev 1" on a mockup). */
    tpRev?: number;
    /** Submit: who checks the files (default the Filing Checker). */
    checkTo?: CheckTo;
    /** Admin sending test print photos back (owner 2026-11-11): Camera (retake), the designer (new file) or the Incharge. */
    backTo?: TpBackTo },
  names: { designer?: string | null; newDesigner?: string | null; reuseFrom?: string | null } = {},
): OrderMove | { error: string } {
  const note = input.note.trim();
  const base = { note, backs: 0, revBump: false, clearPending: false, sendRev: null, start: false };
  const from = orderHolderLabel(s.at, names.designer);
  const toProduction = (label: string, sendRev: number) => {
    const r = checkRoutes(input.items, input.routes);
    if ("error" in r) return r;
    return {
      ...base, to: r.to, kind: "to_production" as const, action: label, fromLabel: from, toLabel: orderHolderLabel(r.to),
      note: [note, r.note].filter(Boolean).join(" · "), sendRev, start: true, routes: input.routes, clearPending: true,
    };
  };
  switch (action) {
    case "forward":
      // Owner 2026-11-06: like mockups, Admin gives a new order to the Filing Incharge (default) or a Filing Designer.
      if (input.designerId) {
        return { ...base, to: "designer", kind: "assigned" as const, action: `Assigned to ${names.newDesigner ?? ""}`.trim(), fromLabel: from,
          toLabel: orderHolderLabel("designer", names.newDesigner), start: true, setDesigner: input.designerId };
      }
      return { ...base, to: "incharge", kind: "forwarded" as const, action: "Forwarded", fromLabel: from, toLabel: "Filing Incharge", start: true };
    case "ask":
      if (!note) return { error: ORDER_NOTE_MSG.ask };
      return { ...base, to: "client_q", kind: "question_to_customer" as const, action: "Question to customer", fromLabel: from, toLabel: "Customer", message: { from: "admin", text: note } };
    case "assign":
      if (!input.designerId) return { error: ORDER_NOTE_MSG.designer };
      return { ...base, to: "designer", kind: "assigned" as const, action: `Assigned to ${names.newDesigner ?? ""}`.trim(), fromLabel: from,
        toLabel: orderHolderLabel("designer", names.newDesigner), setDesigner: input.designerId };
    case "submit":
      if (!input.files) return { error: ORDER_NOTE_MSG.files };
      // To the Filing Checker first (owner 2026-11-07), who sends it on to the Filing Incharge; or, when the Checker is
      // off, to someone else of the filing team to check, or straight to the Incharge.
      if (input.checkTo === "incharge") return { ...base, to: "incharge", kind: "rev_submitted" as const, action: "Submitted Rev", fromLabel: from, toLabel: "Filing Incharge", revBump: true, setChecker: null };
      if (input.checkTo && typeof input.checkTo === "object") {
        return { ...base, to: "checker", kind: "rev_submitted" as const, action: "Submitted Rev", fromLabel: from, toLabel: `Filing Checker · ${input.checkTo.name}`, revBump: true, setChecker: input.checkTo.id };
      }
      return { ...base, to: "checker", kind: "rev_submitted" as const, action: "Submitted Rev", fromLabel: from, toLabel: "Filing Checker", revBump: true, setChecker: null };
    case "checked":
      return { ...base, to: "incharge", kind: "checked" as const, action: "Checked", fromLabel: from, toLabel: "Filing Incharge", setChecker: null };
    case "approve":
      return { ...base, to: "admin", kind: "approved_by_incharge" as const, action: "Approved by Incharge", fromLabel: from, toLabel: "Admin" };
    case "produce":
      return toProduction("Approved by Incharge · sent to production", s.pendingRev ?? s.rev);
    case "release":
      return toProduction("Released to production", s.pendingRev ?? s.rev);
    case "reuse":
      return toProduction(`Add-on · reused print files from ${names.reuseFrom ?? "previous order"}`, 1);
    case "back": {
      if (!note) return { error: ORDER_NOTE_MSG.back };
      // A printed sample the Incharge rejects goes back to the designer for a new file, still the same TP Rev.
      // Admin on the test print photos (owner 2026-11-11): to Camera (retake), the designer (new file) or the Incharge.
      if (s.at === "admin" && s.testPrint === "ready") {
        const to = input.backTo ?? "designer";
        return { ...base, to, kind: "sent_back" as const, action: "Sent back", fromLabel: from, toLabel: orderHolderLabel(to, names.designer), backs: 1,
          clearPending: to === "designer", testPrint: to === "designer" ? "needed" as const : "ready" as const };
      }
      // The Filing Incharge on Camera's photos (owner 2026-11-16): Camera takes them again.
      if (s.at === "incharge" && s.testPrint === "ready" && input.backTo === "camera") {
        return { ...base, to: "camera", kind: "sent_back" as const, action: "Sent back", fromLabel: from, toLabel: "Camera", backs: 1, testPrint: "ready" as const };
      }
      const sample = (s.at === "incharge" || s.at === "camera") && s.testPrint === "ready";
      const to: Holder | undefined = s.at === "admin" ? "incharge" : s.at === "checker" ? "designer"
        : s.at === "incharge" ? (s.pendingRev || sample ? "designer" : "admin") : s.at === "designer" ? "incharge"
        : sample ? "designer" : undefined;
      if (!to) return { error: ORDER_NOTE_MSG.moved };
      // Back to the designer who made it by default, or another one picked (owner 2026-11-12).
      const other = to === "designer" && input.designerId && input.designerId !== s.designerId;
      // With Camera, only the Filing Incharge sends it back (owner 2026-11-11).
      return { ...base, to, kind: "sent_back" as const, action: "Sent back", fromLabel: s.at === "camera" ? "Filing Incharge" : from,
        toLabel: orderHolderLabel(to, other ? names.newDesigner : names.designer), backs: 1, clearPending: to === "designer",
        ...(other ? { setDesigner: input.designerId! } : {}),
        ...(sample ? { testPrint: "needed" as const } : {}), ...(s.at === "checker" ? { setChecker: null } : {}) };
    }
    case "c_reply":
      if (!note) return { error: ORDER_NOTE_MSG.reply };
      return { ...base, to: "admin", kind: "customer_replied" as const, action: "Customer replied", fromLabel: "Customer", toLabel: "Admin", message: { from: "customer", text: note } };
    case "test_print": {
      // The designer's one-size file is printed as a sample: Printing by default, or straight to Cutting (owner
      // 2026-11-06); it returns to the Incharge after Cutting.
      const stage = input.stage === "cutting" ? "cutting" : "printing";
      const label = stage === "cutting" ? "Cutting" : "Printing";
      return {
        ...base, to: stage, kind: "tp_sent" as const, action: `Test print sent to ${label}`, fromLabel: from, toLabel: label,
        sendRev: s.pendingRev, start: true, clearPending: true, testPrint: "printing",
      };
    }
    case "tp_photos":
      // Camera's photos go to the Filing Incharge (owner 2026-11-16), who checks them and sends them to Admin.
      return { ...base, to: "incharge", kind: "tp_photos_incharge" as const, action: "Test print photos to Filing Incharge", fromLabel: from, toLabel: "Filing Incharge" };
    case "tp_ok":
      return { ...base, to: "admin", kind: "tp_photos_admin" as const, action: "Test print photos to Admin", fromLabel: from, toLabel: "Admin" };
    case "tp_send":
      return { ...base, to: "client", kind: "tp_sent_to_customer" as const, action: "Test print sent to customer", fromLabel: from, toLabel: "Customer", testPrint: "customer" };
    case "c_approve":
      // To Admin first (owner 2026-11-07): Admin checks and sends it on to the Filing Incharge ("Assign To...").
      return {
        ...base, to: "admin", kind: "tp_approved" as const, action: "Test print approved", fromLabel: "Customer", toLabel: "Admin", testPrint: "approved",
        message: { from: "system", text: "You approved the test print. We are making all sizes now." },
      };
    case "admin_approve":
      return {
        ...base, to: "incharge", kind: "tp_approved" as const, action: "Test print approved by Admin for the customer", fromLabel: "Admin", toLabel: "Filing Incharge",
        testPrint: "approved", message: { from: "system", text: "J&S recorded your approval of the test print." },
      };
    case "c_changes":
      return {
        ...base, to: "admin", kind: "customer_changes" as const, action: "Customer requested changes", fromLabel: "Customer", toLabel: "Admin", testPrint: "needed",
        // Their changes are their message in the chat, naming the Rev, like a mockup article's (owner 2026-11-06).
        message: note
          ? { from: "customer", text: `Test print${input.tpRev ? ` · Rev ${input.tpRev}` : ""} · changes:\n${note}` }
          : { from: "system", text: "Changes requested. Tell us below what to change." },
      };
  }
}

/**
 * The test print sample goes Printing -> Transfer -> Cutting (owner 2026-11-06: Cutting is its last stage); Cutting
 * completing it sends it back to the Filing Incharge for photos. Returns that move, or null for a normal order.
 */
export function testPrintReturn(at: Holder, testPrint: TestPrint): { to: Holder; kind: HistoryKind; action: string; fromLabel: string; toLabel: string; testPrint: TestPrint } | null {
  if (testPrint !== "printing" || at !== "cutting") return null;
  // To Camera for photos (owner 2026-11-11); the Filing Incharge is told at the same time (TP_AT_CAMERA).
  return { to: "camera", kind: "tp_done" as const, action: "Test print done", fromLabel: "Cutting", toLabel: "Camera", testPrint: "ready" };
}

/** History row for the Filing Incharge when the printed sample goes to Camera (owner 2026-11-11: both at once). */
export const TP_AT_CAMERA = "Test print with Camera for photos";
/** The Filing Incharge got the printed sample (owner 2026-11-11): "✓ Received" takes it off their Inbox. */
export const TP_RECEIVED = "Test print sample received";

/** Has the Filing Incharge marked this round's sample received (a Received after the last "with Camera")? */
export function sampleReceived(history: { action: string; kind?: string | null; at: Date | string }[]): boolean {
  const last = (k: string) => Math.max(0, ...history.filter((h) => kindOf(h) === k).map((h) => new Date(h.at).getTime()));
  const cam = last("tp_at_camera");
  return cam > 0 && last("tp_received") >= cam;
}

/** The TP Rev being made now: one more than the customer's change requests. */
export const tpRevNow = (customerChanges: number) => customerChanges + 1;

/** Test print photos of one TP Rev (owner 2026-11-06), the main picture first, like a mockup revision. */
export function tpPhotos<F extends { scope: string; rev: number | null; isMain: boolean }>(files: F[], rev: number): F[] {
  return files.filter((f) => f.scope === "tp_photo" && f.rev === rev).sort((a, b) => Number(b.isMain) - Number(a.isMain));
}

/** The newest TP Rev that has photos, or null. */
export const lastTpRev = (files: { scope: string; rev: number | null }[]) =>
  files.reduce<number | null>((m, f) => (f.scope === "tp_photo" && f.rev && (!m || f.rev > m) ? f.rev : m), null);

type PrintFile = { scope: string; rev: number | null };
type PrintHistory = { action: string; rev: number | null; kind?: string | null };
const printInputs = (files: PrintFile[], history: PrintHistory[], upto: number | null) => ({
  revs: files.filter((f) => f.scope === "print_rev" && f.rev !== null && (upto === null || f.rev <= upto)).map((f) => f.rev!),
  asked: history.filter((h) => kindOf(h) === "customer_changes").map((h) => h.rev ?? 0),
});

/**
 * An order's print file version (owner 2026-11-06, whole numbers only since 2026-11-12): only the customer's test print
 * changes make a new number (1 → 2); an internal back (Checker / Incharge) keeps it (no 1.1). Null before the first file.
 */
export function printVersion(files: PrintFile[], history: PrintHistory[], upto: number | null): string | null {
  const { revs, asked } = printInputs(files, history, upto);
  return revs.length ? customerVersion(articleVersions(revs, asked).get(Math.max(...revs))!) : null;
}

/** The version the designer's next print file will get. */
export function nextPrintVersion(files: PrintFile[], history: PrintHistory[]): string {
  const { revs, asked } = printInputs(files, history, null);
  return customerVersion(nextArticleVersion(revs, asked))!;
}

// ── After approval, like a mockup (owner 2026-11-06) ────────────────────────────────────────────────────────────
// The customer may approve any test print Rev J&S sent them (work on a newer one stops), and after approval ask for a
// change at any time; Admin accepts it (a new test print round) or declines it (the approval stays).

export const TP_CHANGE_ASKED = "Test print change requested";
/** "Test print change requested · Rev 2 · approve": the Rev and the kind ride on the history row. */
export const tpAskAction = (kind: "approve" | "changes", n: number) => `${TP_CHANGE_ASKED} · Rev ${n}${kind === "approve" ? " · approve" : ""}`;
export const TP_CHANGE_ACCEPTED = "Change accepted · test print";
export const TP_CHANGE_DECLINED = "Change declined";

/** The customer's change request after approval still waiting for Admin, or null. */
export function tpChangePending(history: { action: string; kind?: string | null; data?: HistoryData | null; note: string | null; at: Date | string }[]):
  { note: string; at: Date | string; kind: "approve" | "changes"; n: number | null } | null {
  const last = [...history].reverse().find((h) => ["tp_change_requested", "tp_change_accepted", "change_declined"].includes(kindOf(h)));
  if (!last || kindOf(last) !== "tp_change_requested") return null;
  const d = dataOf(last);
  return { note: last.note ?? "", at: last.at, kind: d.approve ? "approve" : "changes", n: d.rev ?? null };
}

/** The approved TP Rev, or null. */
export const tpApproved = (rounds: TestPrintRound[]) => rounds.filter((t) => t.result === "approved").at(-1) ?? null;

/**
 * Whether the customer may approve this TP Rev now: one J&S sent them, while the test print is not approved yet.
 * Returns an error message, or null when allowed.
 */
export function canApproveTpRev(testPrint: string, rounds: TestPrintRound[], n: number): string | null {
  if (testPrint === "none") return "This order has no test print.";
  if (testPrint === "approved") return "The test print is already approved.";
  if (!rounds.some((t) => t.n === n && t.toCustomerAt)) return "This test print was not sent to you.";
  return null;
}

/** Test print under way (not none, not approved): shown with a TEST PRINT tag (owner 2026-11-06). */
export const inTestPrint = (t: string) => t !== "none" && t !== "approved";

/** One test print round, "TP Rev n" (owner 2026-11-06: a rev history like mockups). */
export type TestPrintRound = {
  n: number; fileRev: number | null; sentAt: Date; doneAt: Date | null; toCustomerAt: Date | null;
  result: "approved" | "changes" | null; by: string | null; note: string;
};

/**
 * Test print rounds from an order's history, oldest first. A new TP Rev starts only after the customer asked for
 * changes (owner 2026-11-06); the Incharge sending the file back to the designer stays in the same TP Rev.
 */
export function testPrintRounds(history: { action: string; kind?: string | null; data?: HistoryData | null; fromLabel: string; at: Date; rev: number | null; note: string | null }[]): TestPrintRound[] {
  const out: TestPrintRound[] = [];
  // Typed history (owner 2026-11-17): by kind and data, never by the action text.
  const namedApproval = (h: (typeof history)[number] | undefined) => !!h && kindOf(h) === "tp_approved" && dataOf(h).rev !== undefined;
  history.forEach((h, i) => {
    const cur = out.at(-1);
    const k = kindOf(h);
    // Admin accepted the customer's change request after approval (owner 2026-11-12): the approval comes off for
    // everyone; that TP Rev now reads "changes asked" and a new TP Rev follows. Approving another Rev instead keeps one.
    if (k === "tp_change_accepted" && !namedApproval(history[i + 1])) {
      const t = [...out].reverse().find((x) => x.result === "approved");
      const next = history[i + 1];
      const asked = next && kindOf(next) === "customer_changes" ? next : null;
      if (t) { t.result = "changes"; t.by = "Customer"; t.note = asked?.note ?? ""; }
      return;
    }
    if (namedApproval(h)) {
      const t = out.find((x) => x.n === dataOf(h).rev);
      if (t) { t.result = "approved"; t.by = h.fromLabel; }
      return;
    }
    if (k === "tp_sent") {
      if (cur && !cur.result) { cur.fileRev = h.rev; cur.sentAt = h.at; cur.doneAt = null; cur.toCustomerAt = null; return; }
      out.push({ n: out.length + 1, fileRev: h.rev, sentAt: h.at, doneAt: null, toCustomerAt: null, result: null, by: null, note: "" });
    } else if (!cur || cur.result) return;
    else if (k === "tp_done") cur.doneAt = h.at;
    else if (k === "tp_sent_to_customer") cur.toCustomerAt = h.at;
    else if (k === "tp_approved") { cur.result = "approved"; cur.by = h.fromLabel; }
    else if (k === "customer_changes" && cur.toCustomerAt) { cur.result = "changes"; cur.by = h.fromLabel; cur.note = h.note ?? ""; }
  });
  return out;
}

export const ORDER_ACTION_LABEL: Record<OrderAction, string> = {
  forward: "Send to Filing Incharge",
  ask: "Ask customer",
  assign: "Assign",
  submit: "Submit Rev",
  approve: "Send to Admin",
  back: "↩ Back",
  produce: "✓ Approve · send to production",
  reuse: "✓ Reuse files · send to production",
  release: "Release to production",
  checked: "✓ Checked · send to Incharge",
  c_reply: "Send reply",
  test_print: "Send test print to Printing",
  tp_photos: "Save photos",
  tp_ok: "✓ Send to Admin",
  tp_send: "Send test print to customer",
  c_approve: "✓ Approve test print",
  c_changes: "Request changes",
  admin_approve: "✓ Customer approved",
};

export function orderBackLabel(s: OrderState): string {
  if (s.at === "admin") return "↩ Back to Incharge";
  if (s.at === "checker") return "↩ Back to Designer";
  if (s.at === "incharge") return s.pendingRev ? "↩ Back to Designer" : "↩ Back to Admin";
  return "↩ Back to Incharge with query";
}
