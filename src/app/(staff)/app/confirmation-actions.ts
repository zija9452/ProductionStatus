"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { canRaise } from "@/lib/domain/confirmation";
import { MAX_FILE_BYTES, MSG } from "@/lib/domain/request";
import {
  askCustomer, canAddCfPicture, repliesPrefix, confirmationDetail, confirmationOrders, type RaiseResult, listConfirmations, moveConfirmation, openWhole, raiseConfirmation, replyConfirmation, type CfDetail, type CfRow, type CfUser,
} from "@/lib/requests/confirmations";
import { filingTeam } from "@/lib/requests/workflow";
import { itemHeaders, itemParts, itemRows, nextEntryCode, openPiecesOf } from "@/lib/requests/shortfalls";
import { DraftFile } from "@/lib/requests/schemas";
import { cloudStorage } from "@/lib/storage";
import { requestKeyPrefix, safeSegment } from "@/lib/storage/keys";
import { sweepPendingUploads } from "@/lib/storage/pending";
import type { UploadTarget } from "@/lib/storage/provider";
import type { FlowResult } from "@/lib/requests/workflow";
import { safe } from "@/lib/safe-action";

async function cfUser(): Promise<CfUser> {
  const { user, activeRole } = await requireStaff();
  return { role: activeRole, department: user.department, userId: user.id, roles: user.roles, name: user.name };
}

/** The part, if this designer may ask a confirmation on it now (spec 016 FR-001); else why not. */
async function raisable(me: CfUser, code: string): Promise<{ r: typeof schema.request.$inferSelect; error?: undefined } | { error: string }> {
  const r = await db().query.request.findFirst({ where: and(eq(schema.request.code, code), eq(schema.request.type, "order")) });
  if (!r) return { error: "Request not found." };
  const u = me.roles.includes("designer") ? { ...me, role: "designer" } : me;
  const why = canRaise(r, u, !!(await openWhole(r.id)));
  return why ? { error: why } : { r };
}

/** A picture for the question: uploaded like a chat file (pending until the confirmation is sent, 2026-11-19). */
export const createConfirmationUpload = safe(async function createConfirmationUpload(input: unknown): Promise<{ ok: true; data: UploadTarget } | { ok: false; error: string }> {
  const u = await cfUser();
  const p = z.object({
    code: z.string().min(1).max(20), fileName: z.string().min(1).max(200), mime: z.string().max(120),
    size: z.number().int().positive().max(MAX_FILE_BYTES, MSG.fileSize),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const x = await raisable(u, p.data.code);
  if (x.error !== undefined) return { ok: false, error: x.error };
  const c = await db().query.customer.findFirst({ where: eq(schema.customer.id, x.r.customerId) });
  const key = `${requestKeyPrefix(c!.folderSlug, x.r.id)}replies/${Date.now()}-${safeSegment(p.data.fileName)}`;
  after(() => sweepPendingUploads().catch(() => undefined));
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size, { pending: true }) };
});

const RaiseInput = z.object({
  code: z.string().min(1).max(20), scope: z.enum(["whole", "pieces"]),
  question: z.string().max(2000), files: z.array(DraftFile).max(20).default([]),
  /** "Send to" (owner 2026-11-19): the Filing Incharge by default, or Admin. */
  to: z.enum(["incharge", "admin"]).default("incharge"),
  /** Some pieces: the article and its ticked sheet rows. */
  itemId: z.string().uuid().nullish(), rows: z.array(z.number().int().min(1).max(100_000)).max(5000).default([]),
  /** Some pieces: the held parts of each ticked row (owner 2026-11-20); none = the whole piece. */
  pieceParts: z.record(z.string().max(10), z.array(z.string().max(120)).max(40)).default({}),
});

/** "+ Create confirmation" → Send (the designer; an Incharge who designs asks as the designer of their own part). */
export const raiseConfirmationAction = safe(async function raiseConfirmationAction(input: z.input<typeof RaiseInput>): Promise<RaiseResult> {
  const me = await cfUser();
  const u = me.roles.includes("designer") ? { ...me, role: "designer" } : me;
  const p = RaiseInput.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await raiseConfirmation(u, p.data);
  if (res.ok) refresh();
  return res;
});

const MoveInput = z.object({
  id: z.string().uuid(), action: z.enum(["answer", "pass_up", "pass_down", "reask"]), note: z.string().max(2000).default(""),
  /** "✎ Edit & send" to Admin: the designer's pictures kept, and the Incharge's own (owner 2026-11-21). */
  keepFileIds: z.array(z.string().uuid()).max(40).optional(), add: z.array(DraftFile).max(20).optional(),
  /** Admin forwarding the customer's reply: each message with its own pictures (owner 2026-11-21). */
  parts: z.array(z.object({ text: z.string().max(4000), keepFileIds: z.array(z.string().uuid()).max(40) })).max(30).optional(),
});

/** Admin's "↪ Ask customer": the words, the pictures kept, and new ones (owner 2026-11-21). */
export const askCustomerAction = safe(async function askCustomerAction(input: unknown): Promise<FlowResult> {
  const u = await cfUser();
  const p = z.object({
    id: z.string().uuid(), text: z.string().max(4000), keepFileIds: z.array(z.string().uuid()).max(40).default([]), add: z.array(DraftFile).max(20).default([]),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await askCustomer(u, p.data);
  if (res.ok) refresh();
  return res;
});

/** A picture Admin or the Filing Incharge adds while the confirmation is with them (pending until sent). */
export const createCfPictureUpload = safe(async function createCfPictureUpload(input: unknown): Promise<{ ok: true; data: UploadTarget } | { ok: false; error: string }> {
  const u = await cfUser();
  const p = z.object({
    id: z.string().uuid(), fileName: z.string().min(1).max(200), mime: z.string().max(120),
    size: z.number().int().positive().max(MAX_FILE_BYTES, MSG.fileSize),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const requestId = await canAddCfPicture(u, p.data.id);
  const prefix = requestId ? await repliesPrefix(requestId) : null;
  if (!prefix) return { ok: false, error: "This confirmation is not with you now. Refresh the list." };
  after(() => sweepPendingUploads().catch(() => undefined));
  return { ok: true, data: await cloudStorage().createUpload(`${prefix}${Date.now()}-${safeSegment(p.data.fileName)}`, p.data.mime, p.data.size, { pending: true }) };
});

/** A step on a confirmation card: Answer, Send to Admin, Send to designer, or Admin's Cancel. */
export const moveConfirmationAction = safe(async function moveConfirmationAction(input: z.input<typeof MoveInput>): Promise<FlowResult> {
  const u = await cfUser();
  const p = MoveInput.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await moveConfirmation(u, p.data);
  if (res.ok) refresh();
  return res;
});

// ── The Confirmations page (owner 2026-11-19) ─────────────────────────────────────────────────────────────────────

/** The list for a chip: Open, Confirmed or All. */
export async function confirmationsAction(status: unknown): Promise<CfRow[]> {
  const u = await cfUser();
  const s = z.enum(["open", "confirmed", "all"]).safeParse(status);
  return s.success ? listConfirmations(u, s.data) : [];
}

/** One confirmation for its side panel. */
export async function confirmationDetailAction(id: unknown): Promise<CfDetail | null> {
  const u = await cfUser();
  const p = z.string().uuid().safeParse(id);
  return p.success ? confirmationDetail(p.data, u) : null;
}

/** "+ Create confirmation": the orders this designer may ask on, and the form's Send to. */
export async function confirmationOrdersAction(q: unknown) {
  const u = await cfUser();
  const text = z.string().max(100).catch("").parse(q);
  const team = await filingTeam();
  return {
    orders: await confirmationOrders(u, text),
    adminOnly: u.department === "filing" && u.roles.includes("incharge"),
    incharge: team.find((x) => x.roles.includes("incharge") && x.id !== u.userId)?.name ?? null,
  };
}

/** Some pieces (spec 016 US2): each article's sheet rows, and the rows already held (in a C entry or a shortfall). */
export async function confirmationPieces(code: unknown) {
  const me = await cfUser();
  const x = await raisable(me, z.string().min(1).max(20).catch("").parse(code));
  if (x.error !== undefined) return null;
  const items = await db().select({ id: schema.requestItem.id, name: schema.requestItem.categoryName }).from(schema.requestItem)
    .where(eq(schema.requestItem.requestId, x.r.id)).orderBy(schema.requestItem.position);
  // Each article's parts, to hold some of a piece (owner 2026-11-20).
  const parts = await itemParts(x.r.id);
  return {
    items: await Promise.all(items.map(async (i) => ({ ...i, rows: await itemRows(x.r.id, i.id), headers: await itemHeaders(x.r.id, i.id), parts: parts[i.id] ?? [] }))),
    held: (await openPiecesOf(x.r.id)).filter((p) => p.itemId && p.rowNo).map((p) => ({ itemId: p.itemId!, rowNo: p.rowNo!, code: p.code })),
    // The Some pieces entry it will get (owner 2026-11-21); the saved one can be higher if someone saves first.
    nextCode: await nextEntryCode(db(), x.r.id, x.r.code, "C"),
  };
}

/** Reply on a ticket without closing it (owner 2026-11-19): more detail, or a question back. */
export const replyConfirmationAction = safe(async function replyConfirmationAction(input: unknown): Promise<FlowResult> {
  const u = await cfUser();
  const p = z.object({ id: z.string().uuid(), text: z.string().max(2000), channel: z.enum(["incharge_designer", "admin_incharge", "admin_designer"]).nullish() }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await replyConfirmation(u, p.data);
  if (res.ok) refresh();
  return res;
});
