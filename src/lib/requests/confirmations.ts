import { after } from "next/server";
import { and, asc, eq, inArray, or, sql } from "drizzle-orm";
import { db, schema, withTx } from "@/lib/db/client";
import {
  canRaise, CF_HOLDER_NAME, CF_MSG, hasQuestion, cfAction, confirmationActions, firstHolder, nextStep, validatePieces,
  type CfAction, type CfActor, type CfHolder, type CfLast, type CfScope, type CfSendTo, type CfState,
} from "@/lib/domain/confirmation";
import { designerPrefix, inchargeLabel } from "@/lib/domain/notifications";
import { withKinds } from "@/lib/domain/history-kind";
import type { DraftFile } from "@/lib/domain/request";
import { signal } from "@/lib/realtime/signal";
import { requestKeyPrefix } from "@/lib/storage/keys";
import { adminReply, ringTeam, type FlowResult } from "./workflow";
import { itemParts, itemRows, nextEntryCode, openPiecesOf } from "./shortfalls";
import { normalizeSize } from "@/lib/domain/sheet";
import { rowPieceLabel } from "@/lib/domain/shortfall";
import { ringStaff } from "@/lib/realtime/staff-ring";

const { confirmation, request, requestFile, requestHistory, requestMessage, user } = schema;
type Cf = typeof confirmation.$inferSelect;

/** The person acting (their active role) and whether they are also the Filing Incharge (Incharge + Designer). */
export type CfUser = CfActor & { roles: string[]; name: string };
const isAlsoIncharge = (u: { roles: string[]; department: string | null }) => u.department === "filing" && u.roles.includes("incharge");

/** The open whole-order confirmation of a part, if any (it locks the designer's Upload & submit). */
export async function openWhole(requestId: string) {
  return db().query.confirmation.findFirst({ where: and(eq(confirmation.requestId, requestId), eq(confirmation.scope, "whole"), eq(confirmation.status, "open")) });
}

/** History label of a holder, as the bells read it: "Admin", "Filing Incharge", "Filing Designer · Hifza". */
const labelOf = (h: CfHolder, designer: string | null) =>
  h === "admin" ? "Admin" : h === "incharge" ? inchargeLabel("filing") : `${designerPrefix("filing")}${designer ? ` · ${designer}` : ""}`;

/**
 * The chat a step is written in: between the two people it goes between (spec 016 R4). Admin ↔ the designer is their
 * own chat (as when Admin gives work straight to a designer), unless the designer is the Incharge (their chat with Admin).
 */
function channelOf(from: CfHolder, to: CfHolder, askerIsIncharge: boolean) {
  const pair = new Set([from, to]);
  if (pair.has("admin") && pair.has("designer")) return askerIsIncharge ? "admin_incharge" as const : "admin_designer" as const;
  return pair.has("admin") ? "admin_incharge" as const : "incharge_designer" as const;
}
/** A designer chat is saved with its designer (so that designer's chat shows it). */
const peerFor = (channel: string, designerId: string | null) => (channel === "admin_incharge" ? null : designerId);

function ring(toLabel: string, designerId: string | null) {
  if (toLabel === "Admin") after(() => signal("admin"));
  else ringTeam(toLabel, designerId);
}

/** `itemId` + `rows`: Some pieces (spec 016 US2), the ticked sheet rows (1-based, one per piece) of that article. */
export type RaiseInput = { code: string; scope: CfScope; question: string; files: DraftFile[]; to?: CfSendTo; itemId?: string | null; rows?: number[];
  /** Some pieces (owner 2026-11-20): the parts held of each ticked row ("4" → ["Collar"]); none or all = the whole piece. */
  pieceParts?: Record<string, string[]> };

/**
 * A Filing Designer asks a confirmation (spec 016 US1). In one transaction, with the part's row locked so a Submit at
 * the same moment waits: the confirmation, its card in the chat to the first holder, the pictures on that card, history.
 */
/** Sent: the Some pieces entry's code as saved (-C2 if someone took -C1 first), or null for a Whole order. */
export type RaiseResult = { ok: true; entry: string | null } | { ok: false; error: string };

export async function raiseConfirmation(u: CfUser, i: RaiseInput): Promise<RaiseResult> {
  ringStaff(i.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  const question = i.question.trim();
  if (!hasQuestion(question, i.files.length)) return { ok: false, error: CF_MSG.question };
  const r = await db().query.request.findFirst({ where: and(eq(request.code, i.code), eq(request.type, "order")) });
  if (!r) return { ok: false, error: "Request not found." };
  // Some pieces: the article's sheet rows, less the ones already held (open confirmations and shortfalls).
  let held: { item: typeof schema.requestItem.$inferSelect; rows: Record<string, string>[]; picked: number[]; parts: Record<number, string> } | null = null;
  if (i.scope === "pieces") {
    const item = i.itemId ? await db().query.requestItem.findFirst({ where: and(eq(schema.requestItem.id, i.itemId), eq(schema.requestItem.requestId, r.id)) }) : undefined;
    if (!item) return { ok: false, error: CF_MSG.pieces };
    const rows = await itemRows(r.id, item.id);
    const out = (await openPiecesOf(r.id)).filter((p) => p.itemId === item.id && p.rowNo).map((p) => p.rowNo!);
    // Each piece's held parts (owner 2026-11-20: like a shortfall, some parts can wait while the rest goes on), in the
    // product's order; only the product's own parts; none chosen = all of them (the whole piece).
    const all = (await itemParts(r.id))[item.id] ?? [];
    const partial = (i.rows ?? []).filter((n) => { const a = i.pieceParts?.[String(n)] ?? []; return a.length > 0 && all.some((p) => !a.includes(p)); });
    const v = validatePieces(i.rows ?? [], rows.length, out, partial);
    if ("error" in v) return { ok: false, error: v.error };
    const parts: Record<number, string> = {};
    for (const x of v.rows) {
      const asked = i.pieceParts?.[String(x)] ?? [];
      if (asked.some((p) => !all.includes(p))) return { ok: false, error: "A part is not one of this product's parts. Refresh and try again." };
      parts[x] = all.filter((p) => !asked.length || asked.includes(p)).join(", ");
    }
    held = { item, rows, picked: v.rows, parts };
  }
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) });
  const prefix = `${requestKeyPrefix(c!.folderSlug, r.id)}replies/`;
  if (i.files.some((f) => f.provider === "share" || !f.key.startsWith(prefix))) return { ok: false, error: "A picture does not belong to this order. Upload it again." };
  const alsoIncharge = isAlsoIncharge(u);
  const holder = firstHolder(alsoIncharge, i.to);
  // Straight to Admin by choice: the answer comes straight back (an Incharge who designs always goes straight).
  const direct = holder === "admin" && !alsoIncharge;
  const channel = channelOf("designer", holder, alsoIncharge);
  const toLabel = labelOf(holder, null);
  const fromLabel = labelOf("designer", u.name);
  const res = await withTx(async (tx) => {
    const [part] = await tx.select({ at: request.at, designerId: request.designerId, testPrint: request.testPrint, type: request.type, rev: request.rev })
      .from(request).where(eq(request.id, r.id)).for("update");
    const [open] = await tx.select({ id: confirmation.id }).from(confirmation)
      .where(and(eq(confirmation.requestId, r.id), eq(confirmation.scope, "whole"), eq(confirmation.status, "open")));
    const why = canRaise(part, u, !!open);
    if (why) return { ok: false, error: why } as const;
    // Some pieces: their -C entry (a shortfall of kind "confirmation"), so the pieces are held like a shortfall's:
    // not printed or shipped with the part, marked in its sheet, merged back when they meet it (spec 016 R1).
    let shortfallId: string | null = null;
    let entry: string | null = null;
    if (held) {
      // The part's row is locked above, so the next number is ours (owner 2026-11-21: one past the highest).
      entry = await nextEntryCode(tx, r.id, r.code, "C");
      const sizes = [...new Set(held.picked.map((x) => normalizeSize(held!.rows[x - 1]?.Size ?? "")).filter(Boolean))].join(", ");
      // The entry's part: the same parts on every piece, else none (each piece has its own).
      const same = [...new Set(held.picked.map((x) => held!.parts[x]))];
      const [sf] = await tx.insert(schema.shortfall).values({
        code: entry, kind: "confirmation", requestId: r.id, itemId: held.item.id, article: held.item.categoryName, size: sizes, part: same.length === 1 ? same[0] : "",
        qty: held.picked.length, foundAt: "designer", at: "designer", mistakeDept: "", designerId: part.designerId, reason: question,
      }).returning({ id: schema.shortfall.id });
      shortfallId = sf.id;
      await tx.insert(schema.shortfallPiece).values(held.picked.map((x) => ({
        shortfallId: sf.id, label: rowPieceLabel(x, held!.rows[x - 1] ?? {}, held!.parts[x]), qty: 1, rowNo: x, part: held!.parts[x] || null,
      })));
      await tx.insert(schema.shortfallHistory).values({
        shortfallId: sf.id, fromLabel: fromLabel, toLabel, action: "Held for confirmation", note: question, actorId: u.userId, kind: "reported",
      });
    }
    const [cf] = await tx.insert(confirmation).values({
      requestId: r.id, scope: i.scope, question, files: i.files, holder, dir: "ask", askedBy: u.userId, direct, shortfallId,
    }).returning({ id: confirmation.id });
    const [msg] = await tx.insert(requestMessage).values({
      requestId: r.id, from: "internal", channel, text: question, authorId: u.userId, peerId: peerFor(channel, u.userId), confirmationId: cf.id,
    }).returning({ id: requestMessage.id });
    if (i.files.length) {
      await tx.insert(requestFile).values(i.files.map((f) => ({
        requestId: r.id, scope: "reply" as const, messageId: msg.id, provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: u.userId,
      })));
    }
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, fromLabel, toLabel, kind: "confirmation_asked", action: cfAction(entry, "asked"), note: question, rev: part.rev, actorId: u.userId,
      peerId: u.userId,
    }));
    return { ok: true, entry } as const;
  });
  if (res.ok) ring(toLabel, u.userId);
  return res;
}

export type MoveInput = { id: string; action: CfAction; note: string;
  /**
   * "✎ Edit & send" to Admin (owner 2026-11-21): the designer's pictures to keep (their file ids on the question) and
   * new ones the Incharge added. Not given: all of the designer's pictures go, as "↑ Send to Admin" does.
   */
  keepFileIds?: string[]; add?: DraftFile[];
  /**
   * Admin forwards the customer's reply (owner 2026-11-21: each message with its own pictures, so the front logo stays
   * with "front logo"): one message per part, its words (edited) and the pictures kept from it. `add` goes on the last.
   */
  parts?: { text: string; keepFileIds: string[] }[] };

/** Pictures a person keeps from a message (their file ids, checked to be on this request and allowed) plus new uploads. */
async function pickFiles(requestId: string, allowedIds: string[], keepIds: string[], add: DraftFile[], prefix: string) {
  if (keepIds.some((x) => !allowedIds.includes(x))) return { error: "A picture is no longer there. Refresh and try again." } as const;
  if (add.some((f) => f.provider === "share" || !f.key.startsWith(prefix))) return { error: "A picture does not belong to this order. Upload it again." } as const;
  const kept = keepIds.length
    ? await db().select({ provider: requestFile.provider, key: requestFile.key, name: requestFile.name, mime: requestFile.mime, size: requestFile.size })
      .from(requestFile).where(and(eq(requestFile.requestId, requestId), inArray(requestFile.id, keepIds)))
    : [];
  return { files: [...kept, ...add.map((f) => ({ provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size }))] } as const;
}

/** Where a confirmation's new pictures are uploaded: the order's replies folder. */
export async function repliesPrefix(requestId: string) {
  const r = await db().query.request.findFirst({ where: eq(request.id, requestId) });
  const c = r ? await db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) }) : undefined;
  return r && c ? `${requestKeyPrefix(c.folderSlug, r.id)}replies/` : null;
}

type Tx = Parameters<Parameters<typeof withTx>[0]>[0];

/** A confirmed pieces entry back into its order while the order is still with the designer (locked, so no race). */
export async function mergeIfWithDesigner(tx: Tx, shortfallId: string, requestId: string, orderCode: string, actorId: string | null) {
  ringStaff(requestId); // Offline copies of the accounts this order shows to are saved again (after the response).
  const [o] = await tx.select({ at: request.at }).from(request).where(eq(request.id, requestId)).for("update");
  if (o?.at !== "designer") return false;
  const done = await tx.update(schema.shortfall).set({ status: "merged", closedAt: new Date() })
    .where(and(eq(schema.shortfall.id, shortfallId), eq(schema.shortfall.status, "open"))).returning({ id: schema.shortfall.id });
  if (!done.length) return false;
  await tx.insert(schema.shortfallHistory).values({
    shortfallId, fromLabel: labelOf("designer", null), toLabel: labelOf("designer", null), action: `Merged with ${orderCode}`,
    note: "Answered while the order was with the designer", actorId, kind: "merged", data: { code: orderCode },
  });
  return true;
}

/**
 * One step (spec 016 US3): answer / pass up / pass down by the holder (no cancel, owner 2026-11-19). Moves only if nobody moved
 * it meanwhile (status, holder and direction unchanged); writes its card in the chat between the two, and history.
 */
export async function moveConfirmation(u: CfUser, i: MoveInput): Promise<FlowResult> {
  ringStaff(i.id); // Offline copies of the accounts this order shows to are saved again (after the response).
  const cf = await db().query.confirmation.findFirst({ where: eq(confirmation.id, i.id) });
  if (!cf) return { ok: false, error: "Confirmation not found." };
  const state: CfState = { holder: cf.holder as CfHolder, dir: cf.dir, status: cf.status };
  if (!confirmationActions(u, state).includes(i.action)) return { ok: false, error: CF_MSG.moved };
  // Forwarding: Admin passes the customer's reply on, or the Incharge Admin's answer (owner 2026-11-21).
  const forwarding = (i.action === "answer" || i.action === "pass_down") && !!i.parts?.length;
  const note = forwarding ? i.parts!.map((p) => p.text.trim()).filter(Boolean).join("\n\n")
    : i.note.trim() || (i.action === "pass_up" ? cf.question : i.action === "pass_down" ? cf.answer : "");
  const r = await db().query.request.findFirst({ where: eq(request.id, cf.requestId) });
  if (!r) return { ok: false, error: "Request not found." };
  // The customer's pictures Admin may pass on: on their messages since this confirmation was asked.
  const customerPics = async () => (await db().select({ id: requestFile.id }).from(requestFile).innerJoin(requestMessage, eq(requestMessage.id, requestFile.messageId))
    .where(and(eq(requestMessage.requestId, r.id), eq(requestMessage.from, "customer"), sql`${requestMessage.createdAt} >= ${cf.createdAt}`))).map((x) => x.id);
  type Pic = { provider: string; key: string; name: string; mime: string; size: number };
  // Forwarding: one post per customer message, with its own pictures (owner 2026-11-21).
  let posts: { text: string; files: Pic[] }[] | null = null;
  if (forwarding) {
    // Admin: the customer's pictures. The Incharge: the pictures on this confirmation's own messages (Admin's answer).
    const allowed = i.action === "answer" ? await customerPics()
      : (await db().select({ id: requestFile.id }).from(requestFile).innerJoin(requestMessage, eq(requestMessage.id, requestFile.messageId))
        .where(eq(requestMessage.confirmationId, cf.id))).map((x) => x.id);
    const prefix = (await repliesPrefix(r.id)) ?? "\u0000";
    posts = [];
    for (const [k, p] of i.parts!.entries()) {
      const got = await pickFiles(r.id, allowed, p.keepFileIds, k === i.parts!.length - 1 ? i.add ?? [] : [], prefix);
      if ("error" in got) return { ok: false, error: got.error ?? "" };
      if (p.text.trim() || got.files.length) posts.push({ text: p.text.trim(), files: [...got.files] });
    }
    if (!posts.length) return { ok: false, error: CF_MSG.answer };
  }
  if (i.action === "answer" && !note && !posts?.length) return { ok: false, error: CF_MSG.answer };
  // The pictures going on (owner 2026-11-21). Up to Admin: all of the designer's, or the ones the Incharge kept plus
  // their own. Admin's answer forwarded from the customer: the customer's pictures Admin kept plus Admin's own.
  let upFiles: { provider: string; key: string; name: string; mime: string; size: number }[] = i.action === "pass_up" ? cf.files : [];
  if (!forwarding && (i.action === "pass_up" || i.action === "answer") && i.keepFileIds) {
    const prefix = await repliesPrefix(r.id);
    const allowed = i.action === "pass_up"
      ? (await db().select({ id: requestFile.id }).from(requestFile).innerJoin(requestMessage, eq(requestMessage.id, requestFile.messageId))
        .where(and(eq(requestMessage.confirmationId, cf.id), eq(requestMessage.authorId, cf.askedBy ?? "")))).map((x) => x.id)
      : await customerPics();
    const got = await pickFiles(r.id, allowed, i.keepFileIds, i.add ?? [], prefix ?? "\u0000");
    if ("error" in got) return { ok: false, error: got.error ?? "" };
    upFiles = [...got.files];
  }
  const asker = cf.askedBy ? await db().query.user.findFirst({ where: eq(user.id, cf.askedBy) }) : null;
  const askerIsIncharge = !!asker && isAlsoIncharge(asker);
  const next = nextStep(state, i.action, askerIsIncharge || cf.direct);
  // The designer now: the answer goes to whoever designs the part (it may have been given to someone else meanwhile).
  const designerId = r.designerId ?? cf.askedBy;
  const designer = designerId ? (await db().query.user.findFirst({ where: eq(user.id, designerId) }))?.name ?? null : null;
  const fromLabel = labelOf(state.holder, null);
  const toLabel = labelOf(next.holder, designer);
  if (i.action === "reask" && !note) return { ok: false, error: "Write what to ask Admin." };
  const step = next.status === "confirmed" ? "confirmed" : i.action === "pass_up" || i.action === "reask" ? "sent to Admin" : "answered";
  const kind = ({ confirmed: "confirmation_confirmed", "sent to Admin": "confirmation_passed", answered: "confirmation_answered" } as const)[step];
  const res = await withTx(async (tx) => {
    const moved = await tx.update(confirmation).set({
      holder: next.holder, dir: next.dir, status: next.status,
      ...(i.action === "answer" ? { answer: note, answeredBy: u.userId, answeredAt: sql`now()` } : {}),
      // Asked again: open with Admin as before Admin answered (owner 2026-11-21).
      ...(i.action === "reask" ? { answer: "", answeredBy: null, answeredAt: null } : {}),
      ...(next.status !== "open" ? { closedAt: sql`now()` } : {}),
    }).where(and(eq(confirmation.id, cf.id), eq(confirmation.status, "open"), eq(confirmation.holder, cf.holder), eq(confirmation.dir, cf.dir)))
      .returning({ id: confirmation.id });
    if (!moved.length) return { ok: false, error: CF_MSG.moved } as const;
    // Admin's answer settles the customer's reply too (owner 2026-11-21): the order does not come up in the Inbox for it.
    if (i.action === "answer" && state.holder === "admin") await tx.update(request).set({ openMessage: false }).where(eq(request.id, r.id));
    // Answered while the order is still with its designer (owner 2026-11-19): the held pieces go straight back into
    // it (merged here), so the designer makes the whole file at once. Once the order has gone on, they stay a C
    // entry and merge where they meet it in production.
    if (next.status === "confirmed" && cf.shortfallId) await mergeIfWithDesigner(tx, cf.shortfallId, r.id, r.code, u.userId);
    // The card goes in the chat between the two people of this step.
    const channel = channelOf(state.holder, next.holder, askerIsIncharge);
    // One message, or (forwarding the customer's reply) one per customer message with its own pictures. The question
    // goes up with its pictures (owner 2026-11-19: Admin must see them), the same files as Forward does.
    // A millisecond apart, so forwarded messages keep their order (owner 2026-11-21: "front logo" before "back logo").
    for (const [k, post] of (posts ?? [{ text: note, files: upFiles }]).entries()) {
      const [msg] = await tx.insert(requestMessage).values({
        requestId: r.id, from: "internal", channel, text: post.text, authorId: u.userId, peerId: peerFor(channel, designerId), confirmationId: cf.id,
        ...(k > 0 ? { createdAt: sql`now() + ${k} * interval '1 millisecond'` } : {}),
      }).returning({ id: requestMessage.id });
      if (post.files.length) {
        await tx.insert(requestFile).values(post.files.map((f) => ({
          requestId: r.id, scope: "reply" as const, messageId: msg.id, provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: cf.askedBy,
        })));
      }
    }
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, fromLabel, toLabel, kind, action: cfAction(null, step), note, rev: r.rev, actorId: u.userId,
      peerId: next.holder === "designer" ? designerId : null,
    }));
    return { ok: true } as const;
  });
  if (res.ok) ring(toLabel, designerId);
  return res;
}

/**
 * Admin asks the customer (owner 2026-11-21): the words, the pictures Admin kept from the question it got, and any
 * Admin added. Only while Admin holds the question; it goes in the customer's chat like any reply.
 */
export async function askCustomer(u: CfUser, i: { id: string; text: string; keepFileIds: string[]; add: DraftFile[] }): Promise<FlowResult> {
  if (u.role !== "admin") return { ok: false, error: CF_MSG.moved };
  const d = await confirmationDetail(i.id, u);
  if (!d || !(d.open && d.holder === "admin" && d.dir === "ask" && d.actions.includes("answer"))) return { ok: false, error: CF_MSG.moved };
  const r = await db().query.request.findFirst({ where: eq(request.code, d.code) });
  if (!r) return { ok: false, error: "Request not found." };
  const got = await pickFiles(r.id, d.askFileIds, i.keepFileIds, i.add, (await repliesPrefix(r.id)) ?? "\u0000");
  if ("error" in got) return { ok: false, error: got.error ?? "" };
  return adminReply(r.id, u.userId, i.text, r.rev, got.files.map((f) => ({ ...f, id: crypto.randomUUID() })));
}

/** May this person add a picture to this confirmation now (Admin or the Filing Incharge, while it is with them)? */
export async function canAddCfPicture(u: CfUser, id: string): Promise<string | null> {
  const cf = await db().query.confirmation.findFirst({ where: eq(confirmation.id, id) });
  if (!cf || cf.status !== "open") return null;
  const mine = (u.role === "admin" && cf.holder === "admin") || (u.role === "incharge" && u.department === "filing" && cf.holder === "incharge");
  return mine ? cf.requestId : null;
}

/** A confirmation as the panel and its cards show it, with what this viewer may press. */
export type CfView = Pick<Cf, "id" | "scope" | "question" | "holder" | "dir" | "status" | "answer"> & {
  answeredBy: string | null; answeredAt: string | null; askedBy: string | null; createdAt: string; actions: CfAction[];
  /** Some pieces: the held pieces, as the sheet names them ("#2 · M · ALI · 7"), so every step sees what is asked. */
  pieces: string[];
};

/** A pieces confirmation's held pieces, in sheet order: "#2 · M · ALI · 7" (owner 2026-11-19: they go up with it). */
const piecesSql = sql<string[]>`coalesce((select array_agg(p.label order by p.row_no) from shortfall_piece p where p.shortfall_id = "confirmation"."shortfall_id"), '{}')`;


/** The part's confirmations, oldest first (staff only; the customer never reads them). */
export async function confirmationsOf(requestId: string, viewer: CfActor): Promise<CfView[]> {
  const asker = sql<string | null>`(select u.name from "user" u where u.id = "confirmation"."asked_by")`;
  const answerer = sql<string | null>`(select u.name from "user" u where u.id = "confirmation"."answered_by")`;
  const rows = await db().select({
    id: confirmation.id, scope: confirmation.scope, question: confirmation.question, holder: confirmation.holder, dir: confirmation.dir,
    status: confirmation.status, answer: confirmation.answer, answeredBy: answerer, answeredAt: confirmation.answeredAt, askedBy: asker, createdAt: confirmation.createdAt,
    pieces: piecesSql,
  }).from(confirmation).where(eq(confirmation.requestId, requestId)).orderBy(asc(confirmation.createdAt));
  return rows.map((x) => ({
    ...x, answeredAt: x.answeredAt ? new Date(x.answeredAt).toISOString() : null, createdAt: new Date(x.createdAt).toISOString(),
    actions: confirmationActions(viewer, { holder: x.holder as CfHolder, dir: x.dir, status: x.status }),
  }));
}

export { CF_HOLDER_NAME };

// ── The Confirmations page (owner 2026-11-19: its own tab, created and answered there) ────────────────────────────

type CfViewer = CfActor;

/** Which confirmations a viewer sees: Admin and the Filing Incharge all; a Filing Designer theirs (asked, or their part). */
function seenBy(v: CfViewer) {
  // Admin sees every one (owner 2026-11-20: "admin read kr skta he dono ki chats"), the ones not asked of Admin read only.
  if (v.role === "admin") return sql`true`;
  if (v.role === "incharge" && v.department === "filing") return sql`true`;
  if (v.role === "designer" && v.department === "filing") return sql`(${confirmation.askedBy} = ${v.userId} or ${request.designerId} = ${v.userId})`;
  return null;
}

/** "Mine now": held by me (Admin, Filing Incharge); a designer's open ones on their parts (waiting for the answer). */
/**
 * A confirmed pieces entry waiting on this person (owner 2026-11-19): the designer to make its file, the Filing
 * Incharge to approve it. It shows as open for them with a tag, until it goes on to Printing.
 */
function entryWork(v: CfViewer) {
  const at = v.role === "designer" ? "designer" : v.role === "incharge" ? "incharge" : null;
  if (!at) return sql`false`;
  return sql`("confirmation"."status" = 'confirmed' and exists (select 1 from shortfall s where s.id = "confirmation"."shortfall_id"
    and s.status = 'open' and s.at = ${at}${at === "designer" ? sql` and s.designer_id = ${v.userId}` : sql``}))`;
}

function mineNow(v: CfViewer) {
  if (v.role === "admin") return sql`${confirmation.holder} = 'admin'`;
  if (v.role === "incharge") return sql`${confirmation.holder} = 'incharge'`;
  return sql`true`;
}

export type CfRow = {
  id: string; code: string; customer: string; title: string; question: string; scope: CfScope; holder: CfHolder; dir: "ask" | "answer";
  /** Some pieces: its entry (OR-1001-2-C1) and how many pieces wait. */
  entry: string | null; pieces: number;
  /** The order is Rush (owner 2026-11-21): the tag on the confirmation too, and Rush ones listed first. */
  rush: boolean;
  /** Admin holds it and the customer wrote after Admin's last message to them (owner 2026-11-21): "Customer replied". */
  customerReplied: boolean;
  /** The last thing that happened on it (owner 2026-11-21: the Status column): who wrote, where, when. */
  last: CfLast | null;
  /** Answered, pieces still to make: where they are (designer: make the file; incharge: approve it). */
  entryAt: string | null;
  status: "open" | "confirmed" | "cancelled"; askedBy: string | null; answer: string; answeredBy: string | null; createdAt: string; answeredAt: string | null; pics: number;
};

export const CF_LIST_MAX = 200;


/** The page's rows, newest first: Open (still going), Confirmed, or All. */
export async function listConfirmations(v: CfViewer, status: "open" | "confirmed" | "all"): Promise<CfRow[]> {
  if (!seenBy(v)) return [];
  // Answered, but its pieces still to make here (owner 2026-11-19): still open for the designer / Incharge.
  const mine = sql`("confirmation"."status" = 'open' or ${entryWork(v)})`;
  // Admin (owner 2026-11-20): Open is every open one, theirs to answer and the ones still below; once Admin has
  // answered it is Closed for Admin (owner 2026-11-21), though the Incharge may still be passing it down.
  const adminOpen = sql`("confirmation"."status" = 'open' and "confirmation"."answered_at" is null)`;
  const open = v.role === "admin" ? adminOpen : mine;
  const where = status === "all" ? undefined : status === "open" ? open : sql`not ${open}`;
  return rowsWhere(v, where, CF_LIST_MAX);
}

/**
 * The Inbox's confirmations (owner 2026-11-20: like the shortfalls, a chip and a list under the orders): the ones with
 * me now, the same as the sidebar count. Admin keeps it while asking the customer, so the reply comes back here too.
 */
export async function inboxConfirmations(v: CfViewer): Promise<CfRow[]> {
  if (!seenBy(v)) return [];
  return rowsWhere(v, sql`((${confirmation.status} = 'open' and ${mineNow(v)}) or ${entryWork(v)})`, CF_LIST_MAX);
}

/** The sidebar count: open confirmations waiting on me (or, for a designer, still open on their parts). */
export async function countConfirmations(v: CfViewer): Promise<number> {
  const seen = seenBy(v);
  if (!seen) return 0;
  const [r] = await db().select({ n: sql<number>`count(*)::int` }).from(confirmation).innerJoin(request, eq(request.id, confirmation.requestId))
    .where(and(seen, or(and(eq(confirmation.status, "open"), mineNow(v)), entryWork(v))));
  return r?.n ?? 0;
}

/** A message in one of the confirmation's two-person chats. */
export type CfMsg = { id: string; mine: boolean; who: string | null; text: string; at: string; files: { id: string; name: string; mime: string; url: string }[] };
/** One two-person chat (owner 2026-11-19: never a group): Designer ↔ Incharge, Incharge ↔ Admin, Admin ↔ customer. */
export type CfChat = { channel: "incharge_designer" | "admin_incharge" | "admin_designer" | "customer"; title: string; messages: CfMsg[] };
/** The held pieces as the order sheet shows them: its columns, and each piece's row. */
export type CfSheet = { headers: string[]; rows: { rowNo: number; cells: string[] }[] };
export type CfDetail = CfRow & { actions: CfAction[]; chats: CfChat[]; orderPage: string; askFileIds: string[];
  /**
   * The ticket this person sees (owner 2026-11-19: like a ticket, between two people) and the one linked to it: the
   * Incharge's own ticket to Admin, or Admin's talk with the customer.
   */
  main: CfChat["channel"] | null; sub: CfChat["channel"] | null;
  /** This person's ticket is still open (Admin's closes when Admin answers). */
  open: boolean; canReply: boolean;
  /** The chat Admin answers in (Incharge ↔ Admin, or Admin ↔ the designer when sent straight). */
  adminChannel: "admin_incharge" | "admin_designer";
  /** Some pieces: the held pieces (text and as sheet rows), and where their entry is now. */
  pieceList: string[]; sheet: CfSheet | null; entryAt: string | null; entryStatus: string | null };

/** The pairs a viewer is in (owner 2026-11-19: each sees only their own talk). */
const MY_CHANNELS: Record<string, CfChat["channel"][]> = {
  // The Incharge and Admin also read the designer's talk they are not in (owner 2026-11-20: the question shows to both).
  designer: ["incharge_designer", "admin_designer"], incharge: ["incharge_designer", "admin_incharge", "admin_designer"], admin: ["admin_incharge", "admin_designer", "incharge_designer", "customer"],
};

/** One confirmation for this viewer: their chats only, the pieces, and what they may press. */
export async function confirmationDetail(id: string, v: CfViewer): Promise<CfDetail | null> {
  const seen = seenBy(v);
  if (!seen) return null;
  const [row] = await rowsWhere(v, eq(confirmation.id, id), 1);
  if (!row) return null;
  const cf = (await db().query.confirmation.findFirst({ where: eq(confirmation.id, id) }))!;
  const mine = MY_CHANNELS[v.role] ?? [];
  const msgs = (await db().select({ id: requestMessage.id, text: requestMessage.text, at: requestMessage.createdAt, who: user.name, authorId: requestMessage.authorId, channel: requestMessage.channel })
    .from(requestMessage).leftJoin(user, eq(user.id, requestMessage.authorId))
    .where(eq(requestMessage.confirmationId, id)).orderBy(asc(requestMessage.createdAt))).filter((m) => mine.includes(m.channel as CfChat["channel"]));
  // Admin's talk with the customer while Admin held the question (Admin only reads the customer chat).
  const reachedAdmin = msgs.find((m) => m.channel === "admin_incharge" || m.channel === "admin_designer")?.at;
  const cust = v.role === "admin" && reachedAdmin
    ? await db().select({ id: requestMessage.id, text: requestMessage.text, at: requestMessage.createdAt, who: user.name, authorId: requestMessage.authorId, from: requestMessage.from })
      .from(requestMessage).leftJoin(user, eq(user.id, requestMessage.authorId))
      .where(and(eq(requestMessage.requestId, cf.requestId), eq(requestMessage.channel, "customer"), sql`${requestMessage.from} in ('admin', 'customer')`,
        sql`${requestMessage.createdAt} >= ${reachedAdmin}`, cf.answeredAt ? sql`${requestMessage.createdAt} <= ${cf.answeredAt}` : undefined))
      .orderBy(asc(requestMessage.createdAt))
    : [];
  const ids = [...msgs, ...cust].map((m) => m.id);
  const files = ids.length ? await db().select().from(requestFile).where(sql`${requestFile.messageId} in ${ids}`) : [];
  const { storageFor } = await import("@/lib/storage");
  const withUrl = await Promise.all(files.map(async (x) => ({ ...x, url: await storageFor(x.provider as never).getDownloadUrl(x.key, 60 * 60).catch(() => "") })));
  const filesOf = (mid: string) => withUrl.filter((x) => x.messageId === mid).map((x) => ({ id: x.id, name: x.name, mime: x.mime, url: x.url }));
  const toMsg = (m: { id: string; text: string; at: Date; who: string | null; authorId: string | null }, who = m.who): CfMsg =>
    ({ id: m.id, mine: m.authorId === v.userId, who, text: m.text, at: new Date(m.at).toISOString(), files: filesOf(m.id) });
  const asker = row.askedBy ?? "Designer";
  const title = (c: CfChat["channel"]) => c === "customer" ? `Customer · ${row.customer}`
    : c === "incharge_designer" ? (v.role === "designer" ? "Filing Incharge" : v.role === "admin" ? `${asker} ↔ Incharge` : asker)
    : c === "admin_designer" ? (v.role === "designer" ? "Admin" : v.role === "incharge" ? `${asker} ↔ Admin` : asker)
    : v.role === "admin" ? "Filing Incharge" : "Admin";
  // A hand-over saved without words (before 2026-11-19) reads as what it carried: the question, or the answer.
  const said = (m: (typeof msgs)[number]) => m.text || (cf.answeredAt && +new Date(m.at) >= +new Date(cf.answeredAt) ? cf.answer : cf.question);
  const chats: CfChat[] = mine.filter((c) => c !== "customer").map((c) => ({ channel: c, title: title(c), messages: msgs.filter((m) => m.channel === c).map((m) => toMsg({ ...m, text: said(m) })) }))
    .filter((c) => c.messages.length);
  const adminChannel = msgs.some((m) => m.channel === "admin_designer") ? "admin_designer" as const : "admin_incharge" as const;
  if (v.role === "admin") chats.push({ channel: "customer", title: title("customer"), messages: cust.map((m) => toMsg(m, m.from === "customer" ? row.customer : m.who)) });
  // "Ask customer" forwards the pictures on the question Admin got.
  const askFileIds = chats.find((c) => c.channel === adminChannel)?.messages.find((m) => m.files.length)?.files.map((x) => x.id) ?? [];
  const orderPage = v.role === "admin" ? "orders" : v.role === "incharge" ? "all" : "tasks";
  const [e] = await db().select({ pieces: piecesSql, at: sql<string | null>`(select s.at::text from shortfall s where s.id = "confirmation"."shortfall_id")`,
    st: sql<string | null>`(select s.status::text from shortfall s where s.id = "confirmation"."shortfall_id")`,
    itemId: sql<string | null>`(select s.item_id::text from shortfall s where s.id = "confirmation"."shortfall_id")`,
    rowNos: sql<number[]>`coalesce((select array_agg(p.row_no order by p.row_no) from shortfall_piece p where p.shortfall_id = "confirmation"."shortfall_id"), '{}')` })
    .from(confirmation).where(eq(confirmation.id, id));
  let sheet: CfSheet | null = null;
  if (e?.itemId && e.rowNos.length) {
    const all = await itemRows(cf.requestId, e.itemId);
    const headers = [...new Set(all.flatMap((r) => Object.keys(r)))].sort((p, q) => Number(q === "Size") - Number(p === "Size"));
    sheet = { headers, rows: e.rowNos.map((n) => ({ rowNo: n, cells: headers.map((h) => all[n - 1]?.[h] ?? "") })) };
  }
  const main = v.role === "admin" ? adminChannel : v.role === "incharge" ? "incharge_designer" as const : (msgs[0]?.channel as CfChat["channel"] | undefined) ?? null;
  const sub = v.role === "admin" ? "customer" as const : v.role === "incharge" ? "admin_incharge" as const : null;
  const open = v.role === "admin" ? cf.status === "open" && cf.holder === "admin" && cf.dir === "ask" : cf.status === "open";
  return { ...row, actions: confirmationActions(v, { holder: row.holder, dir: row.dir, status: row.status }), chats, orderPage, askFileIds, adminChannel,
    main, sub, open, canReply: open && !!main && msgs.some((m) => m.channel === main),
    pieceList: e?.pieces ?? [], sheet, entryAt: e?.at ?? null, entryStatus: e?.st ?? null };
}

/**
 * Open with Admin, Admin wrote to the customer since it was asked, and the customer wrote after Admin's last message
 * (owner 2026-11-21: the customer's answer shows on the confirmation).
 */
const customerRepliedSql = sql`("confirmation"."status" = 'open' and "confirmation"."holder" = 'admin' and exists (
  select 1 from request_message m where m.request_id = "confirmation"."request_id" and m."from" = 'customer'
    and m.created_at > (select max(a.created_at) from request_message a where a.request_id = "confirmation"."request_id"
      and a."from" = 'admin' and a.created_at >= "confirmation"."created_at")))`;

/** Rows this viewer may see, newest first. */
async function rowsWhere(v: CfViewer, where: ReturnType<typeof sql> | undefined, limit: number): Promise<CfRow[]> {
  const seen = seenBy(v)!;
  const rows = await db().select({
    id: confirmation.id, code: request.code, customer: schema.customer.clubName, title: request.title, scope: confirmation.scope, rush: request.rush,
    // Admin's list: the question as it was put to Admin (the Incharge may have written it in their own words).
    question: v.role === "admin"
      ? sql<string>`coalesce((select m.text from request_message m where m.confirmation_id = "confirmation"."id" and m.channel in ('admin_incharge', 'admin_designer') and m.text <> '' order by m.created_at limit 1), "confirmation"."question")`
      : confirmation.question,
    holder: confirmation.holder, dir: confirmation.dir, status: confirmation.status, answer: confirmation.answer,
    askedBy: sql<string | null>`(select u.name from "user" u where u.id = "confirmation"."asked_by")`,
    answeredBy: sql<string | null>`(select u.name from "user" u where u.id = "confirmation"."answered_by")`,
    createdAt: confirmation.createdAt, answeredAt: confirmation.answeredAt, pics: sql<number>`jsonb_array_length(${confirmation.files})::int`,
    entry: sql<string | null>`(select s.code from shortfall s where s.id = "confirmation"."shortfall_id")`,
    pieces: sql<number>`coalesce((select s.qty from shortfall s where s.id = "confirmation"."shortfall_id"), 0)::int`,
    entryAt: sql<string | null>`(select s.at::text from shortfall s where s.id = "confirmation"."shortfall_id" and s.status = 'open')`,
    customerReplied: sql<boolean>`${customerRepliedSql}`,
    // The latest step (owner 2026-11-21: Status): its own talks, and the customer's chat while it was open.
    last: sql<CfLast | null>`(select json_build_object('ch', x.ch, 'src', x.src, 'who', x.who, 'at', x.at, 'admin', x.admin, 'asker', x.asker, 'first', x.first) from (
      select m.channel::text as ch, m."from"::text as src, coalesce(u.name, '') as who, m.created_at as at,
        coalesce('admin' = any(u.roles), false) as admin, m.author_id = "confirmation"."asked_by" as asker,
        m.created_at = "confirmation"."created_at" as first
      from request_message m left join "user" u on u.id = m.author_id
      where m.confirmation_id = "confirmation"."id"
        or (m.request_id = "confirmation"."request_id" and m.channel = 'customer' and m.created_at >= "confirmation"."created_at"
          and ("confirmation"."closed_at" is null or m.created_at <= "confirmation"."closed_at")
          and exists (select 1 from request_message q where q.confirmation_id = "confirmation"."id" and q.channel in ('admin_incharge', 'admin_designer')))
      order by m.created_at desc limit 1) x)`,
  }).from(confirmation).innerJoin(request, eq(request.id, confirmation.requestId)).innerJoin(schema.customer, eq(schema.customer.id, request.customerId))
    // A customer's reply waiting first, then open Rush ones (owner 2026-11-21: priority), then newest first.
    .where(and(seen, where)).orderBy(sql`${customerRepliedSql} desc`, sql`(${confirmation.status} = 'open' and ${request.rush}) desc`, sql`${confirmation.createdAt} desc`).limit(limit);
  return rows.map((x) => ({ ...x, holder: x.holder as CfHolder, createdAt: new Date(x.createdAt).toISOString(), answeredAt: x.answeredAt ? new Date(x.answeredAt).toISOString() : null }));
}

/** "+ Create confirmation": the designer's own parts with them now, not in a test print, without an open whole one. */
export async function confirmationOrders(v: CfViewer & { roles: string[] }, q: string) {
  if (!v.roles.includes("designer")) return [];
  const s = q.trim().replace(/[%_\\]/g, (c) => `\\${c}`);
  return db().select({ code: request.code, title: request.title, customer: schema.customer.clubName })
    .from(request).innerJoin(schema.customer, eq(schema.customer.id, request.customerId))
    .where(and(eq(request.type, "order"), eq(request.at, "designer"), eq(request.designerId, v.userId), sql`${request.testPrint} in ('none', 'approved')`,
      sql`not exists (select 1 from confirmation c where c.request_id = ${request.id} and c.status = 'open' and c.scope = 'whole')`,
      s ? sql`(${request.code} ilike ${`%${s}%`} or ${schema.customer.clubName} ilike ${`%${s}%`} or ${request.title} ilike ${`%${s}%`})` : undefined))
    .orderBy(sql`${request.submittedAt} desc`).limit(50);
}

/**
 * A reply on a ticket that does not close it (owner 2026-11-19): a question back, or more detail. Only the two people
 * of that ticket, while it is open; it goes in their own talk.
 */
export async function replyConfirmation(u: CfUser, i: { id: string; text: string; channel?: CfChat["channel"] | null }): Promise<FlowResult> {
  ringStaff(i.id); // Offline copies of the accounts this order shows to are saved again (after the response).
  const text = i.text.trim();
  if (!text) return { ok: false, error: "Write the reply." };
  const d = await confirmationDetail(i.id, u);
  if (!d || !d.main) return { ok: false, error: CF_MSG.moved };
  // In their own talk (canReply), or the Incharge adding to their open question to Admin (owner 2026-11-19).
  const toAdmin = i.channel === "admin_incharge" && u.role === "incharge" && d.status === "open" && d.holder === "admin" && d.dir === "ask";
  if (!(toAdmin || ((!i.channel || i.channel === d.main) && d.canReply))) return { ok: false, error: CF_MSG.moved };
  const channel = toAdmin ? "admin_incharge" as const : d.main;
  const cf = (await db().query.confirmation.findFirst({ where: eq(confirmation.id, i.id) }))!;
  const r = (await db().query.request.findFirst({ where: eq(request.id, cf.requestId) }))!;
  const designerId = r.designerId ?? cf.askedBy;
  await db().insert(requestMessage).values({
    requestId: r.id, from: "internal", channel, text, authorId: u.userId, peerId: peerFor(channel, designerId), confirmationId: cf.id,
  });
  // The other side of this talk gets a ring (the page refreshes for them).
  const other = toAdmin ? "Admin" : d.main === "incharge_designer" ? (u.role === "incharge" ? labelOf("designer", null) : labelOf("incharge", null))
    : u.role === "admin" ? (d.main === "admin_designer" ? labelOf("designer", null) : labelOf("incharge", null)) : "Admin";
  ring(other, designerId);
  return { ok: true };
}
