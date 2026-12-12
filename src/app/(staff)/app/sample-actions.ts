"use server";

import { and, eq, sql } from "drizzle-orm";
import { after } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { db, schema, withTx } from "@/lib/db/client";
import { SAMPLE_APPROVED, SAMPLE_DECLINED, withKinds } from "@/lib/domain/history-kind";
import { customerCatalog, docsShown, productsById, type CatalogProduct } from "@/lib/requests/products";
import { signal } from "@/lib/realtime/signal";
import { ringStaff } from "@/lib/realtime/staff-ring";
import { safe } from "@/lib/safe-action";
import { DraftFile, RequestUpload } from "@/lib/requests/schemas";
import { cloudStorage } from "@/lib/storage";
import { requestFileKey, requestKeyPrefix } from "@/lib/storage/keys";
import type { UploadTarget } from "@/lib/storage/provider";
import { activeSizeNames, orderFabrics } from "@/lib/admin/queries";
import { expandRows, qtyOf, sizeCounts } from "@/lib/domain/sheet";
import { fabricLabel } from "@/lib/domain/products";
import type { Pick, PickCategory } from "@/lib/domain/order";
import { partCode } from "@/lib/domain/sub-orders";
import { estimateOrder } from "@/lib/requests/estimate";
import { itemTitle } from "@/lib/domain/request";
import { applyStageDecision } from "@/lib/requests/workflow";

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const { request, requestDesign, requestItem, requestHistory } = schema;


/**
 * Spec 020: a sample still waiting for Admin's decision (no articles yet, with Admin). Anything else has moved on: a
 * second Admin, or a second click, gets "already decided".
 */
async function openSample(code: string) {
  const r = await db().query.request.findFirst({ where: and(eq(request.code, code), eq(request.sample, true), eq(request.type, "mockup")) });
  if (!r) return { error: "Sample not found." } as const;
  const [{ n }] = await db().select({ n: sql<number>`count(*)::int` }).from(requestItem).where(eq(requestItem.requestId, r.id));
  if (n > 0 || r.at !== "admin") return { error: "This sample was already decided. Refresh the page." } as const;
  return { r } as const;
}

/** The products and styles that can go on this sample: only the styles switched on for its customer. */
export const sampleProducts = safe(async function sampleProducts(code: string): Promise<Result<CatalogProduct[]>> {
  await requireAdmin();
  const s = await openSample(String(code));
  if ("error" in s) return { ok: false, error: s.error! };
  const catalog = await customerCatalog(s.r.customerId);
  // The customer's own mockup picker (spec 017: only styles switched on for them).
  return { ok: true, data: catalog.filter((p) => p.styles.length) };
});

const customerFolder = (id: string) => db().query.customer.findFirst({ where: eq(schema.customer.id, id), columns: { folderSlug: true } });

/**
 * Admin's own pictures for an article while approving a sample (owner 2026-12-12: besides the customer's), into the
 * sample's folder of that customer. Only while the sample still waits for the decision.
 */
export const sampleUpload = safe(async function sampleUpload(code: string, input: unknown): Promise<Result<UploadTarget>> {
  await requireAdmin();
  const p = RequestUpload.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const s = await openSample(String(code));
  if ("error" in s) return { ok: false, error: s.error! };
  const c = await customerFolder(s.r.customerId);
  if (!c) return { ok: false, error: "Customer not found." };
  const key = requestFileKey(c.folderSlug, s.r.id, "items", p.data.fileName);
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size) };
});

const Approve = z.object({
  code: z.string().min(1).max(20),
  products: z.array(z.object({
    id: z.string().uuid(),
    categoryId: z.string().uuid(),
    style: z.string().min(1, "Choose a style for every product.").max(120),
    /** The article's mockup description (owner 2026-12-12: filled from the customer's text, Admin edits it). */
    desc: z.string().trim().max(5000).default(""),
    /** Which of the sample's reference pictures are for this article. */
    fileIds: z.array(z.string().uuid()).max(50).default([]),
    /** Admin's own pictures for this article (sampleUpload). */
    uploads: z.array(DraftFile).max(50).default([]),
  })).min(1, "Add at least one product.").max(20),
});

/**
 * Spec 020 (owner 2026-12-12): Admin approves a sample with its products. Each becomes one article of the sample
 * (Category → Product → Style, with what changes as its note), its own design after the reference pictures (design 1),
 * waiting with Admin. From there it is an article-wise mockup: Admin gives the articles to the Mockup Incharge or a
 * designer with "Assign To…", as for any mockup.
 */
export const approveSample = safe(async function approveSample(input: unknown): Promise<Result> {
  const { user } = await requireAdmin();
  const p = Approve.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const s = await openSample(p.data.code);
  if ("error" in s) return { ok: false, error: s.error! };
  const r = s.r;
  const items = p.data.products.map((x) => ({ ...x, neckStyle: x.style }));
  // Only the sample's own reference pictures can go on its articles.
  const refs = await db().select().from(schema.requestFile).where(and(eq(schema.requestFile.requestId, r.id), eq(schema.requestFile.scope, "design")));
  const ref = new Map(refs.map((x) => [x.id, x] as const));
  if (items.some((i) => i.fileIds.some((id) => !ref.has(id)))) return { ok: false, error: "A picture is no longer on this sample. Close and open it again." };
  const folder = await customerFolder(r.customerId);
  const prefix = folder ? requestKeyPrefix(folder.folderSlug, r.id) : "\0";
  if (items.some((i) => i.uploads.some((u) => !u.key.startsWith(prefix)))) return { ok: false, error: "A file does not belong to this sample. Upload it again." };
  // Only products and styles switched on for this customer (spec 017: a style is on only with their size spec).
  const products = await productsById([...new Set(items.map((i) => i.categoryId))], r.customerId);
  const bad = items.find((i) => !products.get(i.categoryId)?.styles.includes(i.style));
  if (bad) return { ok: false, error: `${products.get(bad.categoryId)?.label ?? "A product"}: the style “${bad.style}” is not on for this customer.` };
  const shown = await docsShown(r.customerId, items);
  await withTx(async (tx) => {
    // Design 1 is the reference pictures; each product is its own design after it.
    await tx.insert(requestDesign).values(items.map((i, n) => ({ requestId: r.id, key: n + 2, label: products.get(i.categoryId)!.label })));
    await tx.insert(requestItem).values(items.map((i, n) => ({
      id: i.id, requestId: r.id, position: n, categoryId: i.categoryId, categoryName: products.get(i.categoryId)!.label,
      designKey: n + 2, notes: i.desc, itemName: i.style, neckStyle: i.style, parts: [], stage: "admin" as const, ...shown.get(i.id),
    })));
    // The chosen reference pictures show on each article, as a customer's own mockup pictures (same stored file).
    const pics = items.flatMap((i) => i.fileIds.map((id) => {
      const x = ref.get(id)!;
      return { requestId: r.id, scope: "item" as const, itemId: i.id, side: "ideal" as const, provider: x.provider, key: x.key, name: x.name, mime: x.mime, size: x.size, uploadedBy: user.id };
    }));
    const own = items.flatMap((i) => i.uploads.map((u) => ({
      requestId: r.id, scope: "item" as const, itemId: i.id, side: "ideal" as const, provider: u.provider, key: u.key, name: u.name, mime: u.mime, size: u.size, uploadedBy: user.id,
    })));
    if (pics.length || own.length) await tx.insert(schema.requestFile).values([...pics, ...own]);
    await tx.insert(requestHistory).values(withKinds({
      requestId: r.id, fromLabel: "Admin", toLabel: "Admin", kind: "sample_approved", action: SAMPLE_APPROVED, actorId: user.id,
      note: items.map((i) => `${products.get(i.categoryId)!.label} · ${i.style}`).join("\n"),
    }));
    // It stays with Admin (at admin, stages [admin]) like a mockup just sent by a customer.
  });
  after(() => signal("admin"));
  ringStaff(r.code);
  return { ok: true };
});

const Decline = z.object({ code: z.string().min(1).max(20), reason: z.string().trim().min(1, "Write why, so the customer knows.").max(2000) });

/** Spec 020: Admin declines a sample with a reason the customer sees; it is closed. */
export const declineSample = safe(async function declineSample(input: unknown): Promise<Result> {
  const { user } = await requireAdmin();
  const p = Decline.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const s = await openSample(p.data.code);
  if ("error" in s) return { ok: false, error: s.error! };
  await db().batch([
    db().update(request).set({ at: "cancelled", stages: [], openMessage: false }).where(eq(request.id, s.r.id)),
    db().insert(requestHistory).values(withKinds({
      requestId: s.r.id, fromLabel: "Admin", toLabel: "Customer", kind: "sample_declined", action: SAMPLE_DECLINED, note: p.data.reason, actorId: user.id,
    })),
  ]);
  after(() => signal("admin"));
  ringStaff(s.r.code);
  return { ok: true };
});

/**
 * The fabrics for a sample article's "✓ Approve design" (owner 2026-12-12): every active one, since Admin makes the
 * sample, not only the customer's. Sizes are free, as on an order sheet.
 */
export const sampleOrderOptions = safe(async function sampleOrderOptions(code: string): Promise<Result<{ fabrics: string[]; sizes: string[] }>> {
  await requireAdmin();
  const r = await db().query.request.findFirst({ where: and(eq(request.code, String(code)), eq(request.sample, true), eq(request.type, "mockup")) });
  if (!r) return { ok: false, error: "Sample not found." };
  const [fabrics, sizes] = await Promise.all([orderFabrics(r.customerId, true), activeSizeNames()]);
  return { ok: true, data: { fabrics: fabrics.map(fabricLabel), sizes } };
});

const SampleLine = z.object({
  itemId: z.string().uuid(),
  fabric: z.string().trim().min(1, "Choose the fabric.").max(80),
  /** As on an order (owner 2026-12-12): Normal unless Neon is chosen. */
  colorType: z.enum(["normal", "neon"]).default("normal"),
  /** The order sheet, as on an order (owner 2026-12-12): any sizes, a row per player or a size with its Qty. */
  sheet: z.object({ headers: z.array(z.string().max(200)).max(60), rows: z.array(z.record(z.string().max(200), z.string().max(1000))).max(2000) }),
});

/**
 * A sample article's "✓ Approve design" (spec 020, owner 2026-12-12): the order is given on approve. Admin (and Super
 * Admin) gives its fabric, color type and order sheet; the design is approved and its part SR-n-k is made at Admin, to go
 * the whole order flow (no test print, no deadline). An article approved before this step had it ("Place sample order")
 * only gets its order. Everything is checked before anything moves.
 */
export const approveSampleDesign = safe(async function approveSampleDesign(input: unknown): Promise<Result<{ codes: string[] }>> {
  const s = await requireAdmin();
  const one = SampleLine.extend({ code: z.string().min(1).max(20) }).safeParse(input);
  if (!one.success) return { ok: false, error: one.error.issues[0].message };
  const p = { data: { code: one.data.code, lines: [one.data] } };
  const r = await db().query.request.findFirst({ where: and(eq(request.code, p.data.code), eq(request.sample, true), eq(request.type, "mockup")) });
  if (!r) return { ok: false, error: "Sample not found." };
  const items = await db().select().from(requestItem).where(eq(requestItem.requestId, r.id));
  const fabrics = (await orderFabrics(r.customerId, true)).map(fabricLabel);
  const ordered = new Set((await db().select({ id: requestItem.sourceItemId }).from(requestItem).innerJoin(request, eq(request.id, requestItem.requestId))
    .where(and(eq(request.type, "order"), eq(request.groupCode, r.code)))).map((x) => x.id));
  if (new Set(p.data.lines.map((l) => l.itemId)).size !== p.data.lines.length) return { ok: false, error: "An article is chosen twice." };
  const lines = [];
  for (const l of p.data.lines) {
    const item = items.find((i) => i.id === l.itemId);
    if (!item) return { ok: false, error: "An article is no longer on this sample. Close and open it again." };
    const name = itemTitle(items, item.id);
    if (item.stage !== "approved" && item.stage !== "admin") return { ok: false, error: `${name} is not waiting for your approval. Refresh the page.` };
    if (ordered.has(item.id)) return { ok: false, error: `${name} already has its sample order. Refresh the page.` };
    if (!fabrics.includes(l.fabric)) return { ok: false, error: `${name}: choose a fabric from the list.` };
    // Empty rows left in the form are dropped; every other row needs its size and Qty.
    const given = { headers: l.sheet.headers, rows: l.sheet.rows.filter((x) => Object.values(x).some((v) => v.trim())) };
    const bad = given.rows.findIndex((x) => !x.Size?.trim() || !((qtyOf(x) ?? 0) >= 1));
    if (bad >= 0) return { ok: false, error: `${name}, row ${bad + 1}: write its size and Qty.` };
    if (!given.rows.length) return { ok: false, error: `${name}: add at least one row with its size and Qty.` };
    const flat = expandRows(given);
    if (flat.rows.length > 2000) return { ok: false, error: `${name}: up to 2000 pieces.` };
    lines.push({ l, item, given, flat, sizes: sizeCounts(given.rows) });
  }

  // The design is approved now (not before the order details were checked); an already approved one skips this.
  for (const x of lines.filter((x) => x.item.stage === "admin")) {
    const res = await applyStageDecision({ code: r.code, itemIds: [x.item.id], decision: "ok", note: "", who: "admin", actorId: s.user.id, approveNow: true });
    if (!res.ok) return res;
  }
  const [{ n }] = await db().select({ n: sql<number>`count(*)::int` }).from(request).where(and(eq(request.groupCode, r.code), eq(request.type, "order")));
  const parts = await Promise.all(lines.map(async (x, k) => {
    const code = partCode(r.code, n + k + 1);
    // The estimate reads the article's product and style from the sample's article, as for an order from a mockup.
    const pk = { code: r.code, categories: [], sheets: [{ no: 1, mode: "sheet" as const, sheet: x.given }] } as unknown as Pick;
    const c = { itemId: x.item.id, categoryName: x.item.categoryName, fabric: x.l.fabric, sheetNo: 1 } as PickCategory;
    return { ...x, partNo: n + k + 1, code, estimate: await estimateOrder(r.customerId, [{ part: code, pk, c }], false) };
  }));
  await withTx(async (tx) => {
    for (const x of parts) {
      const partId = crypto.randomUUID();
      await tx.insert(request).values({
        id: partId, code: x.code, orderGroup: r.id, groupCode: r.code, partNo: x.partNo, type: "order", kind: "new", customerId: r.customerId,
        title: r.title, notes: "", at: "admin", sample: true, parentCodes: [r.code], termsVersion: r.termsVersion, termsCompany: r.termsCompany,
      });
      await tx.insert(requestDesign).values({ requestId: partId, key: 1, label: `${r.code} · ${r.title}` });
      await tx.insert(requestItem).values({
        id: crypto.randomUUID(), requestId: partId, position: 0, designKey: 1, categoryName: x.item.categoryName, categoryId: x.item.categoryId ?? undefined,
        neckStyle: x.item.neckStyle ?? undefined, fabric: x.l.fabric, colorType: x.l.colorType, mockupCode: r.code, sheetNo: 1, sizes: x.sizes,
        sourceItemId: x.item.id, itemName: x.item.itemName,
      });
      // Saved as an order's sheet filled online: one row per piece for production (shortfalls work the same), and as given.
      const [sheet] = await tx.insert(schema.orderSheet).values({
        requestId: partId, mockupCode: r.code, sheetNo: 1, mode: "sheet", fileName: "Filled online", headers: x.flat.headers, sizes: x.sizes,
        given: { headers: x.given.headers, rows: x.given.rows },
      }).returning({ id: schema.orderSheet.id });
      for (let k = 0; k < x.flat.rows.length; k += 500) {
        await tx.insert(schema.orderSheetRow).values(x.flat.rows.slice(k, k + 500).map((data, j) => ({ sheetId: sheet.id, rowNo: k + j + 1, data })));
      }
      await tx.insert(requestHistory).values(withKinds({
        requestId: partId, fromLabel: "Admin", toLabel: "Admin", kind: "submitted", action: "Submitted", actorId: s.user.id,
        note: `Sample order · ${x.l.fabric}${x.l.colorType === "neon" ? " · Neon" : ""} · ${Object.entries(x.sizes).map(([k, q]) => `${q} × ${k}`).join(", ")}`,
      }));
      await tx.insert(schema.orderEstimate).values({ customerId: r.customerId, orderCode: x.code, ...x.estimate });
    }
  });
  after(() => signal("admin"));
  for (const x of parts) ringStaff(x.code, [r.code]);
  return { ok: true, data: { codes: parts.map((x) => x.code) } };
});
