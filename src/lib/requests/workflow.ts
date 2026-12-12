import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { after } from "next/server";
import { db, schema, withTx } from "@/lib/db/client";
import { CF_MSG } from "@/lib/domain/confirmation";
import { canAssign, FLOW_MSG, passingBack, planStage, requestStages, STAGE_LABEL, STAGE_OF, type Reviewer, type Stage } from "@/lib/domain/article-flow";
import { articlePictures, lastSentRev, planChangeDecision, REPLACED, replacedByNew, planChangeRequest, planCustomerOnRev, sentRevs, validateRevisionFiles } from "@/lib/domain/articles";
import { allowedActions, NOTE_MSG, planMove, type Actor, type MockupAction } from "@/lib/domain/mockup-flow";
import {
  allowedOrderActions, canApproveTpRev, inTestPrint, ORDER_NOTE_MSG, TP_AT_CAMERA, planOrderMove, printVersion, testPrintReturn, testPrintRounds, tpChangePending,
  deadlineChangedAction, deadlineOk, deadlineOpen, isMachine, PRIORITY_CHANGED, needsMachine, TP_CHANGE_ACCEPTED, TP_CHANGE_DECLINED, tpAskAction, type OrderAction, type Route, type CheckTo, type TpBackTo } from "@/lib/domain/order-flow";
import { planComplete, sendsOnItself } from "@/lib/domain/production";
import { CANCELLED_ACTION, canCancelPart, canDispatchGroup, HOLD_MSG, RELEASED_ACTION, releases } from "@/lib/domain/sub-orders";
import { moveChannel } from "@/lib/domain/channels";
import { reachesAdmin, reachesCustomer, teamTarget } from "@/lib/domain/notifications";
import { DESIGNER_MESSAGE, designerPrefix, inchargeLabel } from "@/lib/domain/notifications";
import { ARTICLE_ADDED, CHAT_HANDLED, itemTitle, SAMPLE_MSG, type DraftFile } from "@/lib/domain/request";
import { customerSignalId, designerSignalId, inchargeSignalId, signal, type SignalId } from "@/lib/realtime/signal";
import { requestKeyPrefix } from "@/lib/storage/keys";
import { storageFor } from "@/lib/storage";
import { activeMachineNames } from "@/lib/admin/queries";
import { printRunText, type PrintRunInput } from "@/lib/domain/printing";
import { transferRunText } from "@/lib/domain/transfer";
import type { ProviderName } from "@/lib/storage/provider";
import { isPrintDir, PORTAL_DIR, shareFolder } from "@/lib/storage/share-paths";
import { mergeArrivals, openShortfallCount } from "./shortfalls";
import { LOCK_STAGES, lockLater } from "./fabric-use";
import { ringAdmin } from "./ring";
import { SUBMITTED_PRINT_FILES, withKinds, type HistoryKind, SAMPLE_DESIGN_APPROVED } from "@/lib/domain/history-kind";
import { ringStaff } from "@/lib/realtime/staff-ring";

const { request, requestFile, requestHistory, requestMessage, requestItem, customer, user } = schema;

export type FlowResult = { ok: true } | { ok: false; error: string };

/** An open whole-order confirmation on the part (spec 016), read in or outside a transaction. */
async function openWholeIn(q: Pick<ReturnType<typeof db>, "select">, requestId: string) {
  const [x] = await q.select({ id: schema.confirmation.id }).from(schema.confirmation).where(and(eq(schema.confirmation.requestId, requestId),
    eq(schema.confirmation.scope, "whole"), eq(schema.confirmation.status, "open"))).limit(1);
  return !!x;
}

/** Folder for a designer revision or customer reply inside the request's storage prefix. */
export const revisionFolder = (rev: number) => `mockups/rev-${rev}`;

/** Article-wise mockups: designer pictures are uploaded here first (drafts, numbered when submitted). */
export const DRAFT_FOLDER = "mockups/drafts";

/**
 * Applies one mockup action for `actor` (spec §5). Checks the action is allowed for this actor and state, then in one
 * transaction moves the request only if nobody moved it meanwhile, and writes history, files and messages.
 */
/** Rings the Incharge's or designer's bell when a move or chat row is for them (after the commit). */
export function ringTeam(toLabel: string, designerId: string | null | undefined) {
  // Admin sees every move (owner 2026-11-28); a move to Admin already rings it.
  if (!reachesAdmin(toLabel)) ringAdmin();
  if (toLabel === "Filing Checker") { after(() => signal("checker")); return; }
  if (toLabel === "Camera") { after(() => signal("camera")); return; }
  const t = teamTarget(toLabel);
  if (!t) return;
  const id: SignalId | null = t.role === "incharge" ? inchargeSignalId(t.dept) : designerId ? designerSignalId(designerId) : null;
  if (id) after(() => signal(id));
}

export async function applyMockupAction(args: {
  code: string; action: MockupAction; actor: Actor; actorId: string;
  note: string; designerId?: string | null;
  /** The chat message this move answers (a send-back written as a reply). */
  replyTo?: string | null;
  /** Revision pictures of an article-wise mockup carry their article (013). */
  files?: (DraftFile & { itemId?: string | null })[];
  /** Article-wise submit: last pictures kept in the new revision. */
  keep?: string[];
  /** Article-wise submit straight to Admin, skipping the Incharge's review (owner 2026-11-03: an option, not the default). */
  toAdmin?: boolean;
  /** Article-wise submit: each article's main picture (draft or kept picture id). */
  mains?: string[];
  /** Article-wise submit to the Filing Incharge instead of the Mockup Incharge (owner 2026-11-03: Subhan away). */
  toFiling?: boolean;
}): Promise<FlowResult> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await db().query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "mockup")) });
  if (!r) return { ok: false, error: "Request not found." };
  // Spec 020: a sample has no articles until Admin approves it with its products; until then nothing moves (a move
  // with no articles counted as "all approved").
  if (r.sample) {
    const [{ n }] = await db().select({ n: sql<number>`count(*)::int` }).from(requestItem).where(eq(requestItem.requestId, r.id));
    // Asking the customer and their answer are fine (spec 020: Admin may ask before approving).
    if (n === 0 && args.action !== "ask" && args.action !== "c_reply") return { ok: false, error: SAMPLE_MSG.noProducts };
  }
  // Article-wise (013): articles go to designers one by one (applyArticleAssign); each designer submits their own.
  if (r.articleWise && args.action === "assign") return { ok: false, error: NOTE_MSG.moved };
  if (r.articleWise && args.action === "submit") return applyArticleSubmit({ ...args, r });
  const state = { at: r.at, pendingRev: r.pendingRev, designerId: r.designerId };
  if (!allowedActions(args.actor, state).includes(args.action)) return { ok: false, error: NOTE_MSG.moved };
  // Article-wise mockups (013): after the hand-over, every article is reviewed on its own (applyStageDecision).
  if (r.articleWise && ["admin_approve", "c_approve", "c_changes", "approve", "back", "send"].includes(args.action)) return { ok: false, error: NOTE_MSG.moved };

  const designerName = r.designerId ? (await db().query.user.findFirst({ where: eq(user.id, r.designerId) }))?.name : null;
  let newDesigner: string | null = null;
  if (args.action === "assign" && args.designerId) {
    const d = await db().query.user.findFirst({ where: eq(user.id, args.designerId) });
    const ok = d && d.kind === "staff" && d.status === "active" && d.department === "mockup" && d.roles.includes("designer");
    if (!ok) return { ok: false, error: "Choose an active Mockup Designer." };
    newDesigner = d.name;
  }

  const files = args.files ?? [];
  const nextRev = r.rev + 1;
  if (files.length) {
    const c = await db().query.customer.findFirst({ where: eq(customer.id, r.customerId) });
    const folder = args.action === "submit" ? revisionFolder(nextRev) : "replies";
    const prefix = `${requestKeyPrefix(c!.folderSlug, r.id)}${folder}/`;
    if (files.some((f) => !f.key.startsWith(prefix))) return { ok: false, error: "A file does not belong to this request. Upload it again." };
  }

  // Article-wise mockups (013): new pictures for exactly the articles that are with the designer.
  if (args.action === "submit" && r.articleWise) {
    const items = await db().select().from(requestItem).where(eq(requestItem.requestId, r.id)).orderBy(requestItem.position);
    const bad = validateRevisionFiles(items, files);
    if (bad) return { ok: false, error: bad };
  }

  // A Mockup Incharge who is also the designer does not review their own work (owner 2026-10-26).
  const selfReview = args.action === "submit" && args.actor.role === "designer"
    && !!(await db().query.user.findFirst({ where: eq(user.id, args.actorId) }))?.roles.includes("incharge");
  const move = planMove(args.action, state, { note: args.note, designerId: args.designerId, files: files.length, selfReview },
    { designer: designerName, newDesigner });
  if ("error" in move) return { ok: false, error: move.error };

  const rev = move.revBump ? nextRev : r.rev;
  const res = await withTx(async (tx) => {
    const moved = await tx.update(request).set({
      at: move.to,
      rev,
      backs: sql`${request.backs} + ${move.backs}`,
      customerChanges: sql`${request.customerChanges} + ${move.customerChanges}`,
      started: move.start ? true : r.started,
      designerId: move.setDesigner ?? r.designerId,
      pendingRev: move.revBump ? nextRev : move.clearPending || move.markSent ? null : r.pendingRev,
      sentRev: move.markSent ? r.pendingRev : r.sentRev,
      // Admin recording the customer's approval answers the customer's open message.
      ...(args.action === "admin_approve" ? { openMessage: false } : {}),
    }).where(and(
      eq(request.id, r.id), eq(request.at, r.at), eq(request.rev, r.rev),
      r.pendingRev === null ? isNull(request.pendingRev) : eq(request.pendingRev, r.pendingRev),
    )).returning({ id: request.id });
    if (moved.length === 0) return { ok: false, error: NOTE_MSG.moved };

    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, fromLabel: move.fromLabel, toLabel: move.toLabel,
      kind: move.kind, ...(move.revBump ? { data: { rev: nextRev } } : {}), action: move.revBump ? `Submitted Rev ${nextRev}` : move.action, note: move.note, rev, actorId: args.actorId,
      replyTo: args.replyTo ?? null,
      // Each designer has their own chat with the Incharge (owner 2026-11-07): the move shows in that designer's.
      peerId: moveChannel(move.fromLabel, move.toLabel) === "incharge_designer" ? move.setDesigner ?? r.designerId : null,
    }));
    // A message goes in first so the files sent with it (a customer reply) belong to it.
    const [msg] = move.message
      ? await tx.insert(requestMessage).values({ requestId: r.id, from: move.message.from, text: move.message.text, authorId: args.actorId })
        .returning({ id: requestMessage.id })
      : [];
    if (files.length) {
      await tx.insert(requestFile).values(files.map((f) => ({
        requestId: r.id, scope: move.revBump ? ("mockup_rev" as const) : ("reply" as const), rev: move.revBump ? nextRev : null,
        messageId: move.revBump ? null : msg?.id ?? null, itemId: move.revBump ? f.itemId ?? null : null,
        provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: args.actorId,
      })));
    }
    // Article-wise (013): a hand-over moves the open articles that were with the giver; the request is then held by
    // its earliest article and listed at every stage it is at.
    if (r.articleWise && ["forward", "assign", "submit"].includes(args.action)) {
      const from = STAGE_OF[r.at];
      const to = args.action === "submit" ? (move.to === "admin" ? "admin" : "incharge") : STAGE_OF[move.to];
      if (from && to) {
        await tx.update(requestItem).set({ stage: to, ...(args.action === "submit" ? { stageNote: "", stageNoteBy: null } : {}) })
          .where(and(eq(requestItem.requestId, r.id), eq(requestItem.stage, from)));
      }
      await syncStages(tx, r.id, args.action === "submit" ? nextRev : r.rev);
    }
    return { ok: true } as const;
  });
  if (res.ok && reachesAdmin(move.toLabel)) after(() => signal("admin"));
  if (res.ok && reachesCustomer(move.toLabel)) after(() => signal(customerSignalId(r.customerId)));
  if (res.ok) ringTeam(move.toLabel, move.setDesigner ?? r.designerId);
  return res;
}

/** Customer writes to Admin about their request (no move). Admin sees "Customer message" in Inbox. */
export async function customerMessage(
  requestId: string, authorId: string, text: string, rev: number, files: DraftFile[] = [], replyTo: string | null = null,
): Promise<FlowResult> {
  ringStaff(requestId); // Offline copies of the accounts this order shows to are saved again (after the response).
  if (!text.trim() && !files.length) return { ok: false, error: "Write a message or attach a file." };
  const note = text.trim() || `${files.length} file${files.length > 1 ? "s" : ""}`;
  await withTx(async (tx) => {
    const [msg] = await tx.insert(requestMessage).values({ requestId, from: "customer", text: text.trim(), authorId, replyTo }).returning({ id: requestMessage.id });
    if (files.length) {
      await tx.insert(requestFile).values(files.map((f) => ({
        requestId, scope: "reply" as const, messageId: msg.id, provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: authorId,
      })));
    }
    await tx.insert(requestHistory).values(withKinds({ requestId, fromLabel: "Customer", toLabel: "Admin", kind: "customer_message", action: "Customer message", note, rev, actorId: authorId }));
    await tx.update(request).set({ openMessage: true }).where(eq(request.id, requestId));
  });
  after(() => signal("admin"));
  return { ok: true };
}

type Tx = Parameters<Parameters<typeof withTx>[0]>[0];

/**
 * Article-wise (013): the request's holder (its earliest open article), the stages it is listed at, and the revision
 * waiting for review while an article is with the Incharge or Admin. Done when every article is approved.
 */
/** History action of an article the customer added to a submitted mockup (owner 2026-11-06). */
export { ARTICLE_ADDED };

export async function syncStages(tx: Tx, requestId: string, rev: number) {
  ringStaff(requestId); // Offline copies of the accounts this order shows to are saved again (after the response).
  const rows = await tx.select({ stage: requestItem.stage }).from(requestItem).where(eq(requestItem.requestId, requestId));
  const { at, stages } = requestStages(rows.map((x) => x.stage));
  await tx.update(request).set({
    at, stages, pendingRev: stages.some((s) => s === "incharge" || s === "admin") ? rev : null,
  }).where(and(eq(request.id, requestId), sql`${request.at} <> 'client_q'`));
  return at;
}

const MOCKUP_DESIGNER = designerPrefix("mockup");

/**
 * The Incharge gives one or more articles to a designer, with an optional note (owner 2026-10-28: the articles of one
 * request can go to different designers; one left unassigned stays with the Incharge). Also changes the designer of
 * an article still being made. A history row per article shows in that designer's chat with the article as tag.
 */
export async function applyArticleAssign(args: {
  code: string; itemIds: string[]; designerId: string; note: string; actorId: string;
  /** Admin (owner 2026-11-03) gives new articles to anyone: a designer directly, or `designerId: "incharge"`. */
  by?: "incharge" | "admin";
}): Promise<FlowResult> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const by = args.by ?? "incharge";
  const r = await db().query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "mockup")) });
  if (!r || !r.articleWise || !args.itemIds.length) return { ok: false, error: "Request not found." };
  const items = await db().select().from(requestItem).where(eq(requestItem.requestId, r.id)).orderBy(requestItem.position);
  const files = await db().select().from(requestFile).where(and(eq(requestFile.requestId, r.id), eq(requestFile.scope, "mockup_rev")));
  const picked = items.filter((i) => args.itemIds.includes(i.id));
  if (picked.length !== new Set(args.itemIds).size) return { ok: false, error: "Article not found. Refresh and try again." };
  const note = args.note.trim();
  // Admin → Mockup Incharge for some articles only (the whole request still goes with "Send to Mockup Incharge").
  if (by === "admin" && args.designerId === "incharge") {
    if (picked.some((it) => it.stage !== "admin" || articlePictures(files, it.id, r.rev).length > 0)) {
      return { ok: false, error: `${itemTitle(items, picked[0].id)} ${FLOW_MSG.notToAssign}` };
    }
    const res = await withTx(async (tx) => {
      for (const it of picked) {
        const done = await tx.update(requestItem).set({ stage: "incharge" })
          .where(and(eq(requestItem.id, it.id), eq(requestItem.stage, "admin"))).returning({ id: requestItem.id });
        if (!done.length) return { ok: false, error: `${itemTitle(items, it.id)} was already moved. Refresh to see where it is.` } as const;
        await tx.insert(requestHistory).values(withKinds({
          requestId: r.id, itemId: it.id, rev: r.rev, actorId: args.actorId, note,
          fromLabel: STAGE_LABEL.admin, toLabel: STAGE_LABEL.incharge, kind: "forwarded", action: "Forwarded",
        }));
      }
      await tx.update(request).set({ started: true }).where(eq(request.id, r.id));
      await syncStages(tx, r.id, r.rev);
      return { ok: true } as const;
    });
    if (res.ok) ringTeam(STAGE_LABEL.incharge, null);
    return res;
  }
  const d = await db().query.user.findFirst({ where: eq(user.id, args.designerId) });
  // Any department's designer (owner 2026-11-03: filing designers can make mockups too).
  if (!(d && d.kind === "staff" && d.status === "active" && !!d.department && d.roles.includes("designer"))) {
    return { ok: false, error: "Choose an active designer." };
  }
  for (const it of picked) {
    if (!canAssign({ stage: it.stage, hasPictures: articlePictures(files, it.id, r.rev).length > 0 }, by)) {
      return { ok: false, error: `${itemTitle(items, it.id)} ${FLOW_MSG.notToAssign}` };
    }
    if (it.stage === "designer" && it.designerId === d.id) return { ok: false, error: `${itemTitle(items, it.id)} is already with ${d.name}.` };
  }
  const res = await withTx(async (tx) => {
    for (const it of picked) {
      const done = await tx.update(requestItem).set({ stage: "designer", designerId: d.id })
        .where(and(eq(requestItem.id, it.id), eq(requestItem.stage, it.stage!))).returning({ id: requestItem.id });
      if (!done.length) return { ok: false, error: `${itemTitle(items, it.id)} was already moved. Refresh to see where it is.` } as const;
      await tx.insert(requestHistory).values(withKinds({
        requestId: r.id, itemId: it.id, peerId: d.id, rev: r.rev, actorId: args.actorId, note,
        fromLabel: STAGE_LABEL[by], toLabel: `${MOCKUP_DESIGNER} · ${d.name}`,
        kind: "assigned", data: { name: d.name }, action: it.stage === "designer" ? `Reassigned to ${d.name}` : `Assigned to ${d.name}`,
      }));
    }
    // The request's designer (lists, older screens) is its first one.
    await tx.update(request).set({ designerId: r.designerId ?? d.id, started: true }).where(eq(request.id, r.id));
    await syncStages(tx, r.id, r.rev);
    return { ok: true } as const;
  });
  if (res.ok) ringTeam(`${MOCKUP_DESIGNER} · ${d.name}`, d.id);
  return res;
}

/**
 * A designer submits new pictures for their articles of an article-wise mockup (owner 2026-10-28): every article with
 * them needs new pictures, none of anyone else's. They go to the Incharge (or Admin when the designer is the Incharge).
 */
async function applyArticleSubmit(args: {
  r: typeof request.$inferSelect; actor: Actor; actorId: string; note: string; replyTo?: string | null;
  files?: (DraftFile & { itemId?: string | null })[];
  /** Last pictures of the designer's articles that stay (the same stored files, no new upload). */
  keep?: string[];
  toAdmin?: boolean;
  mains?: string[];
  toFiling?: boolean;
}): Promise<FlowResult> {
  ringStaff(args.r.id); // Offline copies of the accounts this order shows to are saved again (after the response).
  const { r } = args;
  if (args.actor.role !== "designer") return { ok: false, error: NOTE_MSG.moved };
  const me = await db().query.user.findFirst({ where: eq(user.id, args.actorId) });
  if (!me) return { ok: false, error: NOTE_MSG.moved };
  const items = await db().select().from(requestItem).where(eq(requestItem.requestId, r.id)).orderBy(requestItem.position);
  const mine = items.filter((i) => i.stage === "designer" && i.designerId === me.id);
  if (!mine.length) return { ok: false, error: "No article is with you. Refresh to see where they are." };
  // The new pictures are the designer's drafts of their articles (saved as they uploaded them).
  const drafts = (await db().select().from(requestFile).where(and(eq(requestFile.requestId, r.id), eq(requestFile.scope, "mockup_draft"),
    eq(requestFile.uploadedBy, me.id)))).filter((f) => mine.some((it) => it.id === f.itemId));
  const bad = validateRevisionFiles(items, drafts, me.id);
  if (bad) return { ok: false, error: bad };
  const nextRev = r.rev + 1;
  // Kept pictures: only current pictures of the designer's own articles.
  const revFiles = await db().select().from(requestFile).where(and(eq(requestFile.requestId, r.id), eq(requestFile.scope, "mockup_rev")));
  // Only the articles with new pictures go now; the designer's others stay with them (owner 2026-10-28).
  const going = mine.filter((it) => drafts.some((f) => f.itemId === it.id));
  const current = new Map(going.flatMap((it) => articlePictures(revFiles, it.id, r.rev)).map((f) => [f.id, f]));
  // Kept pictures of articles that are not going now stay as they are.
  const keep = [...new Set(args.keep ?? [])].filter((id) => current.has(id) || !mine.some((it) => articlePictures(revFiles, it.id, r.rev).some((f) => f.id === id)));
  if (keep.some((id) => !current.has(id))) return { ok: false, error: "A kept picture is no longer there. Refresh and try again." };
  // An internal back (owner 2026-11-12): the new pictures replace those the customer never got, in the cloud too.
  const sends = await db().select({ itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, rev: requestHistory.rev }).from(requestHistory)
    .where(and(eq(requestHistory.requestId, r.id), eq(requestHistory.kind, "sent_to_customer")));
  const gone = going.flatMap((it) => replacedByNew(revFiles, sends, it.id));
  // A Mockup Incharge who is also the designer does not review their own work (owner 2026-10-26).
  const self = me.roles.includes("incharge");
  const to: Stage = self || args.toAdmin ? "admin" : "incharge";
  // The designer chose the Filing Incharge to review (owner 2026-11-03); else the Mockup Incharge as usual.
  const reviewDept = to === "incharge" && args.toFiling ? "filing" : null;
  const toLabel = reviewDept ? inchargeLabel("filing") : STAGE_LABEL[to];
  const res = await withTx(async (tx) => {
    // The revision number is the request's: two designers submitting at once get one each (the second retries).
    const moved = await tx.update(request).set({ rev: nextRev }).where(and(eq(request.id, r.id), eq(request.rev, r.rev))).returning({ id: request.id });
    if (!moved.length) return { ok: false, error: "Someone submitted at the same moment. Please press Submit again." } as const;
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, fromLabel: `${MOCKUP_DESIGNER} · ${me.name}`, toLabel, kind: "rev_submitted", data: { rev: nextRev }, action: `Submitted Rev ${nextRev}`,
      note: args.note.trim(), rev: nextRev, actorId: me.id, peerId: me.id, replyTo: args.replyTo ?? null,
    }));
    // Each article's main picture (owner 2026-11-03): the designer's pick, else its first picture (kept ones come first).
    const mains = new Set<string>();
    for (const it of going) {
      const ids = [...keep.filter((id) => current.get(id)?.itemId === it.id), ...drafts.filter((f) => f.itemId === it.id).map((f) => f.id)];
      mains.add(ids.find((id) => args.mains?.includes(id)) ?? ids[0]);
    }
    // Drafts become this revision's pictures.
    await tx.update(requestFile).set({ scope: "mockup_rev", rev: nextRev, isMain: false })
      .where(inArray(requestFile.id, drafts.map((f) => f.id)));
    const mainDrafts = drafts.filter((f) => mains.has(f.id)).map((f) => f.id);
    if (mainDrafts.length) await tx.update(requestFile).set({ isMain: true }).where(inArray(requestFile.id, mainDrafts));
    // Kept pictures: the same stored file again, now also in this revision.
    if (keep.length) {
      await tx.insert(requestFile).values(keep.map((id) => current.get(id)!).map((f) => ({
        requestId: r.id, scope: "mockup_rev" as const, rev: nextRev, itemId: f.itemId, isMain: mains.has(f.id),
        provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: f.uploadedBy,
      })));
    }
    // The rows stay (chats say the pictures were replaced); the stored files are deleted after.
    if (gone.length) await tx.update(requestFile).set({ provider: REPLACED, key: "" }).where(inArray(requestFile.id, gone.map((f) => f.id)));
    for (const it of going) {
      await tx.update(requestItem).set({ stage: to, stageNote: "", stageNoteBy: null, reviewDept, baseRev: null })
        .where(and(eq(requestItem.id, it.id), eq(requestItem.stage, "designer")));
    }
    await syncStages(tx, r.id, nextRev);
    return { ok: true } as const;
  });
  if (res.ok && gone.length) after(() => deleteUnused(gone));
  if (res.ok && to === "admin") after(() => signal("admin"));
  if (res.ok && to === "incharge") ringTeam(toLabel, null);
  return res;
}

/** Deletes stored files no request file uses any more (a kept or forwarded picture shares the same file). */
async function deleteUnused(files: { provider: string; key: string }[]) {
  const keys = [...new Set(files.map((f) => f.key).filter(Boolean))];
  if (!keys.length) return;
  const used = new Set((await db().select({ key: requestFile.key }).from(requestFile).where(inArray(requestFile.key, keys))).map((x) => x.key));
  for (const f of files) {
    if (f.key && !used.has(f.key)) await storageFor(f.provider as ProviderName).delete(f.key).catch(() => {});
  }
}

/** History labels of each step an article takes (bells and chats follow these). */
/** The chat line when the last article is approved. A sample has no order from the customer (spec 020): J&S makes it. */
const doneText = (sample: boolean) => sample
  ? "Every article of the sample design is approved. We make your sample now."
  : "Every article is approved. You can place your order now.";

const STEP: Record<Reviewer, { ok: string; back: string; okKind: HistoryKind; backKind: HistoryKind }> = {
  incharge: { ok: "Approved by Incharge", back: "Sent back", okKind: "approved_by_incharge", backKind: "sent_back" },
  admin: { ok: "Sent to customer", back: "Sent back", okKind: "sent_to_customer", backKind: "sent_back" },
  customer: { ok: "Approved", back: "Customer requested changes", okKind: "customer_approved", backKind: "customer_changes" },
};

/**
 * Answers on one or more articles of an article-wise mockup (owner 2026-10-28: each article moves on its own): ✓ sends
 * each one step on, ↩ changes (with a note) one step back. `who` is the reviewer; Admin records a customer's phone
 * answer with who = "customer" and byAdmin. One transaction: the articles, a history row each (its pictures show with
 * it in the chat), and the request's holder and stages.
 */
export async function applyStageDecision(args: {
  code: string; itemIds: string[]; decision: "ok" | "changes"; note: string; who: Reviewer; actorId: string;
  byAdmin?: boolean; customerId?: string; replyTo?: string | null;
  /** The Incharge's department: the Filing Incharge answers only articles sent to them (owner 2026-11-03). */
  dept?: "mockup" | "filing";
  /** Admin's ↩ changes straight to a designer instead of the Incharge (owner 2026-11-03); the Incharge's ↩ to another
   *  designer than the one who made it, e.g. when that one is busy or away (owner 2026-11-04). */
  toDesigner?: string | null;
  /** A sample (spec 020, owner 2026-12-12): Admin approves the article's design without sending it to the customer. */
  approveNow?: boolean;
}): Promise<FlowResult> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await db().query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "mockup")) });
  if (!r || (args.customerId && r.customerId !== args.customerId)) return { ok: false, error: "Request not found." };
  if (args.approveNow && (!r.sample || args.who !== "admin" || args.decision !== "ok")) return { ok: false, error: NOTE_MSG.moved };
  if (!r.articleWise || !args.itemIds.length) return { ok: false, error: NOTE_MSG.moved };
  const items = await db().select().from(requestItem).where(eq(requestItem.requestId, r.id)).orderBy(requestItem.position);
  const files = await db().select().from(requestFile).where(and(eq(requestFile.requestId, r.id), eq(requestFile.scope, "mockup_rev")));
  // The customer answers what they were sent (owner 2026-11-05: after a reopen newer pictures may not be sent yet).
  const sentHist = args.who === "customer"
    ? await db().select({ itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, rev: requestHistory.rev }).from(requestHistory)
      .where(and(eq(requestHistory.requestId, r.id), eq(requestHistory.kind, "sent_to_customer")))
    : [];
  // Admin sending changes straight to a designer: any active designer (owner 2026-11-03).
  let direct: { id: string; name: string } | null = null;
  if (args.toDesigner) {
    if ((args.who !== "admin" && args.who !== "incharge") || args.decision !== "changes" || args.byAdmin) return { ok: false, error: NOTE_MSG.moved };
    const u = await db().query.user.findFirst({ where: eq(user.id, args.toDesigner) });
    if (!(u && u.kind === "staff" && u.status === "active" && !!u.department && u.roles.includes("designer"))) return { ok: false, error: "Choose an active designer." };
    direct = { id: u.id, name: u.name };
  }
  const plans: { item: (typeof items)[number]; to: Stage }[] = [];
  for (const id of new Set(args.itemIds)) {
    const item = items.find((i) => i.id === id);
    const plan = planStage(item?.stage ?? null, args.who, args.decision, args.note);
    if ("error" in plan) return { ok: false, error: items.length > 1 && item ? `${itemTitle(items, id)}: ${plan.error}` : plan.error };
    // Nothing to review before the designer made it (the first hand-over is Forward / Assign).
    if (!articlePictures(files, id, r.rev).length) return { ok: false, error: `${itemTitle(items, id)} has no pictures yet.` };
    // Changes asked are on their way to the designer: the old pictures can't be approved or sent again.
    if (args.decision === "ok" && passingBack(item!)) {
      return { ok: false, error: `${itemTitle(items, id)}: changes were asked on it. Send them on (↩) to get new pictures first.` };
    }
    if (args.who === "incharge" && args.dept === "filing" && item!.reviewDept !== "filing") return { ok: false, error: FLOW_MSG.notYours };
    plans.push({ item: item!, to: direct ? "designer" : args.approveNow ? "approved" : plan.to });
  }
  const note = args.note.trim();
  const fromLabel = args.byAdmin ? "Admin" : args.who === "customer" ? "Customer"
    : args.who === "incharge" && args.dept === "filing" ? inchargeLabel("filing") : STAGE_LABEL[args.who];

  let released = 0;
  const res = await withTx(async (tx) => {
    for (const { item, to } of plans) {
      // Only if it is still where the answer found it (two people at once).
      const sent = sentRevs(sentHist, item.id);
      const picRev = args.who === "customer" && sent.length ? Math.max(...sent) : articlePictures(files, item.id, r.rev)[0]?.rev ?? r.rev;
      const done = await tx.update(requestItem).set({
        stage: to,
        // A review answered (or sent back to the Incharge by Admin): the next review is the Mockup Incharge's again.
        reviewDept: null,
        ...(direct ? { designerId: direct.id } : {}),
        ...(args.decision === "changes"
          // Passed on without a note: the changes asked (e.g. the customer's) travel on to the designer.
          ? (!note && item.stageNoteBy ? {} : { stageNote: note, stageNoteBy: args.who, ...(args.who === "customer" ? { decisionRev: r.rev, changeNote: note } : {}) })
          : { stageNote: "", stageNoteBy: null, ...(to === "approved" ? { approvedRev: picRev, approvedBy: args.byAdmin || args.approveNow ? "admin" as const : "customer" as const } : {}) }),
      }).where(and(eq(requestItem.id, item.id), eq(requestItem.stage, item.stage!))).returning({ id: requestItem.id });
      if (!done.length) return { ok: false, error: `${itemTitle(items, item.id)} was already moved. Refresh to see where it is.` } as const;
      // Approved (also recorded by Admin): order parts waiting for this design start now (014).
      if (releases(item, { stage: to, approvedRev: to === "approved" ? picRev : null })) released += await releaseHeld(tx, item.id, args.actorId);
      const action = args.approveNow ? SAMPLE_DESIGN_APPROVED : args.decision === "ok" ? STEP[args.who].ok : STEP[args.who].back;
      await tx.insert(requestHistory).values(withKinds({
        requestId: r.id, itemId: item.id, rev: picRev, actorId: args.actorId, replyTo: args.replyTo ?? null,
        // Back to the designer: shows in that designer's chat with the Incharge.
        peerId: to === "designer" ? direct?.id ?? item.designerId ?? r.designerId : null,
        fromLabel, toLabel: direct ? `${MOCKUP_DESIGNER} · ${direct.name}` : STAGE_LABEL[to], note: args.decision === "changes" ? note : "",
        kind: args.approveNow ? "sample_design_approved" : args.decision === "ok" ? STEP[args.who].okKind : STEP[args.who].backKind, ...(args.byAdmin ? { data: { byAdmin: true } } : {}),
        action: args.byAdmin ? `${action} (recorded by Admin)` : action,
      }));
    }
    const custChanges = args.who === "customer" && args.decision === "changes";
    // Backs (owner 2026-10-28): each article the Incharge or Admin sends back for their own changes; passing on the
    // customer's changes is not one.
    const backs = args.who === "customer" || args.decision !== "changes" ? 0 : plans.filter((x) => !passingBack(x.item)).length;
    const counts = {
      ...(backs ? { backs: sql`${request.backs} + ${backs}` } : {}),
      ...(plans.some((p) => p.to === "client") ? { sentRev: r.rev } : {}),
      ...(custChanges ? { customerChanges: sql`${request.customerChanges} + 1` } : {}),
      ...(args.byAdmin ? { openMessage: false } : {}),
    };
    // Most answers (e.g. the Incharge's) change none of these; an empty update is an error in Drizzle.
    if (Object.keys(counts).length) await tx.update(request).set(counts).where(eq(request.id, r.id));
    const at = await syncStages(tx, r.id, r.rev);
    if (at === "done" && r.at !== "done") {
      await tx.insert(requestMessage).values({ requestId: r.id, from: "system", text: doneText(r.sample), authorId: args.actorId });
    }
    return { ok: true } as const;
  });
  if (!res.ok) return res;
  const tos = new Set(plans.map((p) => p.to));
  if (tos.has("admin") || args.who === "customer" || released) after(() => signal("admin"));
  if (tos.has("client") || ((args.byAdmin || args.approveNow) && tos.has("approved"))) after(() => signal(customerSignalId(r.customerId)));
  if (tos.has("incharge")) ringTeam(STAGE_LABEL.incharge, null);
  for (const id of new Set(plans.filter((x) => x.to === "designer").map((x) => direct?.id ?? x.item.designerId ?? r.designerId))) ringTeam(`${STAGE_LABEL.designer} · x`, id);
  return res;
}

/**
 * The customer's answer on one revision they were sent (owner 2026-11-04/05; rules in planCustomerOnRev): ✓ approves
 * the article with that Rev at any time (newer work stops; the designer's drafts stay), changes go to Admin when it
 * waits for them, or join the round in progress while it is being designed. One article; Admin's bell rings.
 */
export async function applyCustomerOnRev(args: {
  code: string; itemId: string; rev: number; decision: "ok" | "changes"; note: string; actorId: string; customerId: string;
  replyTo?: string | null;
}): Promise<FlowResult> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await db().query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "mockup")) });
  if (!r || r.customerId !== args.customerId || !r.articleWise) return { ok: false, error: "Request not found." };
  const item = await db().query.requestItem.findFirst({ where: and(eq(requestItem.id, args.itemId), eq(requestItem.requestId, r.id)) });
  if (!item) return { ok: false, error: "Request not found." };
  const history = await db().select({ itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, rev: requestHistory.rev })
    .from(requestHistory).where(and(eq(requestHistory.requestId, r.id), eq(requestHistory.itemId, item.id)));
  const plan = planCustomerOnRev(item, args.decision, args.rev, sentRevs(history, item.id), args.note);
  if ("error" in plan) return { ok: false, error: plan.error };
  const note = args.note.trim();
  const res = await withTx(async (tx) => {
    const set = plan.approve
      ? { stage: "approved" as const, approvedRev: plan.baseRev, approvedBy: "customer" as const, stageNote: "", stageNoteBy: null, baseRev: null, reviewDept: null }
      : plan.add
        // More changes while it is being designed: they travel with the article to whoever has it now.
        ? { stageNote: item.stageNote.trim() ? `${item.stageNote.trim()}\n\nCustomer: ${note}` : note, stageNoteBy: item.stageNoteBy ?? "customer", baseRev: plan.baseRev ?? item.baseRev }
        : { stage: plan.to, stageNote: note, stageNoteBy: "customer", baseRev: plan.baseRev, reviewDept: null, decisionRev: r.rev, changeNote: note };
    const done = await tx.update(requestItem).set(set)
      .where(and(eq(requestItem.id, item.id), eq(requestItem.stage, item.stage!))).returning({ id: requestItem.id });
    if (!done.length) return { ok: false, error: "This article was just moved. Refresh to see where it is." } as const;
    // Approved: order parts waiting for this design start now (014).
    if (plan.approve && releases(item, { stage: "approved", approvedRev: plan.baseRev })) await releaseHeld(tx, item.id, args.actorId);
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, itemId: item.id, actorId: args.actorId, replyTo: args.replyTo ?? null, fromLabel: "Customer",
      ...(plan.approve
        ? { rev: plan.baseRev, toLabel: STAGE_LABEL.approved, kind: "customer_approved" as const, action: "Approved", note: "" }
        : { rev: plan.logRev, baseRev: plan.baseRev, toLabel: STAGE_LABEL.admin, kind: "customer_changes" as const, action: "Customer requested changes", note }),
    }));
    // A new round of changes counts once (more changes in the same round don't).
    if (!plan.approve && !plan.add) await tx.update(request).set({ customerChanges: sql`${request.customerChanges} + 1` }).where(eq(request.id, r.id));
    const at = await syncStages(tx, r.id, r.rev);
    if (at === "done" && r.at !== "done") {
      await tx.insert(requestMessage).values({ requestId: r.id, from: "system", text: doneText(r.sample), authorId: args.actorId });
    }
    return { ok: true } as const;
  });
  if (!res.ok) return res;
  after(() => signal("admin"));
  // The designer working on it: their task is gone (approved) or has more to change.
  if (item.stage === "designer") ringTeam(`${STAGE_LABEL.designer} · x`, item.designerId ?? r.designerId);
  return res;
}

/** History actions of a change request on an approved article (owner 2026-11-05). */
const CHANGE_ACTION = { asked: "Change requested", accepted: "Change accepted", declined: "Change declined" } as const;

/**
 * The customer asks for a change on an approved article (owner 2026-11-05): approve another Rev they were sent, or
 * changes on one. The approval stays; the request waits in Admin's Inbox until Admin accepts or declines it.
 */
export async function requestArticleChange(args: {
  code: string; itemId: string; rev: number; kind: "approve" | "changes"; note: string; actorId: string; customerId: string;
}): Promise<FlowResult> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await db().query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "mockup")) });
  if (!r || r.customerId !== args.customerId || !r.articleWise) return { ok: false, error: "Request not found." };
  const item = await db().query.requestItem.findFirst({ where: and(eq(requestItem.id, args.itemId), eq(requestItem.requestId, r.id)) });
  if (!item) return { ok: false, error: "Request not found." };
  const history = await db().select({ itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, rev: requestHistory.rev })
    .from(requestHistory).where(and(eq(requestHistory.requestId, r.id), eq(requestHistory.itemId, item.id)));
  const plan = planChangeRequest(item, args.kind, args.rev, sentRevs(history, item.id), args.note);
  if ("error" in plan) return { ok: false, error: plan.error };
  const note = args.note.trim();
  const res = await withTx(async (tx) => {
    const done = await tx.update(requestItem).set({ changeReqRev: args.rev, changeReqKind: args.kind, changeReqNote: note })
      .where(and(eq(requestItem.id, item.id), eq(requestItem.stage, "approved"))).returning({ id: requestItem.id });
    if (!done.length) return { ok: false, error: "This article was just changed. Refresh to see it." } as const;
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, itemId: item.id, actorId: args.actorId, fromLabel: "Customer", toLabel: STAGE_LABEL.admin,
      // The kind is in the action, so the chats can say what was asked.
      kind: "change_requested", ...(args.kind === "approve" ? { data: { approve: true } } : {}),
      action: args.kind === "approve" ? `${CHANGE_ACTION.asked} (approve)` : CHANGE_ACTION.asked, rev: item.approvedRev ?? r.rev, baseRev: args.rev, note,
    }));
    return { ok: true } as const;
  });
  if (res.ok) after(() => signal("admin"));
  return res;
}

/**
 * Admin's decision on a change request (owner 2026-11-05). Accept: the other Rev is approved (orders made from the
 * article show its pictures), or the article goes to the Incharge with the changes on that Rev (the old approval stays
 * as the order's pictures until a new one). Decline: nothing changes; the customer gets the reason.
 */
export async function decideArticleChange(args: { code: string; itemId: string; accept: boolean; note: string; actorId: string }): Promise<FlowResult> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await db().query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "mockup")) });
  if (!r) return { ok: false, error: "Request not found." };
  const item = await db().query.requestItem.findFirst({ where: and(eq(requestItem.id, args.itemId), eq(requestItem.requestId, r.id)) });
  if (!item) return { ok: false, error: "Request not found." };
  const plan = planChangeDecision(item, args.accept, args.note);
  if ("error" in plan) return { ok: false, error: plan.error };
  const note = args.note.trim();
  const clear = { changeReqRev: null, changeReqKind: null, changeReqNote: "" };
  const rev = item.changeReqRev!;
  const res = await withTx(async (tx) => {
    const set = plan.set === "approve" ? { ...clear, approvedRev: rev, approvedBy: "customer" as const }
      : plan.set === "reopen"
        ? { ...clear, stage: "incharge" as const, reviewDept: null, stageNote: [item.changeReqNote, note].filter(Boolean).join("\n\n"), stageNoteBy: "customer", baseRev: rev }
        : clear;
    const done = await tx.update(requestItem).set(set)
      .where(and(eq(requestItem.id, item.id), eq(requestItem.stage, "approved"), eq(requestItem.changeReqRev, rev))).returning({ id: requestItem.id });
    if (!done.length) return { ok: false, error: "This change request was already answered. Refresh to see it." } as const;
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, itemId: item.id, actorId: args.actorId, fromLabel: "Admin", toLabel: "Customer",
      kind: plan.set === "decline" ? "change_declined" : "change_accepted", ...(plan.set === "approve" ? { data: { approved: true } } : {}),
      action: plan.set === "decline" ? CHANGE_ACTION.declined : plan.set === "approve" ? `${CHANGE_ACTION.accepted} (approved)` : CHANGE_ACTION.accepted, rev, baseRev: rev, note,
    }));
    if (plan.set === "reopen") {
      await tx.insert(requestHistory).values(withKinds({
        requestId: r.id, itemId: item.id, actorId: args.actorId, fromLabel: "Admin", toLabel: STAGE_LABEL.incharge,
        kind: "sent_back", action: "Sent back", rev, baseRev: rev, note: item.changeReqNote ? `Customer: ${item.changeReqNote}${note ? `\n\n${note}` : ""}` : note,
      }));
      await tx.update(request).set({ customerChanges: sql`${request.customerChanges} + 1` }).where(eq(request.id, r.id));
    }
    await syncStages(tx, r.id, r.rev);
    return { ok: true } as const;
  });
  if (!res.ok) return res;
  after(() => signal("admin"));
  after(() => signal(customerSignalId(r.customerId)));
  if (plan.set === "reopen") ringTeam(STAGE_LABEL.incharge, null);
  return res;
}

/**
 * Admin reopens an approved article for the customer (owner 2026-11-05), with or without their change request (e.g.
 * after a phone call): the article waits for the customer again, who can approve any Rev they were sent or ask for
 * changes. The old approval stays as the pictures of orders made from it until a new one.
 */
export async function reopenArticle(args: { code: string; itemId: string; note: string; actorId: string }): Promise<FlowResult> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await db().query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "mockup")) });
  if (!r || !r.articleWise) return { ok: false, error: "Request not found." };
  const item = await db().query.requestItem.findFirst({ where: and(eq(requestItem.id, args.itemId), eq(requestItem.requestId, r.id)) });
  if (!item || item.stage !== "approved") return { ok: false, error: "Only an approved article can be reopened." };
  const note = args.note.trim();
  // The customer asked for changes: they come to Admin as the customer's changes on that Rev (owner 2026-11-05), to send
  // on to the Incharge; otherwise the article goes back to the customer to choose again.
  const withChanges = item.changeReqKind === "changes" && item.changeReqRev !== null;
  const hist = withChanges
    ? await db().select({ itemId: requestHistory.itemId, action: requestHistory.action, kind: requestHistory.kind, data: requestHistory.data, rev: requestHistory.rev }).from(requestHistory)
      .where(and(eq(requestHistory.requestId, r.id), eq(requestHistory.itemId, item.id), eq(requestHistory.kind, "sent_to_customer")))
    : [];
  const last = lastSentRev(hist, item.id) ?? item.approvedRev ?? r.rev;
  const res = await withTx(async (tx) => {
    const clear = { changeReqRev: null, changeReqKind: null, changeReqNote: "", reviewDept: null };
    const done = await tx.update(requestItem).set(withChanges
      ? { ...clear, stage: "admin", stageNote: item.changeReqNote, stageNoteBy: "customer", baseRev: item.changeReqRev === last ? null : item.changeReqRev, decisionRev: r.rev, changeNote: item.changeReqNote }
      : { ...clear, stage: "client", stageNote: "", stageNoteBy: null, baseRev: null },
    ).where(and(eq(requestItem.id, item.id), eq(requestItem.stage, "approved"))).returning({ id: requestItem.id });
    if (!done.length) return { ok: false, error: "This article was just changed. Refresh to see it." } as const;
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, itemId: item.id, actorId: args.actorId, fromLabel: "Admin", toLabel: "Customer",
      kind: "reopened", data: { reopenFor: withChanges ? "changes" : "customer" }, action: withChanges ? REOPENED_CHANGES : REOPENED, rev: item.approvedRev ?? r.rev, baseRev: withChanges ? item.changeReqRev : item.approvedRev, note,
    }));
    if (withChanges) {
      // The customer's changes, logged on the Rev they last saw (the version count follows it).
      await tx.insert(requestHistory).values(withKinds({
        requestId: r.id, itemId: item.id, actorId: args.actorId, fromLabel: "Customer", toLabel: STAGE_LABEL.admin,
        kind: "customer_changes", action: "Customer requested changes", rev: last, baseRev: item.changeReqRev === last ? null : item.changeReqRev, note: item.changeReqNote,
      }));
      await tx.update(request).set({ customerChanges: sql`${request.customerChanges} + 1` }).where(eq(request.id, r.id));
    }
    await syncStages(tx, r.id, r.rev);
    return { ok: true } as const;
  });
  if (!res.ok) return res;
  after(() => signal("admin"));
  after(() => signal(customerSignalId(r.customerId)));
  return res;
}

/** History actions of Admin reopening an approved article: back to the customer, or with the customer's changes. */
const REOPENED = "Reopened for customer";
const REOPENED_CHANGES = "Reopened for changes";

/** Admin writes to the customer without moving the request (answers an open customer message), with optional files. */
export async function adminReply(
  requestId: string, authorId: string, text: string, rev: number, files: (DraftFile & { itemId?: string | null })[] = [], replyTo: string | null = null,
): Promise<FlowResult> {
  ringStaff(requestId); // Offline copies of the accounts this order shows to are saved again (after the response).
  if (!text.trim() && !files.length) return { ok: false, error: NOTE_MSG.reply };
  const customerId = await withTx(async (tx) => {
    const [msg] = await tx.insert(requestMessage).values({ requestId, from: "admin", text: text.trim(), authorId, replyTo }).returning({ id: requestMessage.id });
    if (files.length) {
      await tx.insert(requestFile).values(files.map((f) => ({
        requestId, scope: "reply" as const, messageId: msg.id, itemId: f.itemId ?? null, provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: authorId,
      })));
    }
    await tx.insert(requestHistory).values(withKinds({
      requestId, fromLabel: "Admin", toLabel: "Customer", kind: "replied_to_customer", action: "Replied to customer",
      note: text.trim() || `${files.length} file${files.length > 1 ? "s" : ""}`, rev, actorId: authorId,
    }));
    const [r] = await tx.update(request).set({ openMessage: false }).where(eq(request.id, requestId)).returning({ customerId: request.customerId });
    return r.customerId;
  });
  after(() => signal(customerSignalId(customerId)));
  ringAdmin();
  return { ok: true };
}

/**
 * A message in a staff chat (Admin ↔ Incharge, Incharge ↔ designer), with optional files. Never shown to customers.
 * A chat history row to the other side rings their bell.
 */
export async function staffMessage(args: {
  requestId: string; authorId: string; channel: "admin_incharge" | "incharge_designer" | "admin_designer" | "checker_incharge" | "checker_designer"; text: string; files: (DraftFile & { itemId?: string | null })[];
  /** The message this one replies to. */
  replyTo?: string | null;
  rev: number;
  /** The chat history row that rings the other side's bell, e.g. Mockup Incharge → Admin "Message from Incharge". */
  notify: { fromLabel: string; toLabel: string; kind: HistoryKind; action: string; designerId: string | null };
  /** Incharge ↔ designer chats of article-wise mockups: which designer's chat. */
  peerId?: string | null;
}): Promise<FlowResult> {
  ringStaff(args.requestId); // Offline copies of the accounts this order shows to are saved again (after the response).
  const text = args.text.trim();
  if (!text && !args.files.length) return { ok: false, error: "Write a message or attach a file." };
  // Incharge <-> designer: always saved with the designer, so a later designer gets a chat of their own (owner 2026-11-07).
  const peerOf = args.peerId ?? (args.channel === "incharge_designer" ? args.notify.designerId : null);
  await withTx(async (tx) => {
    const [msg] = await tx.insert(requestMessage).values({
      requestId: args.requestId, from: "internal", channel: args.channel, text, authorId: args.authorId, replyTo: args.replyTo ?? null,
      peerId: peerOf,
    }).returning({ id: requestMessage.id });
    if (args.files.length) {
      await tx.insert(requestFile).values(args.files.map((f) => ({
        requestId: args.requestId, scope: "reply" as const, messageId: msg.id, itemId: f.itemId ?? null,
        provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: args.authorId,
      })));
    }
    // Admin ↔ Incharge: the Incharge writing puts the request in Admin's Inbox; Admin answering takes it out.
    if (args.channel === "admin_incharge") {
      await tx.update(request).set({ inchargeMessage: args.notify.toLabel === "Admin" }).where(eq(request.id, args.requestId));
    }
    // The Admin or a designer writing puts the request in the Incharge's Inbox; the Incharge answering in that chat
    // takes that person off (each counted on their own).
    // Admin ↔ designer (owner 2026-11-05): the designer writing puts the request in Admin's Inbox; Admin answering takes them off.
    if (args.channel === "admin_designer" && args.peerId) {
      await tx.update(request).set({
        adminWaiting: args.notify.toLabel === "Admin"
          ? sql`array_append(array_remove(${request.adminWaiting}, ${args.peerId}), ${args.peerId})`
          : sql`array_remove(${request.adminWaiting}, ${args.peerId})`,
      }).where(eq(request.id, args.requestId));
    }
    const peer = args.channel === "incharge_designer" ? args.notify.designerId : args.channel === "admin_incharge" ? ADMIN_WAITING : null;
    if (peer) {
      await tx.update(request).set({
        designerWaiting: args.notify.action === DESIGNER_MESSAGE || args.notify.fromLabel === "Admin"
          ? sql`array_append(array_remove(${request.designerWaiting}, ${peer}), ${peer})`
          : sql`array_remove(${request.designerWaiting}, ${peer})`,
      }).where(eq(request.id, args.requestId));
    }
    await tx.insert(requestHistory).values(withKinds({
      requestId: args.requestId, fromLabel: args.notify.fromLabel, toLabel: args.notify.toLabel, kind: args.notify.kind, action: args.notify.action,
      note: text || `${args.files.length} file${args.files.length > 1 ? "s" : ""}`, rev: args.rev, actorId: args.authorId,
      peerId: peerOf,
    }));
  });
  if (reachesAdmin(args.notify.toLabel)) after(() => signal("admin"));
  ringTeam(args.notify.toLabel, args.notify.designerId);
  return { ok: true };
}

/**
 * Admin closes an open message without replying (e.g. it only said "ok"): the customer's (`customer`) or the
 * Incharge's (`incharge`). Nobody is told; it leaves Admin's Inbox.
 */
export async function markMessageHandled(requestId: string, authorId: string, rev: number, from: "customer" | "incharge" = "customer"): Promise<FlowResult> {
  ringStaff(requestId); // Offline copies of the accounts this order shows to are saved again (after the response).
  const flag = from === "customer" ? request.openMessage : request.inchargeMessage;
  const done = await withTx(async (tx) => {
    const closed = await tx.update(request).set(from === "customer" ? { openMessage: false } : { inchargeMessage: false })
      .where(and(eq(request.id, requestId), eq(flag, true))).returning({ id: request.id });
    if (closed.length) {
      await tx.insert(requestHistory).values(withKinds({ requestId, fromLabel: "Admin", toLabel: "Handled", kind: "chat_handled", action: CHAT_HANDLED, rev, actorId: authorId }));
    }
    return closed.length > 0;
  });
  if (done) after(() => signal("admin"));
  return { ok: true };
}

/** In `request.designerWaiting`: the Admin wrote to the Incharge. */
const ADMIN_WAITING = "admin";

/**
 * The Incharge closes the Admin's or a designer's message without replying (it only said "ok"); the request leaves
 * the Incharge's Inbox when nobody else is waiting. Nobody is told.
 */
export async function markDesignerHandled(requestId: string, authorId: string, rev: number, designerId: string, fromLabel: string): Promise<FlowResult> {
  ringStaff(requestId); // Offline copies of the accounts this order shows to are saved again (after the response).
  await withTx(async (tx) => {
    const closed = await tx.update(request).set({ designerWaiting: sql`array_remove(${request.designerWaiting}, ${designerId})` })
      .where(and(eq(request.id, requestId), sql`${designerId} = any(${request.designerWaiting})`)).returning({ id: request.id });
    if (closed.length) {
      await tx.insert(requestHistory).values(withKinds({ requestId, fromLabel, toLabel: "Handled", kind: "chat_handled", action: CHAT_HANDLED, rev, actorId: authorId, peerId: designerId === ADMIN_WAITING ? null : designerId }));
    }
  });
  return { ok: true };
}

/** Admin closes a designer's message in their Admin ↔ designer chat without replying; nobody is told. */
export async function markAdminWaitingHandled(requestId: string, authorId: string, rev: number, designerId: string): Promise<FlowResult> {
  ringStaff(requestId); // Offline copies of the accounts this order shows to are saved again (after the response).
  const done = await withTx(async (tx) => {
    const closed = await tx.update(request).set({ adminWaiting: sql`array_remove(${request.adminWaiting}, ${designerId})` })
      .where(and(eq(request.id, requestId), sql`${designerId} = any(${request.adminWaiting})`)).returning({ id: request.id });
    if (closed.length) {
      await tx.insert(requestHistory).values(withKinds({ requestId, fromLabel: "Admin", toLabel: "Handled", kind: "chat_handled", action: CHAT_HANDLED, rev, actorId: authorId, peerId: designerId }));
    }
    return closed.length > 0;
  });
  if (done) after(() => signal("admin"));
  return { ok: true };
}

/** Active Mockup Designers (incl. Incharge + Designer users of Mockup), for the Assign list. */
export async function mockupDesigners() {
  return db().select({ id: user.id, name: user.name, roles: user.roles, dept: user.department }).from(user)
    .where(and(eq(user.kind, "staff"), eq(user.status, "active"), eq(user.department, "mockup"), sql`'designer'::role = any(${user.roles})`))
    .orderBy(user.name);
}

/** For an add-on: the previous dispatched order (same customer, same mockups) whose production print files can be reused. */
type AddonOf = { id: string; customerId: string; parentCodes: string[]; kind: "new" | "addon" | null; groupCode?: string | null };

/**
 * The earlier order an add-on repeats (owner 2026-11-17: its number shown like a mockup's, and what Printing and
 * Transfer chose then): the customer's newest finished order from the same mockup that was printed, and for a part
 * (014) one that made this same article.
 */
export async function previousOrder(r: AddonOf) {
  if (r.kind !== "addon" || !r.parentCodes.length) return null;
  const prev = await db().select({ id: request.id, code: request.code, sentRev: request.sentRev, parents: request.parentCodes, at: request.submittedAt, machine: request.machine })
    .from(request).where(and(eq(request.customerId, r.customerId), eq(request.type, "order"),
      // Dispatched, or partly (owner 2026-11-17: an add-on can come after half of an order went).
      sql`(${request.at} = 'done' or exists (select 1 from shipment_item si where si.request_id = "request"."id"))`))
    .orderBy(sql`${request.submittedAt} desc`);
  // A part (014) is one article: reuse only an earlier order that printed that same article, not another article of
  // the same MR (its files would be the wrong design).
  const mine = r.groupCode
    ? (await db().select({ src: requestItem.sourceItemId }).from(requestItem).where(eq(requestItem.requestId, r.id))).flatMap((x) => (x.src ? [x.src] : []))
    : [];
  const made = mine.length && prev.length
    ? new Set((await db().select({ requestId: requestItem.requestId }).from(requestItem)
      .where(and(inArray(requestItem.requestId, prev.map((o) => o.id)), inArray(requestItem.sourceItemId, mine)))).map((x) => x.requestId))
    : null;
  return prev.find((o) => o.parents.some((p) => r.parentCodes.includes(p)) && o.sentRev && (!made || made.has(o.id))) ?? null;
}

export async function reuseSource(r: AddonOf) {
  const hit = await previousOrder(r);
  if (!hit) return null;
  const files = await db().select().from(requestFile)
    .where(and(eq(requestFile.requestId, hit.id), eq(requestFile.scope, "print_rev"), eq(requestFile.rev, hit.sentRev!)));
  return files.length ? { code: hit.code, files } : null;
}

/** Folder for a filing designer revision inside the request's storage prefix. */
export const printFolder = (rev: number) => `print-files/rev-${rev}`;

/**
 * Applies one order (filing) action (spec 006). Same guarantees as mockups: allowed for this actor and state, moves
 * only if nobody moved it meanwhile, history every move; production moves store routes and the revision sent.
 */
export async function applyOrderAction(args: {
  code: string; action: OrderAction; actor: Actor; actorId: string;
  note: string; designerId?: string | null; files?: DraftFile[]; routes?: Record<string, Route>;
  /** The chat message this move answers. */
  replyTo?: string | null;
  /** Forward: Admin's choice "Test print needed" (default yes; spec 012). */
  testPrint?: boolean;
  /** Test print: Printing (default) or straight to Cutting (owner 2026-11-06). */
  stage?: "printing" | "cutting";
  /** Test print photos: the main picture (a draft id), shown first like a mockup's (owner 2026-11-06). */
  mains?: string[];
  /** Submit: "checker" (default), "incharge", or the user id of a filing team member who checks (owner 2026-11-07). */
  checkTo?: string | null;
  /** Submit: the print machine (owner 2026-11-11). */
  machine?: string | null;
  /** Admin's first Assign: the deadline date YYYY-MM-DD (owner 2026-11-11). */
  deadline?: string | null;
  /** Admin sending test print photos back: Camera, the designer or the Incharge (owner 2026-11-11). */
  backTo?: TpBackTo | null;
}): Promise<FlowResult> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await db().query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "order")) });
  if (!r) return { ok: false, error: "Request not found." };
  // The machine on Submit (owner 2026-11-20: required for a full order, the job sheet prints it; a test print's is the
  // Incharge's). The Checker or the Filing Incharge can still change it later.
  if (args.action === "submit" && args.machine && !isMachine(args.machine, await activeMachineNames())) return { ok: false, error: ORDER_NOTE_MSG.machine };
  if (args.action === "submit" && !inTestPrint(r.testPrint) && !(args.machine || r.machine)) return { ok: false, error: ORDER_NOTE_MSG.machine };
  // The Incharge's hand-over to Printing needs one (owner 2026-11-12): the order's, or the one chosen now.
  const machineNow = needsMachine(args.action, args) ? (args.machine || r.machine) : null;
  if (needsMachine(args.action, args) && (!machineNow || (args.machine && !isMachine(args.machine, await activeMachineNames())))) return { ok: false, error: ORDER_NOTE_MSG.machine };
  const firstAssign = args.action === "forward" && !r.started;
  // A test print goes now without a deadline (owner 2026-11-16); Admin sets it later for the full order.
  const testFirst = firstAssign && args.testPrint !== false && r.kind !== "addon";
  // The approved test print sent on for all sizes: the order's deadline now (owner 2026-11-16).
  const afterTp = args.action === "forward" && r.started && r.at === "admin" && r.testPrint === "approved";
  // A sample has no deadline (owner 2026-12-12): it goes as soon as possible.
  const setDate = !r.sample && ((firstAssign && !testFirst) || afterTp);
  if (setDate && !deadlineOk(args.deadline)) return { ok: false, error: ORDER_NOTE_MSG.deadline };
  if (r.at === "hold" || r.at === "cancelled") return { ok: false, error: r.at === "hold" ? HOLD_MSG : "This article is cancelled." };
  // Spec 016: a whole-order confirmation stops the designer's Submit until it is answered.
  if (args.action === "submit" && await openWholeIn(db(), r.id)) return { ok: false, error: CF_MSG.locked };
  const reuse = await reuseSource(r);
  const state = { at: r.at, pendingRev: r.pendingRev, designerId: r.designerId, rev: r.rev, kind: r.kind, canReuse: !!reuse, testPrint: r.testPrint, checkerId: r.checkerId };
  if (!allowedOrderActions(args.actor, state).includes(args.action)) return { ok: false, error: ORDER_NOTE_MSG.moved };
  // Someone of the filing team checks instead of the Checker (owner 2026-11-07): active, filing, not the designer.
  let checkTo: CheckTo | undefined;
  if (args.action === "submit" && args.checkTo && args.checkTo !== "checker") {
    if (args.checkTo === "incharge") checkTo = "incharge";
    else {
      const c = await db().query.user.findFirst({ where: eq(user.id, args.checkTo) });
      const ok = c && c.id !== args.actorId && c.kind === "staff" && c.status === "active" && c.department === "filing"
        && (c.roles.includes("designer") || c.roles.includes("checker") || c.roles.includes("incharge"));
      if (!ok) return { ok: false, error: "Choose someone of the filing team to check it." };
      checkTo = c.roles.includes("checker") ? "checker" : { id: c.id, name: c.name };
    }
  }

  const items = await db().select({ id: requestItem.id, categoryName: requestItem.categoryName }).from(requestItem).where(eq(requestItem.requestId, r.id));
  const designerName = r.designerId ? (await db().query.user.findFirst({ where: eq(user.id, r.designerId) }))?.name : null;
  let newDesigner: string | null = null;
  if ((args.action === "assign" || args.action === "forward" || args.action === "back") && args.designerId) {
    const d = await db().query.user.findFirst({ where: eq(user.id, args.designerId) });
    const ok = d && d.kind === "staff" && d.status === "active" && d.department === "filing" && d.roles.includes("designer");
    if (!ok) return { ok: false, error: "Choose an active Filing Designer." };
    newDesigner = d.name;
  }

  const files = args.files ?? [];
  const nextRev = r.rev + 1;
  if (files.length) {
    const c = await db().query.customer.findFirst({ where: eq(customer.id, r.customerId) });
    const prefix = `${requestKeyPrefix(c!.folderSlug, r.id)}${args.action === "submit" ? printFolder(nextRev) : "replies"}/`;
    // Print files on the office server (owner 2026-11-07): inside this order's own folder there.
    const [who] = r.designerId ? await db().select({ name: user.name }).from(user).where(eq(user.id, r.designerId)) : [];
    // In print-files, or a test print's own folder (owner 2026-11-11: test-print-rev-n).
    const sharePrefix = `${[PORTAL_DIR, ...shareFolder({ department: "filing", designer: who?.name ?? "Designer", customer: c!.clubName, code: r.code, title: r.title })].join("/")}/`;
    const inPrintDir = (key: string) => key.startsWith(sharePrefix) && isPrintDir(key.slice(sharePrefix.length).split("/")[0]);
    const mine = (f: { provider: string; key: string }) => (f.provider === "share" ? inPrintDir(f.key) : f.key.startsWith(prefix));
    if (files.some((f) => !mine(f))) return { ok: false, error: "A file does not belong to this request. Upload it again." };
  }

  // Test print photos are the TP Rev's pictures (owner 2026-11-06): stored like a mockup revision's, for the customer.
  const tpPhotos = args.action === "tp_photos";
  // The customer's changes on a test print answer the TP Rev they were sent (owner 2026-11-06).
  const tpSent = args.action === "c_changes"
    ? await db().query.requestHistory.findFirst({ where: and(eq(requestHistory.requestId, r.id), eq(requestHistory.kind, "tp_sent_to_customer")), orderBy: desc(requestHistory.at) })
    : null;
  const tpAsked = args.action === "c_changes" ? (await db().select({ n: sql<number>`count(*)::int` }).from(requestHistory)
    .where(and(eq(requestHistory.requestId, r.id), eq(requestHistory.kind, "customer_changes"))))[0].n + 1 : undefined;
  if (tpPhotos && !files.length) return { ok: false, error: "Attach photos of the printed sample first." };
  const tpRev = tpPhotos ? (await db().select({ n: sql<number>`count(*)::int` }).from(requestHistory)
    .where(and(eq(requestHistory.requestId, r.id), eq(requestHistory.kind, "customer_changes"))))[0].n + 1 : null;
  const main = tpPhotos ? (files.find((f) => args.mains?.includes(f.id)) ?? files[0]).id : null;
  const move = planOrderMove(args.action, state, { note: args.note, designerId: args.designerId, files: files.length, routes: args.routes, items, stage: args.stage, tpRev: tpAsked, checkTo, backTo: args.backTo ?? undefined },
    { designer: designerName, newDesigner, reuseFrom: reuse?.code });
  if ("error" in move) return { ok: false, error: move.error };

  const rev = move.revBump ? nextRev : args.action === "reuse" ? 1 : r.rev;
  const res = await withTx(async (tx) => {
    // Locked first, the same way raising a confirmation locks it, so a confirmation asked at the same moment waits.
    if (args.action === "submit") {
      await tx.select({ id: request.id }).from(request).where(eq(request.id, r.id)).for("update");
      if (await openWholeIn(tx, r.id)) return { ok: false, error: CF_MSG.locked };
    }
    const moved = await tx.update(request).set({
      at: move.to, rev,
      backs: sql`${request.backs} + ${move.backs}`,
      started: move.start ? true : r.started,
      designerId: move.setDesigner ?? r.designerId,
      checkerId: move.setChecker === undefined ? r.checkerId : move.setChecker,
      pendingRev: move.revBump ? nextRev : move.clearPending ? null : r.pendingRev,
      sentRev: move.sendRev ?? r.sentRev,
      // Test print stage (spec 012): Admin's choice on the first forward; reused files never need one. Only a new
      // design's first order can be test printed (owner 2026-11-06); an add-on goes as a full order.
      testPrint: args.action === "forward" && !r.started ? (args.testPrint === false || r.kind === "addon" || r.sample ? "none" : "needed")
        : args.action === "reuse" ? "none" : move.testPrint ?? r.testPrint,
      ...(args.action === "admin_approve" ? { openMessage: false } : {}),
      ...(args.action === "submit" && args.machine ? { machine: args.machine } : {}),
      ...(machineNow && args.machine ? { machine: args.machine } : {}),
      ...(setDate ? { neededBy: args.deadline } : {}),
    }).where(and(
      eq(request.id, r.id), eq(request.at, r.at), eq(request.rev, r.rev),
      r.pendingRev === null ? isNull(request.pendingRev) : eq(request.pendingRev, r.pendingRev),
    )).returning({ id: request.id });
    if (moved.length === 0) return { ok: false, error: ORDER_NOTE_MSG.moved };
    // Admin sent the test print photos back (owner 2026-11-11): this round's photos go, so the new ones don't mix in.
    // The Filing Incharge sending Camera's photos back (owner 2026-11-16) too.
    if (args.action === "back" && (r.at === "admin" || r.at === "incharge") && r.testPrint === "ready") {
      const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(requestHistory)
        .where(and(eq(requestHistory.requestId, r.id), eq(requestHistory.kind, "customer_changes")));
      await tx.delete(requestFile).where(and(eq(requestFile.requestId, r.id), eq(requestFile.scope, "tp_photo"), eq(requestFile.rev, n + 1)));
    }

    if (move.routes) {
      for (const [itemId, route] of Object.entries(move.routes)) {
        await tx.update(requestItem).set({ route }).where(and(eq(requestItem.id, itemId), eq(requestItem.requestId, r.id)));
      }
    }
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, fromLabel: move.fromLabel, toLabel: move.toLabel,
      kind: move.kind, ...(move.revBump ? { data: { rev: nextRev } } : {}),
      // A full order has no Rev (owner 2026-11-20): "Submitted print files"; a test print keeps "Submitted Rev n".
      action: move.revBump ? (inTestPrint(r.testPrint) ? `Submitted Rev ${nextRev}` : SUBMITTED_PRINT_FILES) : move.action, note: move.note, rev, actorId: args.actorId,
      replyTo: args.replyTo ?? null,
      // Admin -> designer straight: the note shows in their Admin <-> designer chat. Incharge <-> designer moves go in
      // that designer's own chat (owner 2026-11-07: each Filing Designer's chat apart).
      // Sent to someone of the team to check (owner 2026-11-07): the row is theirs (their bell).
      peerId: move.setChecker ? move.setChecker : args.action === "forward" && move.setDesigner ? move.setDesigner
        : moveChannel(move.fromLabel, move.toLabel) === "incharge_designer" ? move.setDesigner ?? r.designerId : null,
    }));
    // A message goes in first so the files sent with it (a customer reply) belong to it.
    const [msg] = move.message
      ? await tx.insert(requestMessage).values({ requestId: r.id, from: move.message.from, text: move.message.text, authorId: args.actorId,
        replyTo: tpSent && move.message.from === "customer" ? `move:${tpSent.id}` : null })
        .returning({ id: requestMessage.id })
      : [];
    // The designer's print files saved as they copied them (owner 2026-11-20) are now the order's files.
    if (move.revBump) await tx.delete(requestFile).where(and(eq(requestFile.requestId, r.id), eq(requestFile.scope, "print_draft")));
    if (files.length) {
      await tx.insert(requestFile).values(files.map((f) => ({
        requestId: r.id, scope: move.revBump ? ("print_rev" as const) : tpPhotos ? ("tp_photo" as const) : ("reply" as const),
        rev: move.revBump ? nextRev : tpRev,
        messageId: move.revBump || tpPhotos ? null : msg?.id ?? null,
        itemId: tpPhotos ? items[0]?.id ?? null : null, isMain: tpPhotos && f.id === main,
        // A print file's part on the artwork, and whether Printing downloads it (owner 2026-11-16).
        part: f.part ?? null, noPrint: !!f.noPrint, shareRoot: f.provider === "share" ? f.shareRoot ?? null : null,
        provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: args.actorId,
      })));
    }
    if (args.action === "reuse" && reuse) {
      // Same stored files, recorded as this order's Rev 1 print files.
      await tx.insert(requestFile).values(reuse.files.map((f) => ({
        requestId: r.id, scope: "print_rev" as const, rev: 1, provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: args.actorId,
      })));
    }
    return { ok: true } as const;
  });
  if (res.ok && reachesAdmin(move.toLabel)) after(() => signal("admin"));
  if (res.ok && reachesCustomer(move.toLabel)) after(() => signal(customerSignalId(r.customerId)));
  if (res.ok) ringTeam(move.toLabel, move.setChecker ?? move.setDesigner ?? r.designerId);
  return res;
}

/** Active Filing Designers (incl. Incharge + Designer users of Filing), for the Assign list. */
/**
 * Every active designer, mockup ones first (owner 2026-11-03: an article-wise mockup can also go to a filing designer).
 */
export async function allDesigners() {
  return db().select({ id: user.id, name: user.name, roles: user.roles, dept: user.department }).from(user)
    .where(and(eq(user.kind, "staff"), eq(user.status, "active"), sql`'designer'::role = any(${user.roles})`))
    .orderBy(sql`${user.department} = 'mockup' desc`, user.name);
}

/**
 * The filing team a designer can send their files to for checking (owner 2026-11-07): Filing Checkers, Filing
 * Designers and the Filing Incharge (active).
 */
export async function filingTeam() {
  return db().select({ id: user.id, name: user.name, roles: user.roles }).from(user)
    .where(and(eq(user.kind, "staff"), eq(user.status, "active"), eq(user.department, "filing")))
    .orderBy(user.name);
}

export async function filingDesigners() {
  return db().select({ id: user.id, name: user.name, roles: user.roles, dept: user.department }).from(user)
    .where(and(eq(user.kind, "staff"), eq(user.status, "active"), eq(user.department, "filing"), sql`'designer'::role = any(${user.roles})`))
    .orderBy(user.name);
}

/**
 * A production user completes their stage (spec 007): only the user of that stage, only if nobody moved the order
 * meanwhile; Packing only when no shortfall is open. History "<Stage> completed"; shortfalls waiting at the new stage merge.
 */
/** Spec 019: a write that ran inside a caller's transaction, with what to do once that transaction has committed. */
export type InTx = FlowResult & { effects?: () => void };

type CompleteStageArgs = {
  code: string; role: string; actorId: string; note: string; print?: PrintRunInput;
  /** Transfer's form (owner 2026-11-12). */
  transfer?: { shrinked: boolean; tpChecked: boolean; temperature: string; speed: string; machine: string };
};

export async function completeStage(args: CompleteStageArgs): Promise<FlowResult> {
  // Spec 019: the work itself runs in `completeStageIn`, so a device's sync group can run several in one transaction;
  // here (online) it is one transaction of its own, exactly as before.
  const res = await withTx((tx) => completeStageIn(tx, args));
  if (res.ok) res.effects?.();
  return res.ok ? { ok: true } : { ok: false, error: res.error };
}

/** `completeStage` inside the caller's transaction; notifications and later work are returned as `effects`. */
export async function completeStageIn(tx: Tx, args: CompleteStageArgs): Promise<InTx> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await tx.query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "order")) });
  if (!r) return { ok: false, error: "Request not found." };
  if (r.at === "hold") return { ok: false, error: HOLD_MSG };
  // Packed orders go on to Shipment from Shipment's own plan (owner 2026-11-17), not from Packing.
  if (!sendsOnItself(r.at)) return { ok: false, error: "Packed: Shipment adds it to a shipment." };
  // Printing says what it printed on (owner 2026-11-12) before the order goes to Transfer.
  if (r.at === "printing" && args.role === "printing" && !args.print) return { ok: false, error: "Fill in the printing details." };
  if (r.at === "transfer" && args.role === "transfer" && !args.transfer) return { ok: false, error: "Fill in the transfer details." };
  // A test print finishing Cutting goes back to the Filing Incharge for photos instead of on to Stitching (spec 012).
  const back = testPrintReturn(r.at, r.testPrint);
  const planned = back && args.role === r.at ? back : planComplete(args.role, r.at, await openShortfallCount(r.id, tx));
  if ("error" in planned) return { ok: false, error: planned.error };
  const move = planned;
  // An order's parts are dispatched together (014, owner 2026-11-06): a packed part waits for the others.
  // An order's parts go on together (014; owner 2026-11-12): Packed waits for the others and sends them all to
  // Shipment; Shipment dispatches the parts there together.
  if (r.at === "packing" && r.groupCode) return packPartIn(tx, r, args.actorId, args.note);
  if (r.at === "shipment" && r.groupCode && move.to === "done") return shipGroupIn(tx, r, args.actorId, args.note);
  const moved = await tx.update(request).set({ at: move.to, ...(back ? { testPrint: back.testPrint } : {}) })
    .where(and(eq(request.id, r.id), eq(request.at, r.at))).returning({ id: request.id });
  if (moved.length === 0) return { ok: false, error: ORDER_NOTE_MSG.moved };
  await tx.insert(requestHistory).values(withKinds({
    requestId: r.id, fromLabel: move.fromLabel, toLabel: move.toLabel, kind: move.kind, ...("data" in move ? { data: move.data } : {}), action: move.action, rev: r.rev, actorId: args.actorId,
    note: [args.print ? printRunText({ ...args.print, printSize: args.print.printSize || null }) : "", args.transfer ? transferRunText({ ...args.transfer, testPrint: inTestPrint(r.testPrint) }) : "", args.note.trim()].filter(Boolean).join("\n"),
  }));
  if (args.print && r.at === "printing") {
    await tx.insert(schema.printRun).values({ requestId: r.id, ...args.print, printSize: args.print.printSize || null,
      testPrint: r.testPrint !== "none" && r.testPrint !== "approved", actorId: args.actorId });
  }
  if (args.transfer && r.at === "transfer") {
    await tx.insert(schema.transferRun).values({ requestId: r.id, ...args.transfer, testPrint: r.testPrint !== "none" && r.testPrint !== "approved", actorId: args.actorId });
  }
  // The Filing Incharge sees the sample at the same time as Camera (owner 2026-11-11): a row for their bell.
  if (back) {
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, fromLabel: "Cutting", toLabel: "Filing Incharge", kind: "tp_at_camera", action: TP_AT_CAMERA, note: "", rev: r.rev, actorId: args.actorId,
    }));
  }
  await mergeArrivals(tx, r.id, args.actorId);
  return {
    ok: true,
    effects: () => {
      // Spec 018: through Printing / Transfer / Cutting, its sizes are copied and its paper / fabric saved.
      if (LOCK_STAGES.includes(r.at)) lockLater(r.id);
      if (reachesAdmin(move.toLabel)) after(() => signal("admin"));
      if (reachesCustomer(move.toLabel)) after(() => signal(customerSignalId(r.customerId)));
      ringTeam(move.toLabel, r.designerId);
      if (back) ringTeam("Filing Incharge", null);
    },
  };
}

/** History of a packed part waiting for the order's other parts (014). */
const PACKED_WAITING = "Packed · waiting for the other parts";

/**
 * Packed finishes one part of an order (014). Until every part is packed it stays at Packed, marked packed; the last
 * one sends them all to Shipment together (owner 2026-11-12), each with its own row.
 */
async function packPartIn(tx: Tx, r: typeof request.$inferSelect, actorId: string, note: string): Promise<InTx> {
  ringStaff(r.id); // Offline copies of the accounts this order shows to are saved again (after the response).
  if (r.packedAt) return { ok: false, error: "Already packed. It goes to Shipment with the order's other articles." };
  const done = await tx.update(request).set({ packedAt: new Date() })
    .where(and(eq(request.id, r.id), eq(request.at, "packing"), isNull(request.packedAt))).returning({ id: request.id });
  if (!done.length) return { ok: false, error: ORDER_NOTE_MSG.moved };
  const parts = await tx.select({ id: request.id, at: request.at, packedAt: request.packedAt, rev: request.rev })
    .from(request).where(eq(request.groupCode, r.groupCode!));
  if (!canDispatchGroup(parts)) {
    await tx.insert(requestHistory).values(withKinds({ requestId: r.id, fromLabel: "Packed", toLabel: "Packed", kind: "packed_waiting", action: PACKED_WAITING, note: note.trim(), rev: r.rev, actorId }));
    return { ok: true };
  }
  const go = parts.filter((p) => p.at === "packing" && p.packedAt);
  await tx.update(request).set({ at: "shipment", packedAt: null }).where(inArray(request.id, go.map((p) => p.id)));
  await tx.insert(requestHistory).values(withKinds(go.map((p) => ({
    requestId: p.id, fromLabel: "Packed", toLabel: "Shipment", kind: "stage_completed" as const, data: { stage: "packing" }, action: "Packed completed", note: p.id === r.id ? note.trim() : "", rev: p.rev, actorId,
  }))));
  return { ok: true };
}

/** Shipment dispatches an order's parts together (owner 2026-11-12): every part at Shipment, each with a "Dispatched" row. */
async function shipGroupIn(tx: Tx, r: typeof request.$inferSelect, actorId: string, note: string): Promise<InTx> {
  ringStaff(r.id); // Offline copies of the accounts this order shows to are saved again (after the response).
  const go = await tx.update(request).set({ at: "done" })
    .where(and(eq(request.groupCode, r.groupCode!), eq(request.at, "shipment"))).returning({ id: request.id, rev: request.rev });
  if (!go.some((p) => p.id === r.id)) return { ok: false, error: ORDER_NOTE_MSG.moved };
  await tx.insert(requestHistory).values(withKinds(go.map((p) => ({
    requestId: p.id, fromLabel: "Shipment", toLabel: "Dispatched", kind: "stage_completed" as const, data: { stage: "shipment" }, action: "Shipment completed", note: p.id === r.id ? note.trim() : "", rev: p.rev, actorId,
  }))));
  return { ok: true, effects: () => { after(() => signal(customerSignalId(r.customerId))); ringAdmin(); } };
}

/**
 * Admin sends an order's packed parts to Shipment now, without waiting for the rest (014; note required; owner
 * 2026-11-12: Shipment dispatches). The other parts go on when packed.
 */
export async function dispatchPackedParts(args: { groupCode: string; note: string; actorId: string }): Promise<FlowResult> {
  ringStaff(args.groupCode); // Offline copies of the accounts this order shows to are saved again (after the response).
  const note = args.note.trim();
  if (!note) return { ok: false, error: "Write why these articles go early." };
  const res = await withTx(async (tx) => {
    const go = await tx.update(request).set({ at: "shipment", packedAt: null })
      .where(and(eq(request.groupCode, args.groupCode), eq(request.at, "packing"), sql`${request.packedAt} is not null`))
      .returning({ id: request.id, rev: request.rev, customerId: request.customerId });
    if (!go.length) return { ok: false, error: "No packed articles to send." } as const;
    await tx.insert(requestHistory).values(withKinds(go.map((p) => ({
      requestId: p.id, fromLabel: "Admin", toLabel: "Shipment", kind: "sent_to_shipment_early" as const, action: "Sent to Shipment early by Admin", note, rev: p.rev, actorId: args.actorId,
    }))));
    return { ok: true, customerId: go[0].customerId } as const;
  });
  if (!res.ok) return res;
  after(() => signal(customerSignalId(res.customerId)));
  ringAdmin();
  return { ok: true };
}

/**
 * Admin cancels a held order part (014, owner 2026-11-06), e.g. the customer never approves its design. A note is
 * required; only a part still on hold; the order's other parts are not touched. The customer sees "Cancelled".
 */
export async function cancelHeldPart(args: { code: string; note: string; actorId: string; role: string }): Promise<FlowResult> {
  ringStaff(args.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const note = args.note.trim();
  if (!note) return { ok: false, error: "Write why this article is cancelled." };
  const r = await db().query.request.findFirst({ where: and(eq(request.code, args.code), eq(request.type, "order")) });
  if (!r) return { ok: false, error: "Request not found." };
  if (!canCancelPart(r.at, args.role)) return { ok: false, error: "Only an article on hold can be cancelled, by Admin." };
  const res = await withTx(async (tx) => {
    const done = await tx.update(request).set({ at: "cancelled", holdItemId: null })
      .where(and(eq(request.id, r.id), eq(request.at, "hold"))).returning({ id: request.id });
    if (!done.length) return { ok: false, error: "This article was just changed. Refresh to see it." } as const;
    await tx.insert(requestHistory).values(withKinds({ requestId: r.id, fromLabel: "Admin", toLabel: "Customer", kind: "cancelled", action: CANCELLED_ACTION, note, actorId: args.actorId, rev: r.rev }));
    return { ok: true } as const;
  });
  if (res.ok) { after(() => signal(customerSignalId(r.customerId))); ringAdmin(); }
  return res;
}

/**
 * The article `itemId` was just approved: every order part waiting on hold for it (014) is released to Admin like a
 * new order, in the same transaction as the approval. Admin's bell: "OR-n-k · design approved, ready to start".
 * Returns how many parts were released (the caller rings Admin after the commit).
 */
async function releaseHeld(tx: Tx, itemId: string, actorId: string): Promise<number> {
  const parts = await tx.update(request).set({ at: "admin", holdItemId: null })
    .where(and(eq(request.holdItemId, itemId), eq(request.at, "hold"))).returning({ id: request.id, rev: request.rev });
  // By id: once released they no longer point at the article.
  ringStaff(parts.map((p) => p.id));
  if (parts.length) {
    await tx.insert(requestHistory).values(withKinds(parts.map((p) => ({
      requestId: p.id, fromLabel: "Customer", toLabel: "Admin", kind: "released" as const, action: RELEASED_ACTION, note: "", actorId, rev: p.rev,
    }))));
  }
  return parts.length;
}

// ── Test print after approval (owner 2026-11-06), like a mockup ─────────────────────────────────────────────────────

const orderOf = (code: string, customerId?: string) => db().query.request.findFirst({
  where: and(eq(request.code, code), eq(request.type, "order"), customerId ? eq(request.customerId, customerId) : undefined),
});
const historyOf = (id: string) => db().select().from(requestHistory).where(eq(requestHistory.requestId, id)).orderBy(requestHistory.at);

/**
 * The customer approves an earlier test print Rev J&S sent them: work on a newer sample stops and the Filing Incharge
 * makes all sizes from that Rev's file.
 */
export async function approveTestPrintRev(a: { code: string; customerId: string; actorId: string; rev: number }): Promise<FlowResult> {
  ringStaff(a.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await orderOf(a.code, a.customerId);
  if (!r) return { ok: false, error: "Request not found." };
  const history = await historyOf(r.id);
  const rounds = testPrintRounds(history);
  const no = canApproveTpRev(r.testPrint, rounds, a.rev);
  if (no) return { ok: false, error: no };
  const files = await db().select({ scope: requestFile.scope, rev: requestFile.rev }).from(requestFile).where(eq(requestFile.requestId, r.id));
  const fileRev = rounds.find((t) => t.n === a.rev)?.fileRev ?? null;
  const res = await withTx(async (tx) => {
    // To Admin first (owner 2026-11-07), who sends it on to the Filing Incharge.
    const moved = await tx.update(request).set({ at: "admin", testPrint: "approved", pendingRev: null, openMessage: false })
      .where(and(eq(request.id, r.id), eq(request.at, r.at), eq(request.testPrint, r.testPrint))).returning({ id: request.id });
    if (!moved.length) return { ok: false, error: ORDER_NOTE_MSG.moved } as const;
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, fromLabel: "Customer", toLabel: "Admin", kind: "tp_approved", data: { rev: a.rev }, action: `Test print approved · Rev ${a.rev}`, rev: r.rev, actorId: a.actorId,
      note: fileRev ? `Make all sizes from file Rev ${printVersion(files, history, fileRev) ?? fileRev}` : "",
    }));
    await tx.insert(requestMessage).values({ requestId: r.id, from: "system", text: `You approved the test print Rev ${a.rev}. We are making all sizes now.`, authorId: a.actorId });
    return { ok: true } as const;
  });
  if (res.ok) after(() => signal("admin"));
  return res;
}

/** After approval the customer asks for a change; it waits for Admin, the approval stays until then. */
export async function requestTestPrintChange(a: { code: string; customerId: string; actorId: string; note: string; kind: "approve" | "changes"; rev: number }): Promise<FlowResult> {
  ringStaff(a.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await orderOf(a.code, a.customerId);
  if (!r) return { ok: false, error: "Request not found." };
  if (r.testPrint !== "approved") return { ok: false, error: "The test print is not approved." };
  const note = a.note.trim();
  if (a.kind === "changes" && !note) return { ok: false, error: "Write what you want changed." };
  const history = await historyOf(r.id);
  if (tpChangePending(history)) return { ok: false, error: "Your change request is already with J&S." };
  const rounds = testPrintRounds(history);
  const t = rounds.find((x) => x.n === a.rev && x.toCustomerAt);
  if (!t) return { ok: false, error: "This test print was not sent to you." };
  if (a.kind === "approve" && t.result === "approved") return { ok: false, error: "This test print is already approved." };
  const head = `After approval · Test print · Rev ${a.rev} · ${a.kind === "approve" ? "request to approve this Rev" : "change request"}`;
  await withTx(async (tx) => {
    await tx.insert(requestHistory).values(withKinds({ requestId: r.id, fromLabel: "Customer", toLabel: "Admin", kind: "tp_change_requested", data: { rev: a.rev, ...(a.kind === "approve" ? { approve: true } : {}) }, action: tpAskAction(a.kind, a.rev), note, rev: r.rev, actorId: a.actorId }));
    await tx.insert(requestMessage).values({ requestId: r.id, from: "customer", text: note ? `${head}:\n${note}` : head, authorId: a.actorId });
  });
  after(() => signal("admin"));
  return { ok: true };
}

/**
 * Admin answers a change request on an approved test print: accept → a new test print round (back with Admin to
 * assign; production of this part stops), decline → the approval stays. The customer is told either way.
 */
/**
 * Admin changes one order part's deadline, and Normal / Rush with it (owner 2026-11-16: the customer later asks for it
 * sooner). Any number of times until dispatched; each change is a history row, the teams see only the newest date.
 */
export async function changeDeadline(a: { code: string; actorId: string; deadline: string; rush: boolean; note: string }): Promise<FlowResult> {
  ringStaff(a.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await orderOf(a.code);
  if (!r) return { ok: false, error: "Request not found." };
  if (!deadlineOpen(r.at)) return { ok: false, error: "This order is closed; its deadline can't change." };
  if (!deadlineOk(a.deadline)) return { ok: false, error: ORDER_NOTE_MSG.deadline };
  const dateMoved = a.deadline !== r.neededBy;
  const rushMoved = a.rush !== r.rush;
  if (!dateMoved && !rushMoved) return { ok: false, error: "Nothing changed." };
  const note = a.note.trim();
  await withTx(async (tx) => {
    await tx.update(request).set({ neededBy: a.deadline, rush: a.rush }).where(eq(request.id, r.id));
    // To "Deadline": nobody's bell rings and nobody's list reason changes.
    await tx.insert(requestHistory).values(withKinds([
      ...(rushMoved ? [{ requestId: r.id, fromLabel: "Admin", toLabel: "Deadline", kind: "priority_changed" as const, action: `${PRIORITY_CHANGED} · ${r.rush ? "Rush" : "Normal"} → ${a.rush ? "Rush" : "Normal"}`, note: dateMoved ? "" : note, rev: r.rev, actorId: a.actorId }] : []),
      ...(dateMoved ? [{ requestId: r.id, fromLabel: "Admin", toLabel: "Deadline", kind: "deadline_changed" as const, data: { from: r.neededBy, to: a.deadline }, action: deadlineChangedAction(r.neededBy, a.deadline), note, rev: r.rev, actorId: a.actorId }] : []),
    ]));
  });
  after(() => signal("admin"));
  if (r.designerId) after(() => signal(designerSignalId(r.designerId!)));
  after(() => signal(inchargeSignalId("filing")));
  return { ok: true };
}

export async function decideTestPrintChange(a: { code: string; actorId: string; accept: boolean; note: string }): Promise<FlowResult> {
  ringStaff(a.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const r = await orderOf(a.code);
  if (!r) return { ok: false, error: "Request not found." };
  const history = await historyOf(r.id);
  const asked = tpChangePending(history);
  if (!asked) return { ok: false, error: "No change request is waiting." };
  const note = a.note.trim();
  const switchTo = a.accept && asked.kind === "approve" && asked.n ? asked.n : null;
  const fileRev = switchTo ? testPrintRounds(history).find((t) => t.n === switchTo)?.fileRev ?? null : null;
  const files = switchTo ? await db().select({ scope: requestFile.scope, rev: requestFile.rev }).from(requestFile).where(eq(requestFile.requestId, r.id)) : [];
  const res = await withTx(async (tx) => {
    if (switchTo) {
      // Approve another Rev instead: the Filing Incharge makes all sizes from that Rev's file.
      const moved = await tx.update(request).set({ at: "incharge", testPrint: "approved", pendingRev: null, packedAt: null })
        .where(and(eq(request.id, r.id), eq(request.at, r.at))).returning({ id: request.id });
      if (!moved.length) return { ok: false, error: ORDER_NOTE_MSG.moved } as const;
      await tx.insert(requestHistory).values(withKinds([
        { requestId: r.id, fromLabel: "Admin", toLabel: "Customer", kind: "tp_change_accepted" as const, action: TP_CHANGE_ACCEPTED, note, rev: r.rev, actorId: a.actorId },
        { requestId: r.id, fromLabel: "Admin", toLabel: "Filing Incharge", kind: "tp_approved" as const, data: { rev: switchTo }, action: `Test print approved · Rev ${switchTo}`, rev: r.rev, actorId: a.actorId,
          note: fileRev ? `Make all sizes from file Rev ${printVersion(files, history, fileRev) ?? fileRev}` : "" },
      ]));
    } else if (a.accept) {
      const moved = await tx.update(request).set({ at: "admin", testPrint: "needed", pendingRev: null, packedAt: null })
        .where(and(eq(request.id, r.id), eq(request.at, r.at))).returning({ id: request.id });
      if (!moved.length) return { ok: false, error: ORDER_NOTE_MSG.moved } as const;
      await tx.insert(requestHistory).values(withKinds([
        { requestId: r.id, fromLabel: "Admin", toLabel: "Customer", kind: "tp_change_accepted" as const, action: TP_CHANGE_ACCEPTED, note, rev: r.rev, actorId: a.actorId },
        // Counts as the customer's changes: the next test print is a new Rev (2 → 3), like a mockup.
        { requestId: r.id, fromLabel: "Customer", toLabel: "Admin", kind: "customer_changes" as const, action: "Customer requested changes", note: asked.note, rev: r.rev, actorId: a.actorId },
      ]));
    } else {
      await tx.insert(requestHistory).values(withKinds({ requestId: r.id, fromLabel: "Admin", toLabel: "Customer", kind: "change_declined", action: TP_CHANGE_DECLINED, note, rev: r.rev, actorId: a.actorId }));
    }
    await tx.insert(requestMessage).values({
      requestId: r.id, from: "admin", authorId: a.actorId,
      text: [switchTo ? `We accepted your request: test print Rev ${switchTo} is now approved.` : a.accept ? "We accepted your change request. A new test print is coming." : "We kept the approved test print.", note].filter(Boolean).join("\n"),
    });
    return { ok: true } as const;
  });
  if (res.ok) { after(() => signal(customerSignalId(r.customerId))); ringAdmin(); }
  if (res.ok && switchTo) ringTeam("Filing Incharge", r.designerId);
  return res;
}
