"use server";

import { activeMachineNames, printListsFor, transferLists } from "@/lib/admin/queries";
import type { TransferLists } from "@/lib/domain/transfer";
import type { PrintLists } from "@/lib/domain/printing";
import { checkPrintRun, checkTransferRun, type PrintRunData, type TransferRunData } from "@/lib/requests/runs";
import type { RunRef } from "@/lib/domain/last-run";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { canRaise } from "@/lib/domain/confirmation";
import { confirmationsOf, type CfView } from "@/lib/requests/confirmations";
import { requireStaff } from "@/lib/auth/guards";
import { db, schema, withTx } from "@/lib/db/client";
import { allowedActions, type Actor, type MockupAction } from "@/lib/domain/mockup-flow";
import { allowedOrderActions, inTestPrint, isMachine, testPrintReturn, type OrderAction, type Route } from "@/lib/domain/order-flow";
import { completeLabel, isStage, sendsOnItself } from "@/lib/domain/production";
import type { Role, Stage } from "@/lib/domain/roles";
import { adminDesignerIds, pastDesignerIds, canWrite, moveChannel, chatActions, chatKey, chatsFor, channelTab, channelTitle, inChat, INCHARGE_MESSAGE, sendsBackToDesigner, sendsBackToIncharge, testPrintHandOff, type Channel, type ChannelViewer, type ChatRef } from "@/lib/domain/channels";
import { ADMIN_MESSAGE, CHECKER_LABEL, CHECKER_MESSAGE, DESIGNER_MESSAGE, designerPrefix, inchargeLabel } from "@/lib/domain/notifications";
import { MAX_FILE_BYTES, MSG } from "@/lib/domain/request";
import { getRequest, listRequestPage, type RequestDetail, type RequestPage } from "@/lib/requests/queries";
import { listFilter } from "@/lib/requests/lists";
import { DraftFile, ListPageInput, ShareFile } from "@/lib/requests/schemas";
import { forwardLock, forwardMoves } from "@/lib/domain/articles";
import {
  adminReply, applyArticleAssign, changeDeadline, decideTestPrintChange, applyMockupAction, cancelHeldPart as cancelPart, dispatchPackedParts, applyStageDecision, decideArticleChange, reopenArticle, markAdminWaitingHandled, markDesignerHandled, markMessageHandled, staffMessage, applyOrderAction, completeStage, filingDesigners, filingTeam, allDesigners, mockupDesigners, previousOrder, printFolder, reuseSource, revisionFolder,
  type FlowResult,
  DRAFT_FOLDER,
} from "@/lib/requests/workflow";
import { itemParts, openShortfallsOf, orderShortfalls, shortfallRowsOf } from "@/lib/requests/shortfalls";
import { itemDocs, type ItemDocs } from "@/lib/requests/products";
import { storageFor } from "@/lib/storage";
import type { ProviderName } from "@/lib/storage/provider";
import { commonFolder, shareUnc } from "@/lib/storage/share-paths";
import { cloudStorage } from "@/lib/storage";
import { sweepPendingUploads } from "@/lib/storage/pending";
import { requestKeyPrefix, safeSegment } from "@/lib/storage/keys";
import { resolvedChangePage, searchWaiting, waitingArticles, type ChangeDone, type WaitingArticle, type WaitingRequest } from "@/lib/requests/customer-approvals";
import { after } from "next/server";
import type { UploadTarget } from "@/lib/storage/provider";
import { withKinds } from "@/lib/domain/history-kind";
import { CHAT_KINDS, kindOf } from "@/lib/domain/history-kind";
import { safe } from "@/lib/safe-action";

type Staff = Awaited<ReturnType<typeof requireStaff>>;

/** The signed-in staff member as a workflow actor (null for roles without mockup actions). */
function actorOf({ user, activeRole }: Staff): Actor | null {
  if (activeRole === "admin") return { role: "admin" };
  if (activeRole === "incharge" && user.department) return { role: "incharge", department: user.department, userId: user.id };
  if (activeRole === "designer" && user.department) return { role: "designer", department: user.department, userId: user.id };
  if (activeRole === "checker") return { role: "checker", userId: user.id };
  if (activeRole === "camera") return { role: "camera", userId: user.id };
  return null;
}

/** May this staff member open this request? Admin: all. Mockup team: mockups (designers: their own). */
function canView(s: Staff, r: { type: string; designerId: string | null; checkerId?: string | null; testPrint?: string; items?: { designerId: string | null; stage?: string | null; reviewDept?: string | null }[] }) {
  if (s.activeRole === "admin") return true;
  // Camera (owner 2026-11-11): orders with a test print (to photograph, or sent before).
  if (s.activeRole === "camera") return r.type === "order" && !!r.testPrint && r.testPrint !== "none";
  // Chosen to check this order's files (owner 2026-11-07: the Checker is off).
  if (r.type === "order" && r.checkerId === s.user.id) return true;
  // The Filing Incharge: mockups with an article sent to them for review (owner 2026-11-03).
  if (s.activeRole === "incharge" && s.user.department === "filing" && r.type === "mockup"
    && !!r.items?.some((i) => i.stage === "incharge" && i.reviewDept === "filing")) return true;
  // Designers: their own jobs, from any department (owner 2026-11-03: filing designers get mockup articles too).
  if (s.activeRole === "designer" && (r.designerId === s.user.id || !!r.items?.some((i) => i.designerId === s.user.id))) return true;
  const dep = r.type === "mockup" ? "mockup" : "filing";
  if (s.user.department !== dep) return false;
  if (s.activeRole === "incharge") return true;
  // The Filing Checker: every order (owner 2026-11-07), to check the designers' files.
  if (s.activeRole === "checker") return r.type === "order";
  // Article-wise mockups: also the designer of any of its articles (owner 2026-10-28).
  if (s.activeRole === "designer") return r.designerId === s.user.id || !!r.items?.some((i) => i.designerId === s.user.id);
  return false;
}

/** Production users may open orders that reached production (read-only except Complete at their own stage). */
function canViewProduction(s: Staff, r: { type: string; started: boolean; at: string }) {
  return isStage(s.activeRole as never) && r.type === "order" && r.started
    && (isStage(r.at as never) || r.at === "done");
}

/** Excel download rights (spec 006 US4). */
function canDownloadOrder(s: Staff, r: { designerId: string | null }) {
  if (s.activeRole === "admin") return true;
  if (s.user.department !== "filing") return false;
  return s.activeRole === "incharge" || (s.activeRole === "designer" && r.designerId === s.user.id);
}

export type StaffDetail = {
  r: RequestDetail;
  actions: (MockupAction | OrderAction | "complete")[];
  /** Production: label of the Complete button for this stage. */
  completeLabel: string | null;
  /** `dept`: the designer's own department (mockup articles can also go to filing designers). */
  designers: { id: string; name: string; dept?: string | null; incharge?: boolean }[];
  /** The viewer's department (the Filing Incharge reviews only mockup articles sent to them). */
  dept?: string | null;
  /** Article-wise designer: the Incharges' names for "Send to" (owner 2026-11-03). */
  incharges?: { mockup: string | null; filing: string | null };
  /** An order's designer: the filing team for "Send to" (owner 2026-11-07), without themselves. */
  checkTeam?: { id: string; name: string; role: "checker" | "designer" | "incharge" }[];
  /** Orders: route per item, pre-filled from the category default (or the route already chosen). */
  routes: Record<string, Route>;
  /** Admin, Filing Incharge and the order's Filing Designer may download the order sheet as Excel. */
  canDownload: boolean;
  /**
   * An add-on (owner 2026-11-23): where the earlier order's print files were saved (the server or a USB), for the
   * Filing Incharge and designers; no reuse, a designer makes the files.
   */
  lastFiles: { code: string; path: string } | null;
  /** Production: the order's open shortfalls and where they are. */
  shortfalls: { code: string; at: string; qty: number }[];
  /** Orders: every shortfall of the order except cancelled ones (detail field + table). */
  orderShortfalls: Awaited<ReturnType<typeof orderShortfalls>>;
  /** Pieces in open shortfalls by article (row numbers), struck in the order's sheet preview (owner 2026-11-06). */
  sfRows: Record<string, { rowNo: number; code: string }[]>;
  /** Each article's parts, while a shortfall is open: "whole piece" or "Back only" in "You should receive" (2026-11-13). */
  partsByItem: Record<string, string[]>;
  /** Mockups: the size chart and mockup pattern each product was sent with. */
  itemDocs: ItemDocs;
  /** Only Admin writes to the customer. */
  canMessageCustomer: boolean;
  /**
   * The viewer's chats on this request, one tab each, with the moves that go to that person (e.g. Incharge →
   * designer tab: Assign). `writable` is false where they only read (Admin on the Incharge ↔ designer chat).
   */
  channels: { key: string; channel: Channel; peerId: string | null; title: string; tab: string; writable: boolean; actions: (MockupAction | OrderAction)[] }[];
  /** Moves that stay in the action box (designer upload + submit, order routes and production, stage complete). */
  boxActions: StaffDetail["actions"];
  meId: string;
  /** Active print machines (Administration → Machines), for the designer's Submit and the Checker's change. */
  machines: string[];
  /** Printing's "Send to Transfer" form lists (owner 2026-11-12), only for Printing on its own order. */
  printLists?: PrintLists | null;
  /** What Printing filled in, newest first (owner 2026-11-12). */
  printRuns?: (typeof schema.printRun.$inferSelect)[];
  /** Transfer's "Send to Cutting" form lists (owner 2026-11-12), only for Transfer on its own order. */
  transferLists?: TransferLists | null;
  /** What Transfer filled in, newest first. */
  transferRuns?: (typeof schema.transferRun.$inferSelect)[];
  /** What Printing / Transfer chose last time (the test print, or the earlier order of an add-on), for warnings. */
  runRef?: RunRef | null;
  /** An add-on: the earlier order it repeats (shown like a mockup's number). */
  addonOf?: string | null;
  /**
   * The print machine used last time (owner 2026-11-17): the test print's for the full order after it, the earlier
   * order's for an add-on. Chosen by itself for the designer; a different one is warned under the machine.
   */
  machineRef?: { label: string; machine: string } | null;
  /** The role the viewer acts as on this page. */
  role: Role;
  /** Orders (spec 016): the part's confirmations with what this viewer may press (staff only). */
  confirmations?: CfView[];
  /** A whole-order confirmation is open: the designer's Upload & submit waits for it. */
  cfLocked?: boolean;
  /** The ❓ Confirmation button: shown when this viewer may ask one now. */
  cfCanRaise?: boolean;
  /** Its "Send to": Admin only (the designer is the Filing Incharge), and the Incharge's name for the option. */
  cfAdminOnly?: boolean;
  cfIncharge?: string | null;
};

type Req = {
  type: "mockup" | "order"; at: RequestDetail["at"]; pendingRev: number | null; designerId: string | null; rev: number;
  kind: "new" | "addon" | null; testPrint: RequestDetail["testPrint"];
  /** Orders with the checker: who checks (owner 2026-11-07). */
  checkerId?: string | null;
};

/**
 * Actions for this actor on a mockup or an order. While the customer's own message is unanswered, Admin answers it
 * with "Reply to customer"; "Ask customer" is offered only when the customer has asked nothing (owner 2026-10-24).
 */
function actionsFor(actor: Actor, r: Req & { openMessage?: boolean; articleWise?: boolean; items?: { stage: string | null; designerId: string | null }[] },
  canReuse: boolean): (MockupAction | OrderAction)[] {
  // Article-wise mockups (013): a designer submits while one of their own articles is with them; the Incharge gives
  // articles to designers one by one (on the articles, not a request-level Assign).
  if (r.type === "mockup" && r.articleWise && actor.role === "designer") {
    return r.items?.some((i) => i.stage === "designer" && i.designerId === actor.userId) ? ["submit"] : [];
  }
  const all = r.type === "mockup"
    ? allowedActions(actor, { at: r.at, pendingRev: r.pendingRev, designerId: r.designerId })
    : allowedOrderActions(actor, { at: r.at, pendingRev: r.pendingRev, designerId: r.designerId, rev: r.rev, kind: r.kind, canReuse, testPrint: r.testPrint, checkerId: r.checkerId });
  // Article-wise mockups (013): after the hand-over every article is answered on its own, never the whole mockup.
  const perArticle = r.type === "mockup" && r.articleWise ? ["admin_approve", "approve", "back", "send", "assign"] : [];
  return all.filter((a) => !(r.openMessage && a === "ask") && !perArticle.includes(a));
}

const viewerOf = (s: Staff): ChannelViewer => ({ role: s.activeRole, userId: s.user.id, alsoIncharge: s.user.roles.includes("incharge") });

/**
 * What a staff member receives of the chats (owner 2026-10-26): only messages and message files of their own chats.
 * Only Admin gets the customer chat; others also lose the chat-only history rows. Moves stay (their notes show in
 * the matching staff chat).
 */
function visibleTo(r: RequestDetail, chats: ChatRef[], admin: boolean, viewerId: string): RequestDetail {
  const messages = r.messages.filter((m) => chats.some((c) => c.channel === m.channel && inChat(c, m, r.designerId)));
  const ids = new Set(messages.map((m) => m.id));
  return {
    ...r,
    messages,
    // A designer's drafts (pictures not submitted yet) are theirs only.
    files: r.files.filter((f) => (f.scope !== "reply" || (f.messageId !== null && ids.has(f.messageId))) && (f.scope !== "mockup_draft" || f.uploadedBy === viewerId)
      // An order's print files not submitted yet (owner 2026-11-20): only the designer who has the order.
      && (f.scope !== "print_draft" || (r.designerId === viewerId && r.at === "designer"))),
    history: admin ? r.history : r.history.filter((h) => !CHAT_KINDS.includes(kindOf(h))),
  };
}

/** The viewer's chats on a request (designer chats split per designer on article-wise mockups). */
const chatsOf = (s: Staff, r: RequestDetail) => chatsFor(viewerOf(s), {
  ...r, designers: r.articleWise ? r.items.map((i) => i.designerId) : pastDesignerIds(r), adminDesigners: adminDesignerIds(r),
}).filter((c) => !c.channel.startsWith("checker_") || checkerChatOpen(s, r, c.channel));

/**
 * The Checker's chats show once something happened in them (owner 2026-11-20: no empty tab): a move between the two
 * (the designer's Submit, a send-back, Checked) or a message. The Checker can also start one while checking the order.
 */
function checkerChatOpen(s: Staff, r: RequestDetail, ch: Channel): boolean {
  if (r.history.some((h) => moveChannel(h.fromLabel, h.toLabel) === ch) || r.messages.some((m) => m.channel === ch)) return true;
  return r.at === "checker" && (s.activeRole === "checker" || (r.checkerId === s.user.id && r.designerId !== s.user.id));
}

const chatTabs = (s: Staff, r: RequestDetail, actions: (MockupAction | OrderAction)[]) => chatsOf(s, r).map((c) => {
  const designer = c.peerId ? r.team.find((t) => t.id === c.peerId)?.name ?? "Designer" : r.designer;
  // The order's own designer talks to the Checker; anyone else in that chat is on the Checker's side.
  const mine = r.designerId === s.user.id;
  return {
    key: chatKey(c), channel: c.channel, peerId: c.peerId,
    title: channelTitle(c.channel, s.activeRole, {
      customer: r.customerName, incharge: r.type === "mockup" ? "Mockup Incharge" : "Filing Incharge", designer, mine,
    }),
    tab: channelTab(c.channel, s.activeRole, { customer: r.customerName, designer, mine }),
    writable: canWrite(s.activeRole, c.channel),
    // A designer the request had before keeps their chat, but the moves go to the current designer's.
    actions: !c.peerId || r.articleWise || c.channel !== "incharge_designer" || c.peerId === r.designerId ? chatActions(s.activeRole, c.channel, actions) : [],
  };
});

/** Spec 016: the part's confirmations for this viewer, the Submit lock, and whether they may ask one now. */
async function cfFields(s: Staff, r: RequestDetail) {
  const viewer = { role: s.activeRole, department: s.user.department, userId: s.user.id };
  const confirmations = await confirmationsOf(r.id, viewer);
  const cfLocked = confirmations.some((c) => c.scope === "whole" && c.status === "open");
  return {
    confirmations, cfLocked, cfCanRaise: canRaise(r, viewer, cfLocked) === null,
    // The Filing Incharge who designs it sends to Admin only (no chat with themselves).
    cfAdminOnly: s.user.department === "filing" && s.user.roles.includes("incharge"),
    cfIncharge: (await filingTeam()).find((x) => x.roles.includes("incharge") && x.id !== s.user.id)?.name ?? null,
  };
}

/** First active Incharge of each department, for the designer's "Send to" (owner 2026-11-03). */
async function inchargeNames() {
  const rows = await db().select({ name: schema.user.name, dept: schema.user.department }).from(schema.user)
    .where(and(eq(schema.user.kind, "staff"), eq(schema.user.status, "active"), sql`'incharge'::role = any(${schema.user.roles})`))
    .orderBy(schema.user.name);
  return { mockup: rows.find((x) => x.dept === "mockup")?.name ?? null, filing: rows.find((x) => x.dept === "filing")?.name ?? null };
}

/** Request + the actions this person may take, for the staff detail panel. */
export async function staffRequestDetail(code: string): Promise<StaffDetail | null> {
  const s = await requireStaff();
  const full = await getRequest(code);
  if (!full || !(canView(s, full) || canViewProduction(s, full))) return null;
  const r = visibleTo(full, chatsOf(s, full), s.activeRole === "admin", s.user.id);
  const sfs = r.type === "order" ? await orderShortfalls(r.id) : [];
  const sfRows = r.type === "order" ? await shortfallRowsOf(r.id) : {};
  const partsByItem = sfs.length ? await itemParts(r.id) : {};
  const docs = r.type === "mockup" ? await itemDocs(r.items) : {};
  if (isStage(s.activeRole as never)) {
    const mine = r.at === s.activeRole;
    return {
      // Packing sends nothing on (owner 2026-11-17): Shipment takes packed orders into a shipment.
      r, actions: mine && sendsOnItself(r.at) ? ["complete"] : [],
      // A test print never goes to Stitching: Cutting sends the sample back to Designing (owner 2026-11-06).
      completeLabel: !mine ? null : testPrintReturn(r.at, r.testPrint) ? "Complete · send to Designing" : completeLabel(s.activeRole as Stage),
      designers: [], routes: {}, lastFiles: null, canDownload: false, shortfalls: mine ? await openShortfallsOf(r.id) : [], orderShortfalls: sfs, sfRows, partsByItem, itemDocs: docs, canMessageCustomer: false,
      channels: [], boxActions: [], meId: s.user.id, role: s.activeRole, machines: await activeMachineNames(),
      printLists: mine && r.at === "printing" ? await printListsFor(r.machine) : null,
      printRuns: r.type === "order" ? await printRunsOf(r.id) : [],
      transferLists: mine && r.at === "transfer" ? await transferLists() : null,
      transferRuns: r.type === "order" ? await transferRunsOf(r.id) : [],
      runRef: mine && (r.at === "printing" || r.at === "transfer") && r.type === "order" ? await runRefOf(r) : null,
      addonOf: r.type === "order" ? (await previousOrder(r))?.code ?? null : null,
    };
  }
  const actor = actorOf(s);
  const reuse = r.type === "order" ? await reuseSource(r) : null;
  const actions = actor ? actionsFor(actor, r, !!reuse) : [];
  // Article-wise mockups: the Incharge gives articles to designers on the articles themselves.
  const assigns = actions.includes("assign") || (r.type === "mockup" && r.articleWise
    && ((actor?.role === "incharge" && actor.department === "mockup") || actor?.role === "admin"))
    // Admin gives a new order to the Filing Incharge or a Filing Designer (owner 2026-11-06).
    || (r.type === "order" && actions.includes("forward"))
    // The Checker's / Incharge's ↩ to a designer: the one who made it, or another (owner 2026-11-12).
    || (r.type === "order" && actions.includes("back") && (actor?.role === "checker" || actor?.role === "incharge"));
  // Article-wise mockups: mockup designers first, then filing designers (owner 2026-11-03).
  const all = assigns ? await (r.type === "mockup" ? (r.articleWise ? allDesigners() : mockupDesigners()) : filingDesigners()) : [];
  // Admin's list has "Mockup Incharge" on its own, so the Mockup Incharge (who also designs) is not listed again.
  const team = all.filter((x) => !(s.activeRole === "admin" && "roles" in x && (x.roles as string[]).includes("incharge") && x.dept === (r.type === "order" ? "filing" : "mockup")))
    .map((x) => ({ id: x.id, name: x.name, dept: x.dept, incharge: "roles" in x && (x.roles as string[]).includes("incharge") }));
  // An Incharge who also designs can take the job: listed first as "(me)".
  const designers = [...team.filter((x) => x.id === s.user.id).map((x) => ({ ...x, name: `${x.name} (me)` })), ...team.filter((x) => x.id !== s.user.id)];
  const routes: Record<string, Route> = {};
  // The Incharge chooses each line's route on the order (owner 2026-10-29: articles have no default route).
  if (r.type === "order") for (const it of r.items) routes[it.id] = it.route ?? "printing";
  // Only the office-folder files have a path; the folder's root is where that PC saved them (server or USB).
  const shared = reuse && s.user.department === "filing" && (s.activeRole === "incharge" || s.activeRole === "designer")
    ? reuse.files.filter((f) => f.provider === "share") : [];
  const lastFiles = reuse && shared.length
    ? { code: reuse.code, path: shareUnc(commonFolder(shared), shared.find((f) => f.shareRoot)?.shareRoot ?? undefined) } : null;
  // A test print file: Send / Back are in the top "Send test print" pop-up (owner 2026-11-06), not the chat or the box.
  // Also the sample with Camera (owner 2026-11-11): the Incharge's "↩ Not right" is next to the title, not in the chat.
  const top = r.type === "order" && (actions.includes("test_print" as OrderAction) || actions.includes("tp_photos" as OrderAction) || r.at === "camera"
    || actions.includes("tp_send" as OrderAction) || (r.at === "incharge" && r.testPrint === "ready") || actions.includes("tp_ok" as OrderAction))
    ? ["test_print", "tp_photos", "tp_ok", "back"] : [];
  const channels = chatTabs(s, r, actions.filter((a) => !top.includes(a)));
  const inChat = new Set<string>(channels.flatMap((c) => c.actions));
  return { r, actions, designers, routes, lastFiles, canDownload: r.type === "order" && canDownloadOrder(s, r), completeLabel: null, shortfalls: [], orderShortfalls: sfs, sfRows, partsByItem, itemDocs: docs,
    canMessageCustomer: s.activeRole === "admin", channels, boxActions: actions.filter((a) => !inChat.has(a) && !top.includes(a)), meId: s.user.id, role: s.activeRole, machines: await activeMachineNames(),
    printRuns: r.type === "order" ? await printRunsOf(r.id) : [],
    transferRuns: r.type === "order" ? await transferRunsOf(r.id) : [],
    addonOf: r.type === "order" ? (await previousOrder(r))?.code ?? null : null,
    machineRef: r.type === "order" ? await machineRefOf(r) : null,
    dept: s.user.department,
    ...(r.type === "order" ? await cfFields(s, r) : {}),
    // Names on "Mockup Incharge · Subhan" (owner 2026-11-03): the designer's Send to and Admin's lists.
    checkTeam: r.type === "order" && actions.includes("submit")
      ? (await filingTeam()).filter((x) => x.id !== s.user.id).map((x) => ({
        id: x.id, name: x.name, role: x.roles.includes("checker") ? "checker" as const : x.roles.includes("incharge") ? "incharge" as const : "designer" as const,
      }))
      : undefined,
    incharges: (r.type === "mockup" && r.articleWise && (actions.includes("submit") || s.activeRole === "admin"))
      || (r.type === "order" && actions.includes("forward")) ? await inchargeNames() : undefined };
}

const ActionInput = z.object({
  code: z.string().min(1).max(20),
  action: z.enum(["forward", "ask", "send", "admin_approve", "assign", "approve", "submit", "back", "produce", "reuse", "release", "checked",
    "test_print", "tp_photos", "tp_ok", "tp_send"]),
  /** Forward of an order: "Test print needed" (default yes; spec 012). */
  testPrint: z.boolean().optional(),
  /** Test print: Printing (default) or straight to Cutting. */
  stage: z.enum(["printing", "cutting"]).optional(),
  note: z.string().max(5000),
  designerId: z.string().max(64).nullish(),
  /** Article-wise mockups (013): each revision picture names its article. */
  // An order's print files may be a whole folder on the office server (owner 2026-11-07: 100+ CDR / AI files).
  files: z.array(z.union([DraftFile.extend({ itemId: z.string().uuid().nullish() }), ShareFile])).max(5000).optional(),
  /** Article-wise submit: last pictures the designer keeps in the new revision (owner 2026-10-28). */
  keep: z.array(z.string().uuid()).max(100).optional(),
  /** Article-wise submit straight to Admin instead of the Incharge (owner 2026-11-03). */
  toAdmin: z.boolean().optional(),
  /** Article-wise submit: the main picture of each article (a draft id or a kept picture id; owner 2026-11-03). */
  mains: z.array(z.string().uuid()).max(100).optional(),
  /** Article-wise submit to the Filing Incharge for review (owner 2026-11-03). */
  toFiling: z.boolean().optional(),
  routes: z.record(z.string().uuid(), z.enum(["printing", "cutting"])).optional(),
  /** The chat message this move answers (a send-back written as a reply). */
  replyTo: z.string().max(120).nullish(),
  /** An order's Submit: who checks it, "checker" (default), "incharge" or a filing team member's id (owner 2026-11-07). */
  checkTo: z.string().max(64).nullish(),
  /** Admin sending test print photos back (owner 2026-11-11). */
  backTo: z.enum(["camera", "designer", "incharge"]).nullish(),
  /** An order's Submit: the print machine (owner 2026-11-11). */
  machine: z.string().max(60).nullish(),
  /** An order's first Assign by Admin: the deadline date, YYYY-MM-DD (owner 2026-11-11). */
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the deadline date.").nullish(),
});

/** Runs a staff workflow action (forward, assign, submit, approve, send, back, ask). */
export const runStaffAction = safe(async function runStaffAction(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  const actor = actorOf(s);
  const p = ActionInput.safeParse(input);
  if (!actor || !p.success) return { ok: false, error: p.success ? "Not allowed." : p.error.issues[0].message };
  const r = await db().query.request.findFirst({ where: eq(schema.request.code, p.data.code) });
  if (!r) return { ok: false, error: "Request not found." };
  if (p.data.action === "ask" && r.openMessage) return { ok: false, error: "Reply to the customer's message first." };
  // Office server files are only an order's print files (the designer's Submit); everything else stays in the cloud.
  const shared = (p.data.files ?? []).filter((f) => f.provider === "share").length;
  if (shared && (r.type !== "order" || p.data.action !== "submit")) return { ok: false, error: "Not allowed." };
  if ((p.data.files?.length ?? 0) - shared > 100) return { ok: false, error: "Too many files: at most 100 pictures." };
  const res = r.type === "mockup"
    ? (["produce", "reuse", "release"].includes(p.data.action)
      ? { ok: false as const, error: "Not allowed." }
      : await applyMockupAction({ ...p.data, action: p.data.action as MockupAction, actor, actorId: s.user.id }))
    : (p.data.action === "send"
      ? { ok: false as const, error: "Not allowed." }
      : await applyOrderAction({ ...p.data, action: p.data.action as OrderAction, actor, actorId: s.user.id }));
  if (res.ok) refresh();
  return res;
});

/**
 * Signed direct-upload target for the assigned designer's next revision. Article-wise mockups (013): the picture is for
 * one article (`itemId`, stored under the revision's folder for that article).
 */
export const createRevisionUpload = safe(async function createRevisionUpload(input: unknown): Promise<{ ok: true; data: UploadTarget } | { ok: false; error: string }> {
  const s = await requireStaff();
  const p = z.object({
    code: z.string().min(1).max(20), fileName: z.string().min(1).max(200), mime: z.string().max(120),
    size: z.number().int().positive().max(MAX_FILE_BYTES, MSG.fileSize), itemId: z.string().uuid().nullish(),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const r = await db().query.request.findFirst({ where: eq(schema.request.code, p.data.code) });
  const actor = actorOf(s);
  const items = r?.articleWise ? await db().select({ stage: schema.requestItem.stage, designerId: schema.requestItem.designerId })
    .from(schema.requestItem).where(eq(schema.requestItem.requestId, r.id)) : [];
  if (!r || !actor || !actionsFor(actor, { ...r, items }, false).includes("submit")) {
    return { ok: false, error: "This request is not with you." };
  }
  let article = "";
  if (r.type === "mockup" && r.articleWise) {
    const it = p.data.itemId ? await db().query.requestItem.findFirst({
      where: and(eq(schema.requestItem.id, p.data.itemId), eq(schema.requestItem.requestId, r.id)),
    }) : null;
    if (!it) return { ok: false, error: "Choose the article for this picture." };
    article = `/${it.id}`;
  }
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) });
  // Article-wise: a draft first (kept over a refresh), numbered only when submitted.
  const folder = r.type === "mockup" ? (r.articleWise ? DRAFT_FOLDER : revisionFolder(r.rev + 1)) : printFolder(r.rev + 1);
  const key = `${requestKeyPrefix(c!.folderSlug, r.id)}${folder}${article}/${Date.now()}-${safeSegment(p.data.fileName)}`;
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size) };
});

/** A production user completes their stage for this order. */
/**
 * What Printing and Transfer chose last time (owner 2026-11-17): the full order after a test print → the test print's
 * runs; an add-on → the earlier order's (its production run, else any). None for a first order or the test print itself.
 */
async function runRefOf(r: RequestDetail): Promise<RunRef | null> {
  const from = r.testPrint === "approved" ? { id: r.id, label: "Test print", tp: true }
    : r.kind === "addon" ? await previousOrder(r).then((o) => (o ? { id: o.id, label: `Last time (${o.code})`, tp: false } : null))
    : null;
  if (!from) return null;
  const pick = <T extends { testPrint: boolean }>(rows: T[]) => (from.tp ? rows.find((x) => x.testPrint) : rows.find((x) => !x.testPrint) ?? rows[0]) ?? null;
  const [pr, tr] = await Promise.all([printRunsOf(from.id), transferRunsOf(from.id)]);
  const p = pick(pr), t = pick(tr);
  if (!p && !t) return null;
  return {
    label: from.label,
    print: p && { machineNos: p.machineNos, ink: p.ink, paperBrand: p.paperBrand, paperSize: p.paperSize, paperGsm: p.paperGsm },
    transfer: t && { shrinked: t.shrinked, temperature: t.temperature, speed: t.speed, machine: t.machine },
  };
}

/** The print machine used last time (owner 2026-11-17): the test print's run, or the add-on's earlier order. */
async function machineRefOf(r: RequestDetail): Promise<{ label: string; machine: string } | null> {
  if (r.testPrint === "approved") {
    const tp = (await printRunsOf(r.id)).find((x) => x.testPrint);
    return tp ? { label: "Test print", machine: tp.machine } : null;
  }
  const prev = r.kind === "addon" ? await previousOrder(r) : null;
  return prev?.machine ? { label: `Last time (${prev.code})`, machine: prev.machine } : null;
}

// The order's own runs; a shortfall's redo runs (shortfallId) are its own (owner 2026-11-18).
const transferRunsOf = (requestId: string) => db().select().from(schema.transferRun)
  .where(and(eq(schema.transferRun.requestId, requestId), isNull(schema.transferRun.shortfallId))).orderBy(desc(schema.transferRun.at));

const printRunsOf = (requestId: string) => db().select().from(schema.printRun)
  .where(and(eq(schema.printRun.requestId, requestId), isNull(schema.printRun.shortfallId))).orderBy(desc(schema.printRun.at));

export const completeOrderStage = safe(async function completeOrderStage(code: string, note: string, print?: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  let run: PrintRunData | undefined;
  // Printing fills in its form before Transfer (owner 2026-11-12); the server checks it against Admin's lists.
  if (s.activeRole === "printing") {
    // The machine is the one the designer / Incharge chose on the order (owner 2026-11-12), never Printing's pick.
    const order = await db().query.request.findFirst({ where: eq(schema.request.code, String(code).slice(0, 20)) });
    const c = await checkPrintRun(print, order?.machine ?? "");
    if ("error" in c) return { ok: false, error: c.error };
    run = c.run;
  }
  // Transfer fills in its form before Cutting (owner 2026-11-12).
  let tr: TransferRunData | undefined;
  if (s.activeRole === "transfer") {
    const o = await db().query.request.findFirst({ where: eq(schema.request.code, String(code).slice(0, 20)), columns: { testPrint: true } });
    const c = await checkTransferRun(print, inTestPrint(o?.testPrint ?? "none"));
    if ("error" in c) return { ok: false, error: c.error };
    tr = c.run;
  }
  // Finishing checks every Finishing instruction of the artwork (Y) before Packing (owner 2026-11-16).
  let checked = "";
  if (s.activeRole === "finishing") {
    const order = await db().query.request.findFirst({ where: eq(schema.request.code, String(code).slice(0, 20)) });
    const art = order ? await db().query.orderArtwork.findFirst({ where: eq(schema.orderArtwork.requestId, order.id) }) : null;
    const want = (art?.instructions ?? []).filter((x) => x.dept === "finishing").map((x) => x.text);
    if (want.length) {
      const p = z.object({ checks: z.array(z.string().max(300)).max(40) }).safeParse(print);
      const yes = new Set(p.success ? p.data.checks : []);
      const missing = want.filter((t) => !yes.has(t));
      if (missing.length) return { ok: false, error: `Check every finishing instruction first: ${missing.join(", ")}.` };
      checked = `Finishing checks: ${want.map((t) => `Y · ${t}`).join(", ")}`;
    }
  }
  const res = await completeStage({ code: String(code).slice(0, 20), role: s.activeRole, actorId: s.user.id, note: [checked, String(note).slice(0, 5000)].filter(Boolean).join("\n"), print: run, transfer: tr });
  if (res.ok) refresh();
  return res;
});

type Viewer = Awaited<ReturnType<typeof requireStaff>>;
const isAdmin = (s: Viewer) => s.activeRole === "admin";

/** The request if this staff member may open it (same rule as the detail panel). */
async function viewable(s: Viewer, code: string) {
  const r = await getRequest(String(code).slice(0, 20));
  return r && (canView(s, r) || canViewProduction(s, r)) ? r : null;
}

/** Signed upload target for a file sent in one of the viewer's chats. */
export const createStaffMessageUpload = safe(async function createStaffMessageUpload(input: unknown): Promise<{ ok: true; data: UploadTarget } | { ok: false; error: string }> {
  const s = await requireStaff();
  const p = z.object({
    code: z.string().min(1).max(20), fileName: z.string().min(1).max(200), mime: z.string().max(120),
    size: z.number().int().positive().max(MAX_FILE_BYTES, MSG.fileSize),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const r = await viewable(s, p.data.code);
  if (!r) return { ok: false, error: "Request not found." };
  // Camera has no chat; its test print photos upload here too (owner 2026-11-11).
  const camera = s.activeRole === "camera" && r.type === "order" && r.at === "camera";
  if (!camera && !chatsOf(s, r).length) return { ok: false, error: "You have no chat on this request." };
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) });
  const key = `${requestKeyPrefix(c!.folderSlug, r.id)}replies/${Date.now()}-${safeSegment(p.data.fileName)}`;
  // Pending until a message has it (owner 2026-11-19); the sweep clears the ones never sent.
  after(() => sweepPendingUploads().catch(() => undefined));
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size, { pending: true }) };
});

const CustomerMessage = z.object({
  code: z.string().min(1).max(20), text: z.string().max(5000), files: z.array(DraftFile).max(10).default([]),
  /** "Send & wait for customer": the request goes to the customer until they answer (the Ask customer move). */
  wait: z.boolean(),
  replyTo: z.string().max(120).nullish(),
});

/** Admin writes to the customer from the conversation: Send (no move) or Send & wait (the request waits for the customer). */
export const sendCustomerMessage = safe(async function sendCustomerMessage(input: z.input<typeof CustomerMessage>): Promise<FlowResult> {
  const s = await requireStaff();
  const p = CustomerMessage.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  if (!isAdmin(s)) return { ok: false, error: "Only Admin writes to customers." };
  const r = await viewable(s, p.data.code);
  if (!r) return { ok: false, error: "Request not found." };
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) });
  const prefix = `${requestKeyPrefix(c!.folderSlug, r.id)}replies/`;
  if (p.data.files.some((f) => !f.key.startsWith(prefix))) return { ok: false, error: "A file does not belong to this request. Upload it again." };
  const res = p.data.wait
    ? await runStaffAction({ code: r.code, action: "ask", note: p.data.text, files: p.data.files })
    : await adminReply(r.id, s.user.id, p.data.text, r.rev, p.data.files, p.data.replyTo ?? null);
  if (!res.ok) return res;
  // Test print photos to the customer ask for their approval (spec 012).
  const handOff = testPrintHandOff(s.activeRole, "customer", r, p.data.files.length);
  if (handOff) return runStaffAction({ code: r.code, action: handOff, note: "" });
  refresh();
  return res;
});

/** The chat history row that rings the other side's bell for a staff message in this chat. */
function notifyFor(s: Staff, r: RequestDetail, channel: Exclude<Channel, "customer">, peerId: string | null = null) {
  const dept = r.type === "mockup" ? "mockup" : "filing";
  const peerName = peerId ? r.team.find((t) => t.id === peerId)?.name : r.designer;
  const designerLabel = `${designerPrefix(dept)} · ${peerName ?? ""}`.trim();
  // The Checker's chats (owner 2026-11-20): the order's designer on one side, else the Checker's side writes.
  const checkerSide = channel !== "checker_designer" || r.designerId !== s.user.id;
  const n = channel === "checker_incharge"
    ? s.activeRole === "incharge"
      ? { fromLabel: inchargeLabel(dept), toLabel: CHECKER_LABEL, kind: "message_from_incharge" as const, action: INCHARGE_MESSAGE }
      : { fromLabel: CHECKER_LABEL, toLabel: inchargeLabel(dept), kind: "message_from_checker" as const, action: CHECKER_MESSAGE }
    : channel === "checker_designer"
    ? checkerSide
      ? { fromLabel: CHECKER_LABEL, toLabel: designerLabel, kind: "message_from_checker" as const, action: CHECKER_MESSAGE }
      : { fromLabel: designerLabel, toLabel: CHECKER_LABEL, kind: "message_from_designer" as const, action: DESIGNER_MESSAGE }
    : channel === "admin_designer"
    ? isAdmin(s)
      ? { fromLabel: "Admin", toLabel: designerLabel, kind: "message_from_admin" as const, action: ADMIN_MESSAGE }
      : { fromLabel: designerLabel, toLabel: "Admin", kind: "message_from_designer" as const, action: DESIGNER_MESSAGE }
    : channel === "admin_incharge"
    ? isAdmin(s)
      ? { fromLabel: "Admin", toLabel: inchargeLabel(dept), kind: "message_from_admin" as const, action: ADMIN_MESSAGE }
      : { fromLabel: inchargeLabel(dept), toLabel: "Admin", kind: "message_from_incharge" as const, action: INCHARGE_MESSAGE }
    : s.activeRole === "designer"
      ? { fromLabel: designerLabel, toLabel: inchargeLabel(dept), kind: "message_from_designer" as const, action: DESIGNER_MESSAGE }
      : { fromLabel: inchargeLabel(dept), toLabel: designerLabel, kind: "message_from_incharge" as const, action: INCHARGE_MESSAGE };
  return { ...n, designerId: peerId ?? r.designerId };
}

/** The chat the viewer writes in, if it is one of theirs and they may write there. */
function writableChat(s: Staff, r: RequestDetail, channel: Channel, peerId: string | null | undefined) {
  const c = chatsOf(s, r).find((x) => x.channel === channel && x.peerId === (peerId ?? null));
  return c && canWrite(s.activeRole, c.channel) ? c : null;
}

const Forward = z.object({
  code: z.string().min(1).max(20), channel: z.enum(["customer", "admin_incharge", "incharge_designer", "admin_designer", "checker_incharge", "checker_designer"]), peerId: z.string().max(64).nullish(),
  fileIds: z.array(z.uuid()).max(20), text: z.string().max(5000),
});

/**
 * Forwards pictures / files the viewer can see into another of their chats (WhatsApp style): the same stored files,
 * no new upload. Only chats the viewer may write in; only Admin can forward to the customer.
 */
export const forwardToChat = safe(async function forwardToChat(input: z.input<typeof Forward>): Promise<FlowResult> {
  const s = await requireStaff();
  const p = Forward.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  if (!p.data.fileIds.length && !p.data.text.trim()) return { ok: false, error: "Nothing to forward." };
  const full = await viewable(s, p.data.code);
  if (!full) return { ok: false, error: "Request not found." };
  const chat = writableChat(s, full, p.data.channel, p.data.peerId);
  if (!chat) return { ok: false, error: "You are not in this chat." };
  const seen = visibleTo(full, chatsOf(s, full), isAdmin(s), s.user.id).files;
  const picked = seen.filter((f) => p.data.fileIds.includes(f.id));
  if (picked.length !== new Set(p.data.fileIds).size) return { ok: false, error: "A file is no longer available. Refresh and try again." };
  // Pictures can't skip the Incharge (owner 2026-10-27).
  const lock = forwardLock(s.activeRole, p.data.channel, full, picked);
  if (lock) return { ok: false, error: lock };
  // Forwarding an article's pictures on is that article's ✓ (owner 2026-10-28): only the articles waiting for you move.
  const moving = forwardMoves(s.activeRole, p.data.channel, full, picked);
  if (moving.length) {
    const res = await applyStageDecision({
      code: full.code, itemIds: moving.map((i) => i.id), decision: "ok", note: p.data.text,
      who: s.activeRole === "admin" ? "admin" : "incharge", actorId: s.user.id,
    });
    if (res.ok) refresh();
    return res;
  }
  const files = picked.map((f) => ({ id: f.id, provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, itemId: f.itemId }));
  const res = p.data.channel === "customer"
    ? await adminReply(full.id, s.user.id, p.data.text, full.rev, files)
    : await staffMessage({
      requestId: full.id, authorId: s.user.id, channel: p.data.channel, text: p.data.text, files, rev: full.rev,
      notify: notifyFor(s, full, p.data.channel, chat.peerId), peerId: chat.peerId,
    });
  if (!res.ok) return res;
  const handOff = testPrintHandOff(s.activeRole, p.data.channel, full, picked.length);
  if (handOff) return runStaffAction({ code: full.code, action: handOff, note: "" });
  // During a review, forwarding down the chain means "change this": the job goes back (to the designer / Incharge).
  if (sendsBackToDesigner(s.activeRole, p.data.channel, full) || sendsBackToIncharge(s.activeRole, p.data.channel, full)) {
    return runStaffAction({ code: full.code, action: "back", note: p.data.text.trim() || `Please see the ${files.length} forwarded file${files.length > 1 ? "s" : ""}.` });
  }
  refresh();
  return res;
});

const StaffMessage = z.object({
  code: z.string().min(1).max(20), channel: z.enum(["admin_incharge", "incharge_designer", "admin_designer", "checker_incharge", "checker_designer"]), peerId: z.string().max(64).nullish(),
  text: z.string().max(5000), files: z.array(DraftFile).max(10).default([]),
  replyTo: z.string().max(120).nullish(),
});

/** A message in a staff chat; only the two sides of that chat may write in it. */
export const sendStaffMessage = safe(async function sendStaffMessage(input: z.input<typeof StaffMessage>): Promise<FlowResult> {
  const s = await requireStaff();
  const p = StaffMessage.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const r = await viewable(s, p.data.code);
  if (!r) return { ok: false, error: "Request not found." };
  const chat = writableChat(s, r, p.data.channel, p.data.peerId);
  if (!chat) return { ok: false, error: "You are not in this chat." };
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) });
  const prefix = `${requestKeyPrefix(c!.folderSlug, r.id)}replies/`;
  if (p.data.files.some((f) => !f.key.startsWith(prefix))) return { ok: false, error: "A file does not belong to this request. Upload it again." };
  // During a review a message down the chain is a send-back (enforced here, whatever the screen sent): Incharge →
  // designer, Admin → Incharge. The message is the reason; files go in the chat first.
  if (sendsBackToDesigner(s.activeRole, p.data.channel, r) || sendsBackToIncharge(s.activeRole, p.data.channel, r)) {
    if (p.data.files.length) {
      const sent = await staffMessage({
        requestId: r.id, authorId: s.user.id, channel: p.data.channel, text: "", files: p.data.files, rev: r.rev, notify: notifyFor(s, r, p.data.channel),
      });
      if (!sent.ok) return sent;
    }
    return runStaffAction({ code: r.code, action: "back", note: p.data.text.trim() || "Please see the attached files.", replyTo: p.data.replyTo ?? null });
  }
  const res = await staffMessage({
    requestId: r.id, authorId: s.user.id, channel: p.data.channel, text: p.data.text, files: p.data.files, rev: r.rev,
    notify: notifyFor(s, r, p.data.channel, chat.peerId), replyTo: p.data.replyTo ?? null, peerId: chat.peerId,
  });
  if (!res.ok) return res;
  const handOff = testPrintHandOff(s.activeRole, p.data.channel, r, p.data.files.length);
  if (handOff) return runStaffAction({ code: r.code, action: handOff, note: "" });
  refresh();
  return res;
});

/** Admin closes an open customer message without replying (the customer only said "ok"); it leaves the Inbox. */
export const markHandled = safe(async function markHandled(code: string, from: "customer" | "incharge" = "customer"): Promise<FlowResult> {
  const s = await requireStaff();
  if (!isAdmin(s)) return { ok: false, error: "Only Admin handles customer messages." };
  const r = await viewable(s, z.string().min(1).max(20).parse(code));
  if (!r) return { ok: false, error: "Request not found." };
  const res = await markMessageHandled(r.id, s.user.id, r.rev, from === "incharge" ? "incharge" : "customer");
  if (res.ok) refresh();
  return res;
});

/** Admin closes a designer's message in their Admin ↔ designer chat without replying; it leaves Admin's Inbox. */
export const markAdminDesignerHandled = safe(async function markAdminDesignerHandled(code: string, designerId: string): Promise<FlowResult> {
  const s = await requireStaff();
  if (!isAdmin(s)) return { ok: false, error: "Only Admin handles these messages." };
  const r = await viewable(s, z.string().min(1).max(20).parse(code));
  if (!r) return { ok: false, error: "Request not found." };
  const res = await markAdminWaitingHandled(r.id, s.user.id, r.rev, z.string().min(1).max(64).parse(designerId));
  if (res.ok) refresh();
  return res;
});

/** The Incharge closes the Admin's ("admin") or a designer's message without replying; it leaves their Inbox when nobody waits. */
export const markDesignerMessageHandled = safe(async function markDesignerMessageHandled(code: string, designerId: string): Promise<FlowResult> {
  const s = await requireStaff();
  if (s.activeRole !== "incharge") return { ok: false, error: "Only the Incharge handles designer messages." };
  const r = await viewable(s, z.string().min(1).max(20).parse(code));
  if (!r) return { ok: false, error: "Request not found." };
  const dept = r.type === "mockup" ? "mockup" : "filing";
  const res = await markDesignerHandled(r.id, s.user.id, r.rev, z.string().min(1).max(64).parse(designerId), inchargeLabel(dept));
  if (res.ok) refresh();
  return res;
});

/**
 * The next page of a staff request list (scroll, search, Mockups/Orders), with the filter the page itself uses for
 * this user and role. Null for pages without a list.
 */
export async function moreRequests(page: string, input: unknown): Promise<RequestPage | null> {
  const { user, activeRole } = await requireStaff(`/app/${page}`);
  const filter = listFilter(activeRole, user.department, user.id, page);
  const p = ListPageInput.safeParse(input);
  if (!filter || !p.success) return null;
  return listRequestPage(filter, p.data);
}

/**
 * ✓ / ↩ on one or several articles of an article-wise mockup (owner 2026-10-28: each moves on its own): the Incharge
 * and Admin answer the articles waiting for them; Admin also records a customer's phone answer (`forCustomer`).
 */
export const reviewArticles = safe(async function reviewArticles(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  const p = z.object({
    code: z.string().min(1).max(20), itemIds: z.array(z.string().uuid()).min(1).max(50), decision: z.enum(["ok", "changes"]),
    note: z.string().max(2000).default(""), forCustomer: z.boolean().default(false), replyTo: z.string().max(120).nullish(),
    /** Admin's / the Incharge's ↩ changes to this designer (owner 2026-11-03, 2026-11-04). */
    toDesigner: z.string().max(64).nullish(),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const full = await viewable(s, p.data.code);
  if (!full) return { ok: false, error: "Request not found." };
  const who = s.activeRole === "incharge" && !!s.user.department ? "incharge" as const
    : s.activeRole === "admin" ? (p.data.forCustomer ? "customer" as const : "admin" as const) : null;
  if (!who) return { ok: false, error: "Not allowed." };
  const res = await applyStageDecision({ ...p.data, who, byAdmin: p.data.forCustomer && who === "customer", actorId: s.user.id,
    dept: s.user.department ?? undefined });
  if (res.ok) refresh();
  return res;
});

/** Admin reopens an approved article for the customer (owner 2026-11-05). */
export const reopenForCustomer = safe(async function reopenForCustomer(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  if (!isAdmin(s)) return { ok: false, error: "Only Admin reopens approved articles." };
  const p = z.object({ code: z.string().min(1).max(20), itemId: z.string().uuid(), note: z.string().max(2000).default("") }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const full = await viewable(s, p.data.code);
  if (!full) return { ok: false, error: "Request not found." };
  const res = await reopenArticle({ ...p.data, actorId: s.user.id });
  if (res.ok) refresh();
  return res;
});

/** Admin accepts or declines a customer's change request on an approved article (owner 2026-11-05). */
export const decideChangeRequest = safe(async function decideChangeRequest(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  if (!isAdmin(s)) return { ok: false, error: "Only Admin decides change requests." };
  const p = z.object({ code: z.string().min(1).max(20), itemId: z.string().uuid(), accept: z.boolean(), note: z.string().max(2000).default("") }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const full = await viewable(s, p.data.code);
  if (!full) return { ok: false, error: "Request not found." };
  const res = await decideArticleChange({ ...p.data, actorId: s.user.id });
  if (res.ok) refresh();
  return res;
});

/**
 * The Mockup Incharge gives articles to a designer (or changes their designer), with an optional note that shows in
 * that designer's chat tagged with the article (owner 2026-10-28).
 */
export const assignArticles = safe(async function assignArticles(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  // Admin too (owner 2026-11-03): new articles to a designer directly, or to the Incharge.
  const by = s.activeRole === "admin" ? "admin" as const : s.activeRole === "incharge" && s.user.department === "mockup" ? "incharge" as const : null;
  if (!by) return { ok: false, error: "Not allowed." };
  const p = z.object({
    code: z.string().min(1).max(20), itemIds: z.array(z.string().uuid()).min(1).max(50), designerId: z.string().min(1).max(64),
    note: z.string().max(2000).default(""),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await applyArticleAssign({ ...p.data, actorId: s.user.id, by });
  if (res.ok) refresh();
  return res;
});

/**
 * A designer's picture for an article, uploaded but not submitted yet (owner 2026-10-28): kept as a draft so a refresh
 * or closing the page doesn't lose it. Only for their own article that is with them.
 */
export const saveRevisionDraft = safe(async function saveRevisionDraft(input: unknown): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const s = await requireStaff();
  const p = z.object({ code: z.string().min(1).max(20), itemId: z.string().uuid(), file: DraftFile }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const r = await db().query.request.findFirst({ where: eq(schema.request.code, p.data.code) });
  if (!r || !r.articleWise || s.activeRole !== "designer") return { ok: false, error: "This request is not with you." };
  const it = await db().query.requestItem.findFirst({ where: and(eq(schema.requestItem.id, p.data.itemId), eq(schema.requestItem.requestId, r.id)) });
  if (!it || it.stage !== "designer" || it.designerId !== s.user.id) return { ok: false, error: "This article is not with you. Refresh to see where it is." };
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) });
  if (!p.data.file.key.startsWith(`${requestKeyPrefix(c!.folderSlug, r.id)}${DRAFT_FOLDER}/${it.id}/`)) {
    return { ok: false, error: "A file does not belong to this request. Upload it again." };
  }
  const f = p.data.file;
  const [row] = await db().insert(schema.requestFile).values({
    requestId: r.id, scope: "mockup_draft", itemId: it.id, provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: s.user.id,
  }).returning({ id: schema.requestFile.id });
  return { ok: true, id: row.id };
});

/**
 * An order's print files as the designer copied them to the office folder (owner 2026-11-20): saved with their exact
 * place (that PC's folder) on "Save & continue" (a test print: as they are copied), so they come back after a refresh
 * or on another PC until Submit. Each call replaces the list. The files themselves are never touched here.
 */
export const savePrintDraft = safe(async function savePrintDraft(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  const p = z.object({ code: z.string().min(1).max(20), files: z.array(ShareFile).max(5000) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const r = await db().query.request.findFirst({ where: eq(schema.request.code, p.data.code) });
  if (!r || r.type !== "order" || r.at !== "designer" || r.designerId !== s.user.id) return { ok: false, error: "This order is not with you." };
  await withTx(async (tx) => {
    await tx.delete(schema.requestFile).where(and(eq(schema.requestFile.requestId, r.id), eq(schema.requestFile.scope, "print_draft")));
    if (p.data.files.length) {
      await tx.insert(schema.requestFile).values(p.data.files.map((f) => ({
        requestId: r.id, scope: "print_draft" as const, provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size,
        part: f.part ?? null, noPrint: !!f.noPrint, shareRoot: f.shareRoot ?? null, uploadedBy: s.user.id,
      })));
    }
  });
  return { ok: true };
});

/**
 * The designer's machine for their order (owner 2026-11-20): saved with the print files on "Save & continue" (nothing
 * saves by itself), so the job sheet has it before Submit. Only the designer who has the order; a full order (a test
 * print's is the Incharge's).
 */
export const saveDraftMachine = safe(async function saveDraftMachine(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  const p = z.object({ code: z.string().min(1).max(20), machine: z.string().max(60) }).safeParse(input);
  if (!p.success || !isMachine(p.data.machine, await activeMachineNames())) return { ok: false, error: "Choose the machine." };
  const r = await db().query.request.findFirst({ where: eq(schema.request.code, p.data.code) });
  if (!r || r.type !== "order" || r.at !== "designer" || r.designerId !== s.user.id || inTestPrint(r.testPrint)) return { ok: false, error: "This order is not with you." };
  if (r.machine !== p.data.machine) await db().update(schema.request).set({ machine: p.data.machine }).where(eq(schema.request.id, r.id));
  // A saved artwork takes the designer's machine too (owner 2026-11-20); after Submit it keeps what was saved.
  await db().update(schema.orderArtwork).set({ machine: p.data.machine }).where(eq(schema.orderArtwork.requestId, r.id));
  return { ok: true };
});

/** ✕ on a draft picture: gone from the draft and from storage. */
export const removeRevisionDraft = safe(async function removeRevisionDraft(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  const p = z.object({ code: z.string().min(1).max(20), id: z.string().uuid() }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const r = await db().query.request.findFirst({ where: eq(schema.request.code, p.data.code) });
  if (!r) return { ok: false, error: "Request not found." };
  const [gone] = await db().delete(schema.requestFile).where(and(
    eq(schema.requestFile.id, p.data.id), eq(schema.requestFile.requestId, r.id),
    eq(schema.requestFile.scope, "mockup_draft"), eq(schema.requestFile.uploadedBy, s.user.id),
  )).returning({ provider: schema.requestFile.provider, key: schema.requestFile.key });
  if (gone) after(() => storageFor(gone.provider as ProviderName).delete(gone.key).catch(() => {}));
  return { ok: true };
});

/** Admin's "Record a customer's answer" (owner 2026-11-03): requests waiting for a customer, searched on the server. */
export async function findWaitingRequests(q: unknown): Promise<WaitingRequest[]> {
  const s = await requireStaff();
  if (s.activeRole !== "admin") return [];
  return searchWaiting(String(q ?? "").slice(0, 80));
}

/** The articles of one request waiting for the customer's answer (loaded when Admin chooses the request). */
export async function waitingArticlesOf(code: unknown): Promise<WaitingArticle[]> {
  const s = await requireStaff();
  if (s.activeRole !== "admin") return [];
  return waitingArticles(String(code ?? "").slice(0, 20));
}

/** "Load more" on After approval → Resolved (owner 2026-11-06): the next page of resolved change requests. */
export const loadResolvedChanges = safe(async function loadResolvedChanges(offset: number): Promise<{ ok: true; rows: ChangeDone[]; total: number } | { ok: false; error: string }> {
  const s = await requireStaff();
  if (!isAdmin(s)) return { ok: false, error: "Only Admin sees change requests." };
  const p = z.number().int().min(0).safeParse(offset);
  if (!p.success) return { ok: false, error: "Bad page." };
  return { ok: true, ...(await resolvedChangePage(p.data)) };
});

/** Admin cancels an order part waiting on hold (014), with a note; the order's other parts go on. */
export const cancelHeldPart = safe(async function cancelHeldPart(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  if (!isAdmin(s)) return { ok: false, error: "Only Admin cancels an article on hold." };
  const p = z.object({ code: z.string().min(1).max(30), note: z.string().max(2000) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await cancelPart({ ...p.data, actorId: s.user.id, role: "admin" });
  if (res.ok) refresh();
  return res;
});

/** Admin dispatches an order's packed parts now (014), with a note; the rest are dispatched when packed. */
export const dispatchPacked = safe(async function dispatchPacked(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  if (!isAdmin(s)) return { ok: false, error: "Only Admin can dispatch early." };
  const p = z.object({ groupCode: z.string().min(1).max(30), note: z.string().max(2000) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await dispatchPackedParts({ ...p.data, actorId: s.user.id });
  if (res.ok) refresh();
  return res;
});

/** Admin changes an order part's deadline (and Normal / Rush) after it was assigned (owner 2026-11-16). */
export const changeDeadlineAction = safe(async function changeDeadlineAction(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  if (!isAdmin(s)) return { ok: false, error: "Only Admin can change the deadline." };
  const p = z.object({ code: z.string().min(1).max(30), deadline: z.string().max(10), rush: z.boolean(), note: z.string().max(2000) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await changeDeadline({ ...p.data, actorId: s.user.id });
  if (res.ok) refresh();
  return res;
});

/** Admin answers the customer's change request on an approved test print (owner 2026-11-06): accept or decline. */
export const decideTestPrintChangeAction = safe(async function decideTestPrintChangeAction(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  if (!isAdmin(s)) return { ok: false, error: "Only Admin answers a change request." };
  const p = z.object({ code: z.string().min(1).max(30), accept: z.boolean(), note: z.string().max(2000) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await decideTestPrintChange({ ...p.data, actorId: s.user.id });
  if (res.ok) refresh();
  return res;
});

/**
 * Old design mockups (owner 2026-11-11): Admin, an Incharge or a designer who can open it adds the office pictures of
 * the design to one of its articles; they join its approved pictures (customer and order see them too).
 */
async function oldDesignArticle(s: Viewer, code: string, itemId: string) {
  if (!["admin", "incharge", "designer"].includes(s.activeRole)) return null;
  const r = await viewable(s, code);
  const it = r?.type === "mockup" && r.oldDesign ? r.items.find((i) => i.id === itemId && i.approvedRev !== null) : undefined;
  return r && it ? { r, it } : null;
}
const OLD_NOT_FOUND = "This is not an old design article you can change.";
const oldFolder = (itemId: string) => `old/${itemId}/`;

/** Signed upload target for an office picture of an old design article. */
export const createOldDesignUpload = safe(async function createOldDesignUpload(input: unknown): Promise<{ ok: true; data: UploadTarget } | { ok: false; error: string }> {
  const s = await requireStaff();
  const p = z.object({
    code: z.string().min(1).max(20), itemId: z.string().uuid(), fileName: z.string().min(1).max(200), mime: z.string().max(120),
    size: z.number().int().positive().max(MAX_FILE_BYTES, MSG.fileSize),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const x = await oldDesignArticle(s, p.data.code, p.data.itemId);
  if (!x) return { ok: false, error: OLD_NOT_FOUND };
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, x.r.customerId) });
  const key = `${requestKeyPrefix(c!.folderSlug, x.r.id)}${oldFolder(x.it.id)}${Date.now()}-${safeSegment(p.data.fileName)}`;
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size) };
});

/** Saves uploaded office pictures on an old design article (with its approved pictures). */
export const addOldDesignPictures = safe(async function addOldDesignPictures(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  const p = z.object({ code: z.string().min(1).max(20), itemId: z.string().uuid(), files: z.array(DraftFile).min(1).max(20) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const x = await oldDesignArticle(s, p.data.code, p.data.itemId);
  if (!x) return { ok: false, error: OLD_NOT_FOUND };
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, x.r.customerId) });
  const prefix = `${requestKeyPrefix(c!.folderSlug, x.r.id)}${oldFolder(x.it.id)}`;
  if (p.data.files.some((f) => !f.key.startsWith(prefix))) return { ok: false, error: "A picture does not belong to this article. Upload it again." };
  await db().batch([
    db().insert(schema.requestFile).values(p.data.files.map((f) => ({
      requestId: x.r.id, scope: "mockup_rev" as const, rev: x.it.approvedRev, itemId: x.it.id, provider: f.provider, key: f.key,
      name: f.name, mime: f.mime, size: f.size, uploadedBy: s.user.id,
    }))),
    db().insert(schema.requestHistory).values(withKinds({
      requestId: x.r.id, itemId: x.it.id, fromLabel: s.user.name, toLabel: "Old design", rev: x.r.rev, kind: "office_pictures_added",
      action: `Added ${p.data.files.length} office picture${p.data.files.length > 1 ? "s" : ""}`, actorId: s.user.id,
    })),
  ]);
  refresh();
  return { ok: true };
});

/** Makes one of an old design article's pictures its main one. */
export const setOldDesignMain = safe(async function setOldDesignMain(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  const p = z.object({ code: z.string().min(1).max(20), itemId: z.string().uuid(), fileId: z.string().uuid() }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const x = await oldDesignArticle(s, p.data.code, p.data.itemId);
  const f = x?.r.files.find((y) => y.id === p.data.fileId && y.itemId === x.it.id && y.scope === "mockup_rev" && y.rev === x.it.approvedRev);
  if (!x || !f) return { ok: false, error: OLD_NOT_FOUND };
  const { requestFile } = schema;
  await db().batch([
    db().update(requestFile).set({ isMain: false }).where(and(eq(requestFile.itemId, x.it.id), eq(requestFile.scope, "mockup_rev"), eq(requestFile.rev, x.it.approvedRev!))),
    db().update(requestFile).set({ isMain: true }).where(eq(requestFile.id, f.id)),
  ]);
  refresh();
  return { ok: true };
});

/** The Checker or the Filing Incharge changes an order's print machine (owner 2026-11-11/12: the designer picks it with the files; not Admin). */
export const setOrderMachine = safe(async function setOrderMachine(input: unknown): Promise<FlowResult> {
  const s = await requireStaff();
  const p = z.object({ code: z.string().min(1).max(20), machine: z.string().max(60) }).safeParse(input);
  if (!p.success || !isMachine(p.data.machine, await activeMachineNames())) return { ok: false, error: "Choose the machine." };
  const can = s.activeRole === "checker" || (s.activeRole === "incharge" && s.user.department === "filing");
  if (!can) return { ok: false, error: "Only the Checker or the Filing Incharge can change the machine." };
  const r = await viewable(s, p.data.code);
  if (!r || r.type !== "order") return { ok: false, error: "Request not found." };
  if (r.machine === p.data.machine) return { ok: true };
  await db().batch([
    db().update(schema.request).set({ machine: p.data.machine }).where(eq(schema.request.id, r.id)),
    db().insert(schema.requestHistory).values(withKinds({
      requestId: r.id, fromLabel: s.user.name, toLabel: "Machine", rev: r.rev, actorId: s.user.id, kind: "machine_changed",
      action: `Machine changed${r.machine ? ` from ${r.machine}` : ""} to ${p.data.machine}`,
    })),
  ]);
  refresh();
  return { ok: true };
});

