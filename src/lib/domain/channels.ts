import type { Role } from "./roles";
import { dataOf, kindOf, type HistoryData } from "./history-kind";

/**
 * Chats on a request (owner 2026-10-26): each pair talks in its own box. The customer only ever talks to Admin,
 * Admin to the Incharge, the Incharge to their designer. Staff chats never reach the customer. Admin ↔ designer (owner
 * 2026-11-05): once Admin sends an article's changes straight to a designer, the two have their own chat. Orders
 * (owner 2026-11-20): the Filing Checker has a chat with the designer (sent back = a mistake) and one with the
 * Incharge (sent on = checked, OK).
 */
export const CHANNELS = ["customer", "admin_incharge", "incharge_designer", "admin_designer", "checker_incharge", "checker_designer"] as const;
export type Channel = (typeof CHANNELS)[number];

export type ChannelViewer = {
  role: Role;
  userId: string;
  /** The viewer also holds the Incharge role (Incharge + Designer): no chat with themselves. */
  alsoIncharge: boolean;
};

/**
 * Chats this staff member sees on a request, in tab order. The Incharge's designer tab is there while they can assign
 * (work with them) or once someone else is the designer. Admin may read the Incharge ↔ designer chat (not write).
 */
export function channelsFor(v: ChannelViewer, r: { designerId: string | null; at: string; type?: string; checkerId?: string | null }): Channel[] {
  const otherDesigner = !!r.designerId && r.designerId !== v.userId;
  // Orders with a designer (owner 2026-11-20): the Checker's chats.
  const ord = r.type === "order" && !!r.designerId;
  switch (v.role) {
    case "admin": return [...(r.designerId ? ["customer", "admin_incharge", "incharge_designer"] as const : ["customer", "admin_incharge"] as const),
      ...(ord ? ["checker_incharge", "checker_designer"] as const : [])];
    case "incharge": return [...(otherDesigner || r.at === "incharge" ? ["admin_incharge", "incharge_designer"] as const : ["admin_incharge"] as const),
      ...(ord ? ["checker_incharge"] as const : [])];
    case "designer": return [...(r.designerId === v.userId && !v.alsoIncharge ? ["incharge_designer"] as const : []),
      // Their own order: the Checker's notes on it. Picked to check someone else's: they are the Checker there.
      ...(ord && r.designerId === v.userId ? ["checker_designer"] as const : []),
      ...(ord && r.designerId !== v.userId && r.checkerId === v.userId ? ["checker_designer", "checker_incharge"] as const : [])];
    case "checker": return ord ? ["checker_designer", "checker_incharge"] : [];
    default: return [];
  }
}

/** One chat: its channel and, for Incharge ↔ designer chats of article-wise mockups, which designer. */
export type ChatRef = { channel: Channel; peerId: string | null };

/** A chat's tab key: the channel, or "incharge_designer:<designer id>". */
export const chatKey = (c: ChatRef) => (c.peerId ? `${c.channel}:${c.peerId}` : c.channel);

/**
 * Chats on a request with the designer chat split per designer: article-wise mockups whose articles went to different
 * designers (owner 2026-10-28) get one Incharge ↔ designer chat per designer; a designer only sees their own.
 */
export function chatsFor(v: ChannelViewer, r: {
  designerId: string | null; at: string; articleWise?: boolean; designers?: (string | null)[];
  /** Article-wise: each article's designer; otherwise the designers the request had before (pastDesignerIds). */
  /** Designers with an Admin ↔ designer chat on this request (adminDesignerIds). */
  adminDesigners?: string[];
}): ChatRef[] {
  const base = channelsFor(v, r);
  const ad = r.adminDesigners ?? [];
  // Admin <-> designer chats: article moves Admin sent straight, or an order Admin gave a designer (owner 2026-11-06).
  const direct = (): ChatRef[] => [
    ...(v.role === "admin" ? ad.map((d) => ({ channel: "admin_designer" as const, peerId: d })) : []),
    ...(v.role === "designer" && ad.includes(v.userId) ? [{ channel: "admin_designer" as const, peerId: v.userId }] : []),
  ];
  // One request designer (orders, older mockups): one chat per designer it ever had (owner 2026-11-07: each Filing Designer's
  // chat apart), a single plain chat while it had only one.
  const ds = r.articleWise ? [...new Set((r.designers ?? []).filter((x): x is string => !!x))]
    : [...new Set([...(r.designers ?? []), r.designerId].filter((x): x is string => !!x))];
  if (!r.articleWise && ds.length <= 1) return [...base.map((channel) => ({ channel, peerId: null })), ...direct()];
  if (!r.articleWise && !base.includes("incharge_designer")) return [...base.map((channel) => ({ channel, peerId: null })), ...direct()];
  const out: ChatRef[] = base.filter((c) => c !== "incharge_designer").map((channel) => ({ channel, peerId: null }));
  if (v.role === "admin" || v.role === "incharge") {
    // An Incharge designing an article themselves has no chat with themselves.
    for (const d of ds) if (!(v.role === "incharge" && d === v.userId)) out.push({ channel: "incharge_designer", peerId: d });
  }
  if (v.role === "designer" && ds.includes(v.userId) && !v.alsoIncharge) out.push({ channel: "incharge_designer", peerId: v.userId });
  return [...out, ...direct()];
}

/**
 * Designers who have an Admin ↔ designer chat on a request: Admin sent them something straight (e.g. an article's
 * changes) or wrote to them there, or they sent their pictures to Admin.
 */
export function adminDesignerIds(r: { history: { fromLabel: string; toLabel: string; peerId?: string | null }[]; messages: { channel: string; peerId?: string | null }[] }): string[] {
  const ids = [
    ...r.history.filter((h) => moveChannel(h.fromLabel, h.toLabel) === "admin_designer").map((h) => h.peerId),
    ...r.messages.filter((m) => m.channel === "admin_designer").map((m) => m.peerId),
  ];
  return [...new Set(ids.filter((x): x is string => !!x))];
}

/** Designers an Incharge <-> designer chat was ever with on a request (moves and messages saved with them). */
export function pastDesignerIds(r: { history: { fromLabel: string; toLabel: string; peerId?: string | null }[]; messages: { channel: string; peerId?: string | null }[] }): string[] {
  const ids = [
    ...r.history.filter((h) => moveChannel(h.fromLabel, h.toLabel) === "incharge_designer").map((h) => h.peerId),
    ...r.messages.filter((m) => m.channel === "incharge_designer").map((m) => m.peerId),
  ];
  return [...new Set(ids.filter((x): x is string => !!x))];
}

/** Whether a message or move belongs to a chat (designer chats: that designer's; older rows are the request designer's). */
export const inChat = (c: ChatRef, row: { peerId?: string | null }, requestDesigner: string | null) =>
  !c.peerId || (row.peerId ?? requestDesigner) === c.peerId;

/** Whether the viewer may write in a chat they see (Admin only reads the Incharge ↔ designer chat). */
export const canWrite = (role: Role, c: Channel) => !(role === "admin" && (c === "incharge_designer" || c === "checker_incharge" || c === "checker_designer"));

/** Short tab label: who is on the other side. */
export function channelTab(c: Channel, viewer: Role, names: { customer: string; designer: string | null; mine?: boolean }): string {
  if (c === "customer") return names.customer;
  if (c === "admin_incharge") return viewer === "admin" ? "Incharge" : "Admin";
  if (c === "admin_designer") return viewer === "admin" ? names.designer ?? "Designer" : "Admin";
  if (c === "checker_incharge") return viewer === "admin" ? "Checker ↔ Incharge" : viewer === "incharge" ? "Checker" : "Incharge";
  if (c === "checker_designer") return viewer === "admin" ? `Checker ↔ ${names.designer ?? "Designer"}` : viewer === "checker" || !names.mine ? names.designer ?? "Designer" : "Checker";
  if (viewer === "designer") return "Incharge";
  return viewer === "admin" ? `Incharge ↔ ${names.designer ?? "Designer"}` : names.designer ?? "Designer";
}

/**
 * Workflow buttons that live in a chat tab: the move goes to the person of that tab (owner 2026-10-26). Anything
 * else (designer upload + submit, order routes and production, stage complete) stays in the action box.
 */
export function chatActions<A extends string>(role: Role, c: Channel, actions: readonly A[]): A[] {
  const tab: Partial<Record<string, Channel>> = role === "admin"
    ? { forward: "admin_incharge", back: "admin_incharge", send: "customer", admin_approve: "customer", tp_send: "customer" }
    : role === "incharge" ? { assign: "incharge_designer", approve: "admin_incharge", back: "incharge_designer", tp_photos: "admin_incharge" }
    : {};
  return actions.filter((a) => tab[a] === c);
}

/** Box title for the viewer: who is on the other side. */
export function channelTitle(c: Channel, viewer: Role, names: { customer: string; incharge: string; designer: string | null; mine?: boolean }): string {
  if (c === "customer") return `Chat with ${names.customer}`;
  if (c === "checker_incharge") return viewer === "admin" ? "Checker ↔ Incharge" : viewer === "incharge" ? "Chat with the Checker" : `Chat with ${names.incharge}`;
  if (c === "checker_designer") return viewer === "admin" ? `Checker ↔ ${names.designer ?? "the designer"}`
    : viewer === "checker" || !names.mine ? `Chat with ${names.designer ?? "the designer"}` : "Chat with the Checker";
  if (c === "admin_incharge") return viewer === "admin" ? `Chat with ${names.incharge}` : "Chat with Admin";
  if (c === "admin_designer") return viewer === "admin" ? `Chat with ${names.designer ?? "the designer"}` : "Chat with Admin";
  return viewer === "designer" ? `Chat with ${names.incharge}` : `Chat with ${names.designer ?? "the designer"}`;
}

const isIncharge = (label: string) => / Incharge$/.test(label);
const isChecker = (label: string) => /^Filing Checker( · |$)/.test(label);
const isDesigner = (label: string) => / Designer( · |$)/.test(label);

/**
 * Which staff chat a move belongs to, so its note shows inside that chat (e.g. Admin "Forwarded" with instructions
 * → Admin ↔ Incharge). Moves that involve the customer or production belong to no staff chat.
 */
export function moveChannel(fromLabel: string, toLabel: string): Exclude<Channel, "customer"> | null {
  const pair = (a: (l: string) => boolean, b: (l: string) => boolean) => (a(fromLabel) && b(toLabel)) || (b(fromLabel) && a(toLabel));
  // The Checker (owner 2026-11-20): files from / back to the designer, checked on to the Incharge.
  if (pair(isChecker, isIncharge)) return "checker_incharge";
  if (pair(isChecker, isDesigner)) return "checker_designer";
  if (pair((l) => l === "Admin", isIncharge)) return "admin_incharge";
  if (pair(isIncharge, isDesigner)) return "incharge_designer";
  if (pair((l) => l === "Admin", isDesigner)) return "admin_designer";
  return null;
}

/** History action written when the Incharge messages Admin, so Admin's bell rings (a chat step, not a move). */
export const INCHARGE_MESSAGE = "Message from Incharge";

/**
 * Revision whose files a move shows inside the chat (WhatsApp style, owner 2026-10-26): the designer's "Submitted Rev N",
 * the Incharge's approval to Admin and Admin's "Sent to customer" carry the mockup / print file pictures of that revision.
 */
export function moveRev(h: { action: string; rev: number; kind?: string | null; data?: HistoryData | null }): number | null {
  const k = kindOf(h);
  if (k === "rev_submitted" && dataOf(h).rev) return dataOf(h).rev!;
  return k === "approved_by_incharge" || k === "sent_to_customer" ? h.rev || null : null;
}

// Moves that show in the customer chat: the mockup sent and the test print sent (owner 2026-11-06), see inCustomerChat.

/**
 * Customer chat rows (owner 2026-10-28): the mockup sent, and on article-wise mockups the customer's answer on each
 * article (approved, or the changes asked), also when Admin recorded it from a call.
 */
export const inCustomerChat = (h: { action: string; itemId?: string | null; kind?: string | null }) => {
  const k = kindOf(h);
  return k === "sent_to_customer" || k === "tp_sent_to_customer"
    || (!!h.itemId && (k === "customer_approved" || k === "customer_changes"))
    // Change requests on approved articles and Admin's answer (owner 2026-11-05).
    || (!!h.itemId && (k === "change_requested" || k === "change_accepted" || k === "change_declined" || k === "reopened"));
};

/**
 * While a revision waits for the Incharge's review, whatever the Incharge sends to the designer (message or forward)
 * means "change this": the job goes back to the designer (owner 2026-10-26).
 */
export const sendsBackToDesigner = (viewer: Role, c: Channel, r: { at: string; pendingRev: number | null; articleWise?: boolean; testPrint?: string }) =>
  // A test print file is reviewed from the top "Send test print" pop-up (owner 2026-11-06): the chat only sends messages.
  viewer === "incharge" && c === "incharge_designer" && r.at === "incharge" && !!r.pendingRev && !r.articleWise && r.testPrint !== "needed";

/**
 * Admin reviewing a mockup revision who forwards that revision's pictures to the customer is sending the mockup
 * (owner 2026-10-26): it becomes "Send mockup to customer". Other files to the customer stay a plain message.
 */
export function forwardSendsMockup(viewer: Role, c: Channel, r: { type: string; at: string; pendingRev: number | null },
  files: { scope: string; rev: number | null }[]): boolean {
  // Article-wise mockups (013): an article not changed in this revision shows its pictures of an earlier one, so the
  // forward may mix them, as long as the revision under review is in it.
  return viewer === "admin" && c === "customer" && r.type === "mockup" && r.at === "admin" && !!r.pendingRev
    && files.length > 0 && files.every((f) => f.scope === "mockup_rev" && f.rev !== null && f.rev <= r.pendingRev!)
    && files.some((f) => f.rev === r.pendingRev);
}

/**
 * Admin reviewing a revision who writes (or forwards) to the Incharge is sending it back with that reason
 * (owner 2026-10-26: no separate "Back to Incharge" / "Send mockup to customer" buttons; Admin works by message and
 * forward).
 */
export const sendsBackToIncharge = (viewer: Role, c: Channel, r: { at: string; pendingRev: number | null; articleWise?: boolean }) =>
  viewer === "admin" && c === "admin_incharge" && r.at === "admin" && !!r.pendingRev && !r.articleWise;

/**
 * Moves that happen through messages and forwards, never as buttons (Admin's review, test print photos). Admin's
 * hand-over is the "-> Assign" button at the top of the panel (owner 2026-11-06), so the chat only has Send.
 */
export const buttonMoves = <A extends string>(viewer: Role, actions: readonly A[]): A[] =>
  viewer === "admin" ? actions.filter((a) => a !== "send" && a !== "back" && a !== "tp_send" && a !== "forward")
    // The Incharge assigns a designer from the "-> Assign" button at the top too (owner 2026-11-06).
    : actions.filter((a) => a !== "tp_photos" && !(viewer === "incharge" && a === "assign"));

/**
 * Test print photos (spec 012): when an order's printed sample is ready, the Incharge sending pictures to Admin hands
 * the order to Admin, and Admin sending pictures to the customer hands it to the customer for approval.
 */
export function testPrintHandOff(viewer: Role, c: Channel, r: { type: string; at: string; testPrint: string }, pictures: number):
  "tp_photos" | "tp_send" | null {
  if (r.type !== "order" || r.testPrint !== "ready" || pictures === 0) return null;
  if (viewer === "incharge" && c === "admin_incharge" && r.at === "incharge") return "tp_photos";
  if (viewer === "admin" && c === "customer" && r.at === "admin") return "tp_send";
  return null;
}
