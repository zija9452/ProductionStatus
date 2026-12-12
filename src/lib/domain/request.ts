/** Request rules shared by the mockup wizard (client) and the submit action (server). Pure functions. */
import { clearSameAs, validateSameAs, type FileSide } from "./products";

export type RequestType = "mockup" | "order";
export type Holder =
  | "admin" | "incharge" | "designer" | "client" | "client_q" | "done"
  | "printing" | "transfer" | "cutting" | "received" | "stitching" | "finishing" | "packing" | "shipment"
  // 014 order parts: waiting for its article's design approval; cancelled by Admin while held.
  | "hold" | "cancelled"
  // The Filing Checker (owner 2026-11-07).
  | "checker"
  // Camera: the printed test print sample, for photos (owner 2026-11-11).
  | "camera";

export type DraftFile = {
  id: string; provider: string; key: string; name: string; mime: string; size: number;
  /** An order print file (owner 2026-11-16): the artwork part it shows, and unticked = not for Printing. */
  part?: string | null; noPrint?: boolean;
  /** An office folder file: where that PC's folder was ("E:\"), null = the server (owner 2026-11-16). */
  shareRoot?: string | null;
};
/** A customer file on a product card: ideal image, front or back (spec 011). */
export type SideFile = DraftFile & { side: FileSide; part?: string };
/**
 * One product card of a mockup request (spec 011): `notes` is the mockup description; `sameAs` points to the card
 * whose design it copies (then it has no own files or front/back descriptions).
 */
export type DraftItem = {
  /** `itemName`: the customer's name for the card ("Home", "Away"), required. */
  id: string; categoryId: string; categoryName: string; itemName: string; neckStyle: string; notes: string;
  frontDesc: string; backDesc: string; sameAs: string | null; files: SideFile[];
  /** Right sleeve, left sleeve and anything else (owner 2026-10-28). */
  rightDesc: string; leftDesc: string; otherDesc: string;
  /**
   * The article's Admin-defined parts the customer described (owner 2026-10-29); their files have `part` set. The
   * fixed descriptions above stay empty in new drafts (old requests only).
   */
  parts: { name: string; desc: string }[];
  /** Parts besides the first the customer opened (they stay open until closed). */
  open?: string[];
};
export type MockupDraft = { id: string; title: string; notes: string; items: DraftItem[] };

export const MAX_FILE_BYTES = 100 * 1024 * 1024;

export const MOCKUP_STEPS = ["Designs & categories", "Review"] as const;

export const MSG = {
  title: "Add your team or request name.",
  category: "Add at least one article.",
  art: (card: string) => `${card}: add a description or a picture, so our designers know what to make.`,
  terms: "Accept the Terms & conditions to submit.",
  fileSize: "Files must be 100 MB or smaller.",
} as const;

/** A card a designer can work from: a picture/file or a description. */
export const cardHasArt = (i: DraftItem) => !!(i.files.length || [i.notes, i.frontDesc, i.backDesc, i.rightDesc, i.leftDesc, i.otherDesc,
  ...(i.parts ?? []).map((x) => x.desc)].some((v) => (v ?? "").trim()));

/**
 * The first card that is not ready, with what to fix (shown on the card itself). Owner 2026-10-27: every card needs a
 * name and a description or a picture, not just one card of the request; a card copying another design is covered
 * by that one.
 */
export function cardError(d: MockupDraft): { id: string; message: string } | null {
  for (const i of d.items) {
    if (!i.sameAs && !cardHasArt(i)) return { id: i.id, message: MSG.art(itemTitle(d.items, i.id)) };
  }
  return null;
}

/** Error for the given wizard step (0 Designs & categories, 1 Review), or "" when it can continue. */
export function validateMockupStep(d: MockupDraft, step: number, termsAccepted = false): string {
  if (!d.title.trim()) return MSG.title;
  if (d.items.length === 0) return MSG.category;
  const link = validateSameAs(d.items);
  if (link) return link;
  const card = cardError(d);
  if (card) return card.message;
  if (step >= 1 && !termsAccepted) return MSG.terms;
  return "";
}

/** A new product card. */
export const newItem = (categoryId: string, categoryName: string): DraftItem => ({
  id: crypto.randomUUID(), categoryId, categoryName, itemName: "", neckStyle: "", notes: "", frontDesc: "", backDesc: "",
  rightDesc: "", leftDesc: "", otherDesc: "", parts: [], open: [], sameAs: null, files: [],
});

/** Removes a card; cards that copied its design get their own again. */
export const removeItem = (d: MockupDraft, id: string): MockupDraft => ({ ...d, items: clearSameAs(d.items, id) });

/**
 * Card title: the article and the customer's name for it ("Jersey · Home"); without a name, numbered when the
 * request has the article more than once ("Jersey #2").
 */
export function itemTitle(items: { id: string; categoryId: string | null; categoryName: string; itemName?: string | null; neckStyle?: string | null }[], id: string): string {
  const it = items.find((x) => x.id === id);
  if (!it) return "";
  // No name of its own (owner 2026-11-03): the team name is on the request, an article is its product + style.
  const name = (it.itemName || it.neckStyle || "").trim();
  const key = (x: typeof it) => `${x.categoryId ?? x.categoryName}|${(x.itemName || x.neckStyle || "").trim()}`;
  const same = items.filter((x) => key(x) === key(it));
  // A style named like its product ("Short" of Short) is said once, not "Short · Short" (owner 2026-11-06).
  const base = name && name.toLowerCase() !== it.categoryName.trim().toLowerCase() ? `${it.categoryName} · ${name}` : it.categoryName;
  return same.length > 1 ? `${base} #${same.indexOf(it) + 1}` : base;
}

/** At least 5 digits (owner 2026-12-09): MR-00001 … MR-99999, then MR-100000; orders the same (OR-00001). */
export const padCodeNumber = (n: number | string) => String(n).padStart(5, "0");
export const formatCode = (type: RequestType, n: number) => `${type === "mockup" ? "MR" : "OR"}-${padCodeNumber(n)}`;
/** Spec 020: a sample's number, SR-00001 (its own counter). */
export const formatSampleCode = (n: number) => `SR-${padCodeNumber(n)}`;
/** Spec 020: why Admin declined a sample (the note of its last "Sample declined" row), or "". */
export const declineReason = (history: { kind?: string | null; note?: string | null }[]) =>
  [...history].reverse().find((h) => h.kind === "sample_declined")?.note ?? "";
/** Spec 020: the sample request form. */
export const SAMPLE_MSG = {
  empty: "Add a picture or write what you need.", customer: "Choose the customer.",
  noProducts: "Approve the sample with its products first.",
} as const;

export const MOCKUP_STAGES = ["Submitted", "Mockup design", "Awaiting your approval", "Approved"] as const;
/**
 * What the customer sees of an order (owner 2026-10-26): production runs on the office server, so its stages
 * (Printing … Packing) are one step, "In production"; staff keep the detailed stages.
 */
export const ORDER_STAGES = ["Submitted", "Preparing print files", "In production", "Dispatched"] as const;
/** Customer steps of an order with a test print (spec 012). */
export const TEST_PRINT_STAGES = ["Submitted", "Test print", "Your approval", "In production", "Dispatched"] as const;

/** The customer's steps for a request. */
export const customerStages = (type: RequestType, testPrint = "none"): readonly string[] =>
  type === "mockup" ? MOCKUP_STAGES : testPrint === "none" ? ORDER_STAGES : TEST_PRINT_STAGES;

const PROD: Holder[] = ["printing", "transfer", "cutting", "received", "stitching", "finishing", "packing", "shipment"];

/** Index of the customer-facing stage (prototype `stageOf`). */
export function stageIndex(type: RequestType, at: Holder, started: boolean, testPrint = "none"): number {
  if (type === "mockup") return at === "done" ? 3 : at === "client" ? 2 : started ? 1 : 0;
  if (testPrint !== "none") {
    if (at === "done") return 4;
    if (testPrint === "approved") return 3;
    if (testPrint === "customer") return 2;
    return started ? 1 : 0;
  }
  if (at === "done") return 3;
  return PROD.includes(at) ? 2 : started ? 1 : 0;
}

export type PillTone = "new" | "prog" | "ok" | "bad";

/** Customer status pill (prototype `statusLabel`). */
export function customerStatus(type: RequestType, at: Holder, started: boolean, testPrint = "none"): [string, PillTone] {
  if (at === "client_q") return ["Reply needed", "bad"];
  // An order part waiting for the customer's design approval, or cancelled while it waited (owner 2026-11-06).
  if (at === "hold") return ["⏳ Mockup not approved yet", "new"];
  if (at === "cancelled") return ["Cancelled", "bad"];
  const st = customerStages(type, testPrint);
  const s = stageIndex(type, at, started, testPrint);
  if (type === "mockup" && s === 2) return [st[s], "prog"];
  if (testPrint === "customer") return ["🧪 Test print · waiting for your approval", "bad"];
  if (s === st.length - 1) return [st[s], "ok"];
  return [st[s], s === 0 ? "new" : "prog"];
}

/** "Now with …" text for staff lists (prototype `nowText`). */
export function nowWith(type: RequestType, at: Holder, designer?: string | null, sample = false): string {
  // A sample's design may be approved by Admin (spec 020): not "by customer".
  if (at === "done") return type === "order" ? "Dispatched" : sample ? "Design approved" : "Approved by customer";
  if (at === "client") return "Customer · awaiting approval";
  if (at === "client_q") return "Customer · reply needed";
  const dep = type === "mockup" ? "Mockup" : "Filing";
  if (at === "designer") return `${dep} Designer · ${designer ?? ""}`;
  if (at === "incharge") return `${dep} Incharge`;
  if (at === "admin") return "Admin";
  if (at === "checker") return "Filing Checker";
  if (at === "camera") return "Camera · test print photos";
  if (at === "hold") return "⏳ On hold · design not approved";
  if (at === "cancelled") return "Cancelled";
  return at.charAt(0).toUpperCase() + at.slice(1);
}

/** History of a conversation-only step (no move); kept out of the list's "last action" so the inbox reason stays the move. */
export const CHAT_HANDLED = "Message marked as handled";
/** Also "Message from Incharge" (lib/domain/channels.ts INCHARGE_MESSAGE): rings Admin's bell, not a move. */
export const CHAT_ACTIONS = ["Customer message", "Replied to customer", CHAT_HANDLED, "Message from Incharge", "Message from Admin", "Message from Designer"];

/** Shown when a server call fails on the way (network, database timeout), so buttons never stay busy. */
/** Shown when a button that needs the server is pressed with no internet (spec 019 FR-020: calm, nothing half-saved). */
export const NET_ERROR = "No internet connection. This needs internet: nothing was saved, try again when it is back.";

/** "Record a customer's answer" search results shown at a time (owner 2026-11-03: 100+ customers, 1000+ articles). */
export const WAITING_LIMIT = 20;

/** "13 Nov 2026" in Pakistan time, the same on the server and in the browser (owner 2026-11-13: dates on requests). */
export const dayLabel = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" });

/** "Thu, 13 Nov 2026 · 10:18 AM" in Pakistan time: the exact day and time a request came in (owner 2026-11-13). */
export const dateTimeLabel = (d: Date | string) => {
  const x = new Date(d);
  const day = x.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" });
  const time = x.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" });
  return `${day} · ${time}`;
};

/** History action of an article the customer added to their mockup later ("+ Add article"). */
export const ARTICLE_ADDED = "Article added";
