/**
 * Order confirmation rules (spec 016). Pure functions shared by the side bar, the cards and the server.
 *
 * A Filing Designer asks; the question goes up one step at a time (Filing Incharge → Admin) and the answer comes back
 * the same way (Admin → Filing Incharge → designer), owner 2026-11-19 ("har darje se guzre ga"). It is confirmed when
 * the answer reaches the designer; the designer has nothing to press.
 */

export type CfHolder = "designer" | "incharge" | "admin";
export type CfDir = "ask" | "answer";
export type CfStatus = "open" | "confirmed" | "cancelled";
export type CfScope = "whole" | "pieces";
export type CfState = { holder: CfHolder; dir: CfDir; status: CfStatus };
export type CfActor = { role: string; department: string | null; userId: string };
/**
 * No cancel (owner 2026-11-19): a confirmation always ends with an answer. `reask`: the Filing Incharge, holding
 * Admin's answer, asks Admin again (owner 2026-11-21); it opens with Admin again and the answer is cleared.
 */
export type CfAction = "answer" | "pass_up" | "pass_down" | "reask";

export const CF_MSG = {
  notYours: "Only the order's Filing Designer can ask a confirmation.",
  notWithYou: "A confirmation can be asked only while the order is with you.",
  testPrint: "Not while the test print is running. The customer is asked through the test print.",
  wholeOpen: "A confirmation for the whole order is already open.",
  /** One of the two is needed (owner 2026-11-19): a written question, or a picture that shows it. */
  question: "Write the question or add a picture.",
  answer: "Write the answer.",
  pieces: "Tick the pieces to confirm.",
  held: "A ticked piece is already on confirmation or in a shortfall.",
  allPieces: "No piece would be left to make. Choose Whole order instead.",
  moved: "This confirmation has moved. Refresh and try again.",
  locked: "Waiting for a confirmation on the whole order.",
} as const;

export const CF_HOLDER_NAME: Record<CfHolder, string> = { designer: "Filing Designer", incharge: "Filing Incharge", admin: "Admin" };

/** Test print stages that are not running (spec 012): a confirmation can be asked again once it is approved. */
const TP_DONE = ["none", "approved"];

/** Whether this user may ask a confirmation on the order part now; the reason when not. */
export function canRaise(part: { type: string; at: string; designerId: string | null; testPrint: string }, a: CfActor, wholeOpen: boolean): string | null {
  if (a.role !== "designer" || a.department !== "filing" || part.designerId !== a.userId) return CF_MSG.notYours;
  if (part.type !== "order" || part.at !== "designer") return CF_MSG.notWithYou;
  if (!TP_DONE.includes(part.testPrint)) return CF_MSG.testPrint;
  if (wholeOpen) return CF_MSG.wholeOpen;
  return null;
}

/** Where the designer may send it (owner 2026-11-19: "Send to", the Incharge by default, or Admin). */
export type CfSendTo = "incharge" | "admin";

/**
 * Who gets the question first: the one chosen (the Filing Incharge by default), and always Admin when the designer is
 * that Incharge too (no chat with oneself).
 */
export const firstHolder = (askerIsIncharge: boolean, to: CfSendTo = "incharge"): CfHolder => (askerIsIncharge || to === "admin" ? "admin" : "incharge");

/** What this user may press on the confirmation now: only its holder moves it. */
export function confirmationActions(a: CfActor, c: CfState): CfAction[] {
  if (c.status !== "open") return [];
  const out: CfAction[] = [];
  const filingIncharge = a.role === "incharge" && a.department === "filing";
  if (c.holder === "incharge" && filingIncharge) out.push(...(c.dir === "ask" ? (["answer", "pass_up"] as const) : (["pass_down", "reask"] as const)));
  if (c.holder === "admin" && a.role === "admin" && c.dir === "ask") out.push("answer");
  return out;
}

/**
 * The step after an action. Admin's answer goes back the way the question came: to the Filing Incharge first (step by
 * step), or `straight` to the designer when it came straight to Admin (sent to Admin, or the asker is the Incharge).
 * Reaching the designer with an answer is "confirmed".
 */
export function nextStep(c: CfState, action: CfAction, straight: boolean): CfState {
  const confirmed: CfState = { holder: "designer", dir: "answer", status: "confirmed" };
  switch (action) {
    case "pass_up":
    case "reask": return { holder: "admin", dir: "ask", status: "open" };
    case "answer": return c.holder === "admin" && !straight ? { holder: "incharge", dir: "answer", status: "open" } : confirmed;
    case "pass_down": return confirmed;
  }
}

/**
 * The ticked sheet rows (1-based, one per piece; a sizes-only sheet has one plain row per piece too): at least one,
 * each once, inside the sheet, not already held; and some pieces must be left to make, else it is a Whole order.
 */
export function validatePieces(picked: number[], totalRows: number, heldRows: number[], partial: number[] = []): { rows: number[] } | { error: string } {
  if (!picked.length || new Set(picked).size !== picked.length || picked.some((n) => !Number.isInteger(n) || n < 1 || n > totalRows)) {
    return { error: CF_MSG.pieces };
  }
  if (picked.some((n) => heldRows.includes(n))) return { error: CF_MSG.held };
  // A piece with only some parts waiting still goes on with the rest (owner 2026-11-20: the neck of every size), so
  // only the wholly held ones count.
  const whole = picked.filter((n) => !partial.includes(n)).length;
  if (whole + new Set(heldRows.filter((n) => n >= 1 && n <= totalRows)).size >= totalRows) return { error: CF_MSG.allPieces };
  return { rows: [...picked].sort((x, y) => x - y) };
}

/** A held piece's label without the sheet's blank marks: "#4 · S · _ · 1" → "#4 · S · 1". */
export const cleanPiece = (label: string) => label.split(" · ").filter((x) => x.trim() && x.trim() !== "_").join(" · ");

/** The question as it goes on (the customer's chat): the words, then the pieces it is about (owner 2026-11-19). */
export const questionText = (question: string, pieces: string[]) =>
  pieces.length ? `${question}${question ? "\n\n" : ""}Pieces:\n${pieces.map((p) => `• ${p}`).join("\n")}` : question;

/** A question needs words or at least one picture (owner 2026-11-19). */
export const hasQuestion = (text: string, files: number) => text.trim().length > 0 || files > 0;

/** The part's n-th pieces confirmation: "OR-1001-2-C1" (like a shortfall's -S1). */
export const cfCodeFor = (partCode: string, n: number) => `${partCode}-C${n}`;

/** The latest message on a confirmation: its own talks, and the customer's chat while it was open with Admin. */
export type CfLast = { ch: string; src: string; who: string; at: string; admin: boolean; asker: boolean; first: boolean };

export type CfStatusTone = "warn" | "ok" | "bad";

/**
 * The Status column (owner 2026-11-21: "pta chle k kia hua"): what happened last in words, its tone, who and when.
 * Waiting on someone is warn (amber), an answer is ok (green); closed ones say Confirmed / Cancelled.
 */
export function cfStatus(c: { status: string; last: CfLast | null; customer: string }): { label: string; tone: CfStatusTone; who: string; at: string | null } {
  const l = c.last;
  if (c.status === "confirmed") return { label: "✓ Confirmed", tone: "ok", who: l?.who ?? "", at: l?.at ?? null };
  if (c.status === "cancelled") return { label: "Cancelled", tone: "bad", who: l?.who ?? "", at: l?.at ?? null };
  if (!l) return { label: "Open", tone: "warn", who: "", at: null };
  const done = (label: string, tone: CfStatusTone) => ({ label, tone, who: l.ch === "customer" && l.src === "customer" ? c.customer : l.who, at: l.at });
  if (l.ch === "customer") return l.src === "customer" ? done("💬 Customer replied", "ok") : done("Asked customer", "warn");
  if (l.admin) return done("Admin replied", "ok");
  if (l.asker) return done(l.first ? "Designer asked" : "Designer asked again", "warn");
  return l.ch === "admin_incharge" ? done("Sent to Admin", "warn") : done("Incharge replied", "ok");
}

/** Its history text, e.g. "Confirmation OR-1001-2-C1 answered"; the kind follows from it (history-kind.ts). */
export const cfAction = (code: string | null, step: "asked" | "sent to Admin" | "answered" | "confirmed" | "cancelled") =>
  `Confirmation ${code ? `${code} ` : ""}${step}`;
