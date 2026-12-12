"use server";

import { and, eq, or, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { requireCustomer } from "@/lib/auth/guards";
import { db, schema, withTx } from "@/lib/db/client";
import { createOrder } from "@/lib/requests/create-order";
import { listRequestPage, type RequestPage } from "@/lib/requests/queries";
import { awaitingPage, DATE_RANGES, latestTerms } from "@/lib/admin/queries";
import { signal } from "@/lib/realtime/signal";
import { formatCode, MAX_FILE_BYTES, MSG, validateMockupStep } from "@/lib/domain/request";
import { designKeys } from "@/lib/domain/products";
import { docsShown, productsById } from "@/lib/requests/products";
import { DraftFile, ListPageInput, MockupAdd, MockupSubmit, OrderSubmit, RequestUpload, SampleSubmit } from "@/lib/requests/schemas";
import { createSample } from "@/lib/requests/create-sample";
import { applyMockupAction, applyOrderAction, applyCustomerOnRev, applyStageDecision, approveTestPrintRev, ARTICLE_ADDED, customerMessage, requestArticleChange, requestTestPrintChange, syncStages } from "@/lib/requests/workflow";
import { cloudStorage } from "@/lib/storage";
import { sweepPendingUploads } from "@/lib/storage/pending";
import { requestFileKey, requestKeyPrefix, safeSegment } from "@/lib/storage/keys";
import type { UploadTarget } from "@/lib/storage/provider";
import { withKinds } from "@/lib/domain/history-kind";
import { safe } from "@/lib/safe-action";
import { ringStaff } from "@/lib/realtime/staff-ring";
import { todayPk } from "@/lib/domain/report-range";
import { PROOF_MAX, proofKeyPrefix, proofMime, SlipFile } from "@/lib/billing/slip";

export type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const { request, requestDesign, requestItem, requestFile, requestHistory } = schema;

/** Signed direct-upload target for a design or category file of the customer's own draft request. */
export const createRequestUpload = safe(async function createRequestUpload(input: unknown): Promise<Result<UploadTarget>> {
  const { customer } = await requireCustomer();
  const p = RequestUpload.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const existing = await db().query.request.findFirst({ where: eq(request.id, p.data.requestId) });
  if (existing) return { ok: false, error: "This request is already submitted and locked." };
  const key = requestFileKey(customer.folderSlug, p.data.requestId, p.data.folder, p.data.fileName);
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size) };
});

/**
 * The checks every mockup article goes through on submit (a new MR or "Add article"): the rules, the files are this
 * draft's, every product and style and part is still offered. Returns the cleaned items and what is needed to save them.
 */
async function checkMockupItems(d: MockupSubmit, customer: { id: string; folderSlug: string }) {
  const ruleError = validateMockupStep(d, 1, d.termsAccepted);
  if (ruleError) return { error: ruleError };
  // A card that copies another design brings no files or front/back text of its own.
  // Parts with no text and no pictures are not kept.
  const items = d.items.map((i) => (i.sameAs ? { ...i, frontDesc: "", backDesc: "", rightDesc: "", leftDesc: "", otherDesc: "", parts: [], files: [] }
    : { ...i, parts: i.parts.filter((x) => x.desc || i.files.some((f) => f.part === x.name)) }));

  const prefix = requestKeyPrefix(customer.folderSlug, d.id);
  const allFiles = items.flatMap((i) => i.files);
  if (allFiles.some((f) => !f.key.startsWith(prefix))) return { error: "A file does not belong to this request. Upload it again." };

  const categoryIds = [...new Set(items.map((i) => i.categoryId))];
  const [products, shown] = await Promise.all([productsById(categoryIds, customer.id), docsShown(customer.id, items)]);
  // Spec 017 (owner 2026-12-08): the global catalog, only the styles switched on for this customer.
  if (items.some((i) => products.get(i.categoryId)?.customerId !== null)) return { error: "An article no longer exists. Remove it and add it again." };
  // Every product has styles (owner 2026-10-27): each item names one of its product's styles.
  const badStyle = items.find((i) => !products.get(i.categoryId)!.styles.includes(i.neckStyle));
  if (badStyle) return { error: `Choose a style for ${products.get(badStyle.categoryId)!.label} from the list.` };
  // Parts are the article's own (Admin can hide one while a customer is filling the form).
  for (const i of items) {
    const offered = products.get(i.categoryId)!.parts[i.neckStyle] ?? [];
    const gone = [...i.parts.map((x) => x.name), ...i.files.flatMap((f) => (f.part ? [f.part] : []))].find((n) => !offered.includes(n));
    if (gone) return { error: `${products.get(i.categoryId)!.label}: the part "${gone}" is no longer offered. Remove it and try again.` };
  }
  const keyOf = designKeys(items);

  return { items, products, shown, keyOf, allFiles };
}

/**
 * Submits a mockup request (spec 011 product cards): validates, then writes the request, one design per card with its
 * own design, the items (style, descriptions, the size chart and pattern that applied), the files with their side
 * and the first history row in one atomic batch. Idempotent on the draft id (a double click returns the same request).
 */
export const submitMockupRequest = safe(async function submitMockupRequest(input: unknown): Promise<Result<{ code: string }>> {
  const { user, customer } = await requireCustomer();
  const p = MockupSubmit.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const d = p.data;

  const existing = await db().query.request.findFirst({ where: eq(request.id, d.id) });
  if (existing) {
    return existing.customerId === customer.id ? { ok: true, data: { code: existing.code } } : { ok: false, error: "Request not found." };
  }

  const checked = await checkMockupItems(d, customer);
  if (checked.error !== undefined) return { ok: false, error: checked.error };
  const { items, products, shown, keyOf, allFiles } = checked;

  const terms = await latestTerms(customer.id);
  const [{ n }] = await db().execute<{ n: string }>(sql`select nextval('mockup_code_seq') as n`).then((r) => r.rows);
  const code = formatCode("mockup", Number(n));

  const file = (f: (typeof allFiles)[number]) => ({ provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: user.id });
  await db().batch([
    db().insert(request).values({
      id: d.id, code, type: "mockup", customerId: customer.id, title: d.title, notes: d.notes, at: "admin",
      termsVersion: terms?.version ?? null, termsCompany: !!terms?.company,
      // Feature 013: each article of a new mockup is revised and approved on its own.
      articleWise: true, stages: ["admin"],
    }),
    db().insert(requestDesign).values(items.filter((i) => !i.sameAs)
      .map((i) => ({ requestId: d.id, key: keyOf[i.id], label: products.get(i.categoryId)!.label }))),
    db().insert(requestItem).values(items.map((i, pos) => ({
      id: i.id, requestId: d.id, position: pos, categoryId: i.categoryId, categoryName: products.get(i.categoryId)!.label,
      designKey: keyOf[i.id], notes: i.notes, itemName: i.itemName || i.neckStyle || "", neckStyle: i.neckStyle || null, frontDesc: i.frontDesc, backDesc: i.backDesc,
      rightDesc: i.rightDesc, leftDesc: i.leftDesc, otherDesc: i.otherDesc, parts: i.parts,
      stage: "admin" as const,
      sameAs: null, ...shown.get(i.id),
    }))),
    // "Same as" is set after every item exists (it points at another item of this request).
    ...items.filter((i) => i.sameAs).map((i) => db().update(requestItem).set({ sameAs: i.sameAs }).where(eq(requestItem.id, i.id))),
    ...(allFiles.length ? [db().insert(requestFile).values(
      items.flatMap((i) => i.files.map((f) => ({ requestId: d.id, scope: "item" as const, itemId: i.id, side: f.part ? "other" as const : f.side, part: f.part ?? null, ...file(f) }))),
    )] : []),
    db().insert(requestHistory).values(withKinds({ requestId: d.id, fromLabel: "Customer", toLabel: "Admin", kind: "submitted", action: "Submitted", note: d.notes, actorId: user.id })),
  ]);
  after(() => signal("admin"));
  ringStaff(code); // Offline copies of the accounts this order shows to are saved again (after the response).
  return { ok: true, data: { code } };
});

/** Spec 020: the customer sends a sample request (reference pictures and one text box). */
export const submitSampleRequest = safe(async function submitSampleRequest(input: unknown): Promise<Result<{ code: string }>> {
  const { user, customer } = await requireCustomer();
  const p = SampleSubmit.omit({ customerId: true }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  return createSample(p.data, { customer, userId: user.id, admin: false });
});

/**
 * "+ Add article" (owner 2026-11-06): the customer adds articles to one of their own article-wise mockups, e.g. a
 * short for a team whose jerseys are approved. They go through the same checks as a new MR, get the next article
 * numbers and start with Admin like a new request; the other articles are not touched. Idempotent on the item ids.
 */
export const addMockupArticles = safe(async function addMockupArticles(input: unknown): Promise<Result<{ code: string }>> {
  const { user, customer } = await requireCustomer();
  const p = MockupAdd.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const d = p.data;
  const r = await db().query.request.findFirst({ where: and(eq(request.code, d.code), eq(request.type, "mockup")) });
  if (!r || r.customerId !== customer.id) return { ok: false, error: "Request not found." };
  if (!r.articleWise) return { ok: false, error: "Articles can't be added to this older request. Send a new mockup request." };
  const have = await db().select({ id: requestItem.id, position: requestItem.position, designKey: requestItem.designKey })
    .from(requestItem).where(eq(requestItem.requestId, r.id));
  // A double click: the articles are already there.
  if (have.some((x) => d.items.some((i) => i.id === x.id))) return { ok: true, data: { code: r.code } };
  // "Same as" only between the new articles (an existing article is not copied).
  if (d.items.some((i) => i.sameAs && !d.items.some((x) => x.id === i.sameAs))) return { ok: false, error: "Remove “same as” and describe the article." };

  const checked = await checkMockupItems({ ...d, title: r.title }, customer);
  if (checked.error !== undefined) return { ok: false, error: checked.error };
  const { items, products, shown, keyOf, allFiles } = checked;
  const pos = Math.max(-1, ...have.map((x) => x.position)) + 1;
  const keyFrom = Math.max(0, ...have.map((x) => x.designKey));
  const file = (f: (typeof allFiles)[number]) => ({ provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: user.id });
  await withTx(async (tx) => {
    const own = items.filter((i) => !i.sameAs);
    if (own.length) {
      await tx.insert(requestDesign).values(own.map((i) => ({ requestId: r.id, key: keyFrom + keyOf[i.id], label: products.get(i.categoryId)!.label })));
    }
    await tx.insert(requestItem).values(items.map((i, k) => ({
      id: i.id, requestId: r.id, position: pos + k, categoryId: i.categoryId, categoryName: products.get(i.categoryId)!.label,
      designKey: keyFrom + keyOf[i.id], notes: i.notes, itemName: i.itemName || i.neckStyle || "", neckStyle: i.neckStyle || null,
      frontDesc: i.frontDesc, backDesc: i.backDesc, rightDesc: i.rightDesc, leftDesc: i.leftDesc, otherDesc: i.otherDesc, parts: i.parts,
      stage: "admin" as const, sameAs: null, ...shown.get(i.id),
    })));
    for (const i of items.filter((x) => x.sameAs)) await tx.update(requestItem).set({ sameAs: i.sameAs }).where(eq(requestItem.id, i.id));
    if (allFiles.length) {
      await tx.insert(requestFile).values(items.flatMap((i) => i.files.map((f) => ({
        requestId: r.id, scope: "item" as const, itemId: i.id, side: f.part ? "other" as const : f.side, part: f.part ?? null, ...file(f),
      }))));
    }
    // One row per new article, so Admin's bell and the article's own history say it was added.
    await tx.insert(requestHistory).values(withKinds(items.map((i) => ({
      requestId: r.id, itemId: i.id, fromLabel: "Customer", toLabel: "Admin", kind: "article_added" as const, action: ARTICLE_ADDED, note: i.notes, actorId: user.id, rev: r.rev,
    }))));
    await syncStages(tx, r.id, r.rev);
  });
  after(() => signal("admin"));
  ringStaff(r.id); // Offline copies of the accounts this order shows to are saved again (after the response).
  return { ok: true, data: { code: r.code } };
});

const CustomerAction = z.object({
  code: z.string().min(1).max(20),
  action: z.enum(["c_approve", "c_changes", "c_reply"]),
  note: z.string().max(5000),
  files: z.array(DraftFile).max(20).optional(),
});

/** Customer approves the mockup, asks for changes, or answers Admin's question (spec 004 US3/US4). */
export const customerAction = safe(async function customerAction(input: unknown): Promise<Result> {
  const { user, customer } = await requireCustomer();
  const p = CustomerAction.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const r = await db().query.request.findFirst({ where: eq(request.code, p.data.code) });
  if (!r || r.customerId !== customer.id) return { ok: false, error: "Request not found." };
  // Article-wise mockups (013) are approved article by article (decideArticle), never all at once.
  if (r.type === "mockup" && r.articleWise && p.data.action !== "c_reply") return { ok: false, error: "Approve or ask changes on each article above." };
  const common = { code: p.data.code, actor: { role: "customer" as const, ownsRequest: true }, actorId: user.id, note: p.data.note,
    files: p.data.action === "c_reply" ? p.data.files : undefined };
  // Orders: the reply to a question, or the test print decision (spec 012); the order rules check which applies.
  const res = r.type === "order"
    ? await applyOrderAction({ ...common, action: p.data.action })
    : await applyMockupAction({ ...common, action: p.data.action });
  if (res.ok) refresh();
  return res;
});

/** Customer writes to Admin about a locked request. */
const MessageInput = z.object({
  code: z.string().min(1).max(20), text: z.string().max(5000), files: z.array(DraftFile).max(10).default([]),
  replyTo: z.string().max(120).nullish(),
});

/** Customer writes to Admin about their request, with optional files (they show inside the message). */
export const messageAdmin = safe(async function messageAdmin(input: z.input<typeof MessageInput>): Promise<Result> {
  const { user, customer } = await requireCustomer();
  const p = MessageInput.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const r = await db().query.request.findFirst({ where: eq(request.code, p.data.code) });
  if (!r || r.customerId !== customer.id) return { ok: false, error: "Request not found." };
  const prefix = `${requestKeyPrefix(customer.folderSlug, r.id)}replies/`;
  if (p.data.files.some((f) => !f.key.startsWith(prefix))) return { ok: false, error: "A file does not belong to this request. Upload it again." };
  const res = await customerMessage(r.id, user.id, p.data.text, r.rev, p.data.files, p.data.replyTo ?? null);
  if (res.ok) refresh();
  return res;
});

/** Signed upload target for a file attached to a customer's message or reply on their own request. */
export const createReplyUpload = safe(async function createReplyUpload(input: unknown): Promise<Result<UploadTarget>> {
  const { customer } = await requireCustomer();
  const p = z.object({ code: z.string().min(1).max(20), fileName: z.string().min(1).max(200), mime: z.string().max(120), size: z.number().int().positive().max(MAX_FILE_BYTES, MSG.fileSize) }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const r = await db().query.request.findFirst({ where: eq(request.code, p.data.code) });
  if (!r || r.customerId !== customer.id) return { ok: false, error: "Request not found." };
  const key = `${requestKeyPrefix(customer.folderSlug, r.id)}replies/${Date.now()}-${safeSegment(p.data.fileName)}`;
  // Pending until a message has it (owner 2026-11-19); the sweep clears the ones never sent.
  after(() => sweepPendingUploads().catch(() => undefined));
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size, { pending: true }) };
});

/**
 * Submits an order (spec 005): re-checks every mockup is this customer's approved mockup (delivered, for add-ons),
 * fabrics are active, categories match the mockups, and counts pieces from the sheets; then writes the order,
 * items, sheets with rows and history in one transaction. Idempotent on the draft id.
 */
export const submitOrderRequest = safe(async function submitOrderRequest(input: unknown): Promise<Result<{ code: string }>> {
  const { user, customer } = await requireCustomer();
  const p = OrderSubmit.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const d = p.data;

  // A double click (014): the order's parts already exist under this draft id.
  const existing = await db().query.request.findFirst({ where: or(eq(request.orderGroup, d.id), eq(request.id, d.id)) });
  if (existing) return existing.customerId === customer.id ? { ok: true, data: { code: existing.groupCode ?? existing.code } } : { ok: false, error: "Request not found." };

  const made = await createOrder(d, { user, customer, by: "Customer", termsAccepted: d.termsAccepted });
  if (!made.ok) return made;
  after(() => signal("admin"));
  return { ok: true, data: { code: made.code } };
});

/** The next page of the customer's own requests (all, or only mockups / orders) as they scroll. */
/** "Not invoiced yet" (owner 2026-12-09): a page of the customer's own orders, searched on the server. */
export async function awaitingRows(input: unknown) {
  const { customer } = await requireCustomer();
  const p = z.object({ q: z.string().max(40).optional(), offset: z.number().int().min(0).max(1_000_000).optional(), range: z.enum(DATE_RANGES).optional() }).safeParse(input);
  if (!p.success) return null;
  return awaitingPage(customer.id, p.data);
}

/** The customer's own invoices, a page at a time (owner 2026-12-10). */
export async function myInvoices(input: unknown) {
  const { customer } = await requireCustomer();
  // Owner 2026-12-10: searchable and by date, like "Not Invoiced Yet".
  const p = z.object({ q: z.string().max(40).optional(), range: z.enum(DATE_RANGES).optional(), offset: z.number().int().min(0).max(1_000_000).optional() }).safeParse(input);
  if (!p.success) return null;
  const { invoicePage } = await import("@/lib/billing/queries");
  return invoicePage({ customerId: customer.id, q: p.data.q, range: p.data.range, offset: p.data.offset });
}

export async function moreMyRequests(input: unknown): Promise<RequestPage | null> {
  const { customer } = await requireCustomer();
  const p = ListPageInput.safeParse(input);
  if (!p.success) return null;
  const { sample, ...page } = p.data;
  return listRequestPage({ customerId: customer.id, sample }, page);
}

const ArticleDecisionInput = z.object({
  code: z.string().min(1).max(20),
  itemIds: z.array(z.string().uuid()).min(1).max(50),
  decision: z.enum(["ok", "changes"]),
  note: z.string().max(2000).default(""),
  /** From the chat: the article's message this answers. */
  replyTo: z.string().max(120).nullish(),
  /** A revision they were sent (picture rev), e.g. from "Earlier revisions" (owner 2026-11-05); one article only. */
  rev: z.number().int().min(1).nullish(),
});

/** Customer approves one or several articles sent to them, or asks changes on them (spec 013, each on its own). */
export const decideArticle = safe(async function decideArticle(input: unknown): Promise<Result> {
  const { user, customer } = await requireCustomer();
  const p = ArticleDecisionInput.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const { rev, ...rest } = p.data;
  if (rev != null && rest.itemIds.length !== 1) return { ok: false, error: "Answer one article at a time." };
  const res = rev != null
    ? await applyCustomerOnRev({ code: rest.code, itemId: rest.itemIds[0], rev, decision: rest.decision, note: rest.note, replyTo: rest.replyTo, actorId: user.id, customerId: customer.id })
    : await applyStageDecision({ ...rest, who: "customer", actorId: user.id, customerId: customer.id });
  if (res.ok) refresh();
  return res;
});

/** A change request on an approved article (owner 2026-11-05): approve another Rev, or changes on one. Admin decides. */
export const askArticleChange = safe(async function askArticleChange(input: unknown): Promise<Result> {
  const { user, customer } = await requireCustomer();
  const p = z.object({
    code: z.string().min(1).max(20), itemId: z.string().uuid(), rev: z.number().int().min(1),
    kind: z.enum(["approve", "changes"]), note: z.string().max(2000).default(""),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = await requestArticleChange({ ...p.data, actorId: user.id, customerId: customer.id });
  if (res.ok) refresh();
  return res;
});

/**
 * The customer's test print after-approval answers (owner 2026-11-06), like a mockup's: approve any TP Rev they were
 * sent, or ask for a change on the approved one (Admin decides).
 */
export const answerTestPrint = safe(async function answerTestPrint(input: unknown): Promise<Result> {
  const { user, customer } = await requireCustomer();
  const p = z.object({
    code: z.string().min(1).max(30), kind: z.enum(["approve", "change", "ask_approve"]), rev: z.number().int().min(1).max(999).optional(), note: z.string().max(2000).default(""),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const res = p.data.kind === "approve"
    ? (p.data.rev ? await approveTestPrintRev({ code: p.data.code, customerId: customer.id, actorId: user.id, rev: p.data.rev }) : { ok: false as const, error: "Choose the test print." })
    : p.data.rev ? await requestTestPrintChange({ code: p.data.code, customerId: customer.id, actorId: user.id, note: p.data.note, rev: p.data.rev,
      kind: p.data.kind === "ask_approve" ? "approve" : "changes" }) : { ok: false as const, error: "Choose the test print." };
  if (res.ok) refresh();
  return res;
});

// ---------- Payment proofs (owner 2026-12-10) ----------

/** Signed upload target for the customer's payment proof (a bank slip, SWIFT copy or screenshot). */
export const createProofUpload = safe(async function createProofUpload(input: unknown): Promise<Result<UploadTarget>> {
  const { customer } = await requireCustomer();
  const p = z.object({ fileName: z.string().min(1).max(200), mime: z.string().max(120), size: z.number().int().positive().max(PROOF_MAX, "The file must be 20 MB or smaller.") }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  if (!proofMime(p.data.mime, p.data.fileName)) return { ok: false, error: "Send a photo (JPG, PNG, WEBP, HEIC) or a PDF." };
  const key = `${proofKeyPrefix(customer.folderSlug)}${Date.now()}-${safeSegment(p.data.fileName)}`;
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size) };
});

const ProofIn = z.object({
  currency: z.enum(["USD", "PKR"]),
  amount: z.number().int().min(1, "Write the amount you sent.").max(1_000_000_000),
  paidOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the date you paid."),
  reference: z.string().trim().max(80).optional(),
  invoices: z.array(z.string().regex(/^INV-\d+$/)).max(50).default([]),
  file: SlipFile,
});

/**
 * The customer tells J&S they paid (owner 2026-12-10): amount, date, the proof; nothing is paid until Admin checks the
 * bank and confirms. Rings Admin's screens (Billing's count).
 */
export const sendPaymentProof = safe(async function sendPaymentProof(input: unknown): Promise<Result> {
  const { user, customer } = await requireCustomer();
  const p = ProofIn.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const d = p.data;
  if (d.currency === "PKR" && d.amount % 100) return { ok: false, error: "Rupees are whole numbers." };
  if (!d.file.key.startsWith(proofKeyPrefix(customer.folderSlug)) || !proofMime(d.file.mime, d.file.key)) return { ok: false, error: "Upload the payment slip again." };
  if (d.paidOn > todayPk()) return { ok: false, error: "The date can't be in the future." };
  if (d.invoices.length) {
    const mine = await db().select({ code: schema.invoice.code }).from(schema.invoice)
      .where(and(eq(schema.invoice.customerId, customer.id), eq(schema.invoice.currency, d.currency)));
    if (d.invoices.some((c) => !mine.some((m) => m.code === c))) return { ok: false, error: "An invoice was not found. Open the page again." };
  }
  // staff-ring: none. Proofs show only on Billing (Admin, online only); its count rings with signal("admin").
  await db().insert(schema.paymentProof).values({
    customerId: customer.id, currency: d.currency, amount: d.amount, paidOn: d.paidOn, reference: d.reference || null,
    invoices: d.invoices, fileProvider: d.file.provider, fileKey: d.file.key, fileName: d.file.name, fileMime: d.file.mime,
    fileSize: d.file.size, sentBy: user.id,
  });
  after(() => signal("admin"));
  refresh();
  return { ok: true };
});

/** The customer's sent payment slips, newest first (the Balance due card shows the latest one's state). */
export async function myProofs(input: unknown) {
  const { customer } = await requireCustomer();
  const p = z.object({ offset: z.number().int().min(0).max(1_000_000).optional() }).safeParse(input);
  if (!p.success) return null;
  const { proofPage } = await import("@/lib/billing/queries");
  return proofPage({ customerId: customer.id, offset: p.data.offset });
}
