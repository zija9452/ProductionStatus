import { and, eq, isNull, sql } from "drizzle-orm";
import { db, schema, withTx } from "@/lib/db/client";
import { categorySizes, OLD_DESIGN, orderTitle, validateOrderStep } from "@/lib/domain/order";
import { ON_HOLD_ACTION, ON_HOLD_LABEL, partCode, splitOrder } from "@/lib/domain/sub-orders";
import { expandRows, sheetSizes } from "@/lib/domain/sheet";
import { formatCode } from "@/lib/domain/request";
import { fabricLabel } from "@/lib/domain/products";
import { latestTerms, orderFabrics } from "@/lib/admin/queries";
import { approvedMockups } from "@/lib/requests/queries";
import { productsById } from "@/lib/requests/products";
import { requestKeyPrefix } from "@/lib/storage/keys";
import type { OrderSubmit } from "@/lib/requests/schemas";
import { withKinds } from "@/lib/domain/history-kind";
import { ringStaff } from "@/lib/realtime/staff-ring";
import { estimateOrder } from "@/lib/requests/estimate";

const { request, requestDesign, requestItem, requestFile, requestHistory, orderSheet, orderSheetRow } = schema;

/** What only Admin's "+ Add Order" sets (owner 2026-11-14). */
export type OrderExtra = {
  neededBy: string | null;
  compensation: "none" | "redo" | "missing" | "discounted";
  discountType: "percentage" | "flat" | null;
  discount: number | null;
};

/**
 * Writes an order for a customer (spec 005, 014 parts): re-checks every mockup is the customer's approved mockup
 * (delivered, for add-ons), fabrics are active, categories match, then writes the parts, items, sheets and history in
 * one transaction. The customer's own wizard (`by: "Customer"`) and Admin's "+ Add Order" (`by: "Admin"`) both use it.
 */
export async function createOrder(d: OrderSubmit, by: {
  user: { id: string }; customer: { id: string; folderSlug: string }; by: "Customer" | "Admin"; termsAccepted: boolean; extra?: OrderExtra;
}): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  const ruleError = validateOrderStep(d, 3, by.termsAccepted);
  if (ruleError) return { ok: false, error: ruleError };

  const mockups = await approvedMockups(by.customer.id);
  const byCode = new Map(mockups.map((m) => [m.code, m]));
  // Old designs (owner 2026-10-28): any offered product, with at least one picture uploaded for this order.
  // Spec 017 (owner 2026-12-08): the global catalog. A customer only the styles and fabrics switched on for them;
  // Admin's "+ Add Order" every active one.
  const forCustomer = by.by === "Admin" ? undefined : by.customer.id;
  const products = new Map((await db().select({ id: schema.category.id, name: schema.category.name }).from(schema.category)
    .where(and(eq(schema.category.active, true), isNull(schema.category.customerId)))).map((c) => [c.id, c.name]));
  const prefix = requestKeyPrefix(by.customer.folderSlug, d.id);
  // Old designs: the product's styles (spec 017: category → article → style).
  const oldIds = [...new Set(d.picks.filter((x) => x.code === OLD_DESIGN).flatMap((x) => x.categories.flatMap((c) => (c.categoryId ? [c.categoryId] : []))))];
  const oldStyles = await productsById(oldIds, forCustomer);
  for (const pk of d.picks) {
    if (pk.code === OLD_DESIGN) {
      for (const c of pk.categories) {
        if (!c.categoryId || !products.has(c.categoryId)) return { ok: false, error: "Old design: choose the article again." };
        if (!c.style || !oldStyles.get(c.categoryId)?.styles.includes(c.style)) return { ok: false, error: `Old design: choose the style for ${products.get(c.categoryId)} (remove it and add it again).` };
        if (!c.team?.trim()) return { ok: false, error: `Old design: write the team name for ${c.categoryName} (remove it and add it again).` };
        if (!c.files?.length) return { ok: false, error: `Old design: add a picture for ${c.categoryName}.` };
        if (c.files.some((f) => !f.key.startsWith(prefix))) return { ok: false, error: "A picture does not belong to this order. Upload it again." };
      }
      continue;
    }
    const m = byCode.get(pk.code);
    if (!m) return { ok: false, error: `${pk.code} is not one of your approved mockups.` };
    // Any of its approved articles, one or more (owner 2026-10-28: each article is chosen on its own).
    const want = new Map(m.categories.map((c) => [c.itemId, c]));
    if (!pk.categories.length || new Set(pk.categories.map((c) => c.itemId)).size !== pk.categories.length
      || pk.categories.some((c) => !want.has(c.itemId))) {
      return { ok: false, error: `${pk.code}: its approved articles changed. Go back and choose the articles again.` };
    }
    // An article still in design (014) can be ordered new, never as an add-on (only delivered articles are).
    if (d.kind === "addon" && pk.categories.some((c) => want.get(c.itemId)!.status === "pending")) {
      return { ok: false, error: "Only delivered articles can be an add-on." };
    }
    if (d.kind === "addon" && pk.categories.some((c) => !want.get(c.itemId)!.deliveredIn.length)) {
      return { ok: false, error: `${pk.code}: an article has not been delivered yet, so it can't be an add-on.` };
    }
  }
  if (new Set(d.picks.map((x) => x.code)).size !== d.picks.length) return { ok: false, error: "A mockup is chosen twice." };
  if (d.picks.some((pk) => pk.sheets.some((s) => s.original && !s.original.key.startsWith(prefix)))) return { ok: false, error: "An order sheet does not belong to this order. Upload it again." };
  // Spec 017 (owner 2026-11-24): the line keeps the fabric with its GSM ("Polyzone 160 GSM"), as it was when ordered,
  // so the job sheet, every stage, shipment and the reports show it.
  // The form sends the label (owner 2026-11-25: "Polyzone" may be 130, 160 and 200 GSM, each its own choice).
  const active = new Set(await orderFabrics(by.customer.id, !forCustomer).then((f) => f.map(fabricLabel)));
  const badFabric = d.picks.flatMap((x) => x.categories).find((c) => !active.has(c.fabric));
  if (badFabric) return { ok: false, error: `Choose a fabric from the list for ${badFabric.categoryName}.` };

  const terms = await latestTerms(by.customer.id);
  const [{ n }] = (await db().execute<{ n: string }>(sql`select nextval('order_code_seq') as n`)).rows;
  const code = formatCode("order", Number(n));
  const titleOf = (code: string) => (code === OLD_DESIGN ? "Old design" : byCode.get(code)!.title);
  // Old designs are named by their team (owner 2026-11-11).
  const oldTeams = [...new Set(d.picks.find((x) => x.code === OLD_DESIGN)?.categories.map((c) => c.team!.trim()) ?? [])];
  const title = orderTitle(d.picks.flatMap((x) => (x.code === OLD_DESIGN ? oldTeams : [titleOf(x.code)])), d.kind);

  // One part per article (014, owner 2026-11-06): OR-n-1, OR-n-2 … each its own order row with its item, its sheet
  // and its history, so every part moves through production on its own. `code` is the whole order's number.
  const lines = d.picks.flatMap((pk, pi) => pk.categories.map((c) => ({
    pk, pi, c, old: pk.code === OLD_DESIGN,
    // Its design is not approved yet: the part waits on hold until it is (014).
    pending: pk.code !== OLD_DESIGN && byCode.get(pk.code)!.categories.find((x) => x.itemId === c.itemId)?.status === "pending",
  })));
  const parts = splitOrder(lines, d.kind);
  // Owner 2026-12-09: the order's estimate from the price list as it is now (per piece, + rush), kept with the order.
  const estimate = await estimateOrder(by.customer.id, parts.map((x) => ({ part: partCode(code, x.partNo), pk: x.pk, c: x.c })), d.rush);
  // The old-design mockups made below: rung too, so Mockup Incharge's offline copy has them (live test 2026-12-05).
  const madeMockups: string[] = [];
  await withTx(async (tx) => {
    // Old designs (owner 2026-11-11): one mockup per team, already approved, made as the order goes. Its articles are
    // the customer's old designs with their pictures (Rev 1); staff may add the office pictures to it later, and once
    // delivered it is offered for Add-on like any mockup. Each order line makes one of its articles.
    const oldLine = new Map<string, { mrCode: string; mrItemId: string }>();
    const oldCats = d.picks.find((x) => x.code === OLD_DESIGN)?.categories ?? [];
    for (const team of oldTeams) {
      const cats = oldCats.filter((c) => c.team!.trim() === team);
      const mrId = crypto.randomUUID();
      const [{ n: mn }] = (await tx.execute<{ n: string }>(sql`select nextval('mockup_code_seq') as n`)).rows;
      const mrCode = formatCode("mockup", Number(mn));
      madeMockups.push(mrCode);
      await tx.insert(request).values({
        id: mrId, code: mrCode, type: "mockup", customerId: by.customer.id, title: team, at: "done", rev: 1, sentRev: 1,
        articleWise: true, stages: [], oldDesign: true, termsVersion: terms?.version ?? null, termsCompany: !!terms?.company,
      });
      await tx.insert(requestDesign).values(cats.map((c, k) => ({ requestId: mrId, key: k + 1, label: products.get(c.categoryId!)! })));
      for (const [k, c] of cats.entries()) {
        const mrItemId = crypto.randomUUID();
        oldLine.set(c.itemId, { mrCode, mrItemId });
        await tx.insert(requestItem).values({
          id: mrItemId, requestId: mrId, position: k, designKey: k + 1, categoryId: c.categoryId!, categoryName: products.get(c.categoryId!)!, neckStyle: c.style,
          notes: c.note ?? "", stage: "approved", approvedRev: 1, approvedBy: "customer",
        });
        // The customer's main picture first (owner 2026-11-11: "Make main" in the Old design pop-up).
        const mainId = c.files!.find((f) => f.mime.startsWith("image/"))?.id;
        await tx.insert(requestFile).values(c.files!.map((f) => ({
          requestId: mrId, scope: "mockup_rev" as const, rev: 1, itemId: mrItemId, provider: f.provider, key: f.key, name: f.name,
          mime: f.mime, size: f.size, uploadedBy: by.user.id, isMain: f.id === mainId,
        })));
      }
      // Not a bell for anyone: the order itself goes to Admin.
      await tx.insert(requestHistory).values(withKinds({ requestId: mrId, fromLabel: by.by, toLabel: "Old design", kind: "old_design_ordered", action: `Old design ordered in ${code}`, actorId: by.user.id, rev: 1 }));
    }
    for (const part of parts) {
      const { pk, c, old } = part;
      const src = old ? oldLine.get(c.itemId)! : null;
      // The mockup this line comes from: an old design's new mockup, else the one chosen.
      const lineCode = src?.mrCode ?? pk.code;
      const partId = crypto.randomUUID();
      // Each part carries its own article's note (owner 2026-11-12), not one note on every part.
      const partNote = c.orderNote?.trim() ?? "";
      await tx.insert(request).values({
        id: partId, code: partCode(code, part.partNo), orderGroup: d.id, groupCode: code, partNo: part.partNo,
        type: "order", kind: d.kind, customerId: by.customer.id, title, notes: partNote, at: part.hold ? "hold" : "admin",
        holdItemId: part.hold ? c.itemId : null,
        rush: d.rush, neededBy: by.extra?.neededBy ?? null, compensation: by.extra?.compensation ?? "none",
        discountType: by.extra?.discountType ?? null, discount: by.extra?.discount == null ? null : String(by.extra.discount),
        parentCodes: [lineCode], oldDesign: old, termsVersion: terms?.version ?? null, termsCompany: !!terms?.company,
      });
      await tx.insert(requestDesign).values({ requestId: partId, key: 1, label: old ? `Old design · ${c.team!.trim()}` : `${pk.code} · ${titleOf(pk.code)}` });
      const itemId = crypto.randomUUID();
      await tx.insert(requestItem).values({
        id: itemId, requestId: partId, position: 0, designKey: 1,
        categoryName: old ? products.get(c.categoryId!)! : c.categoryName, categoryId: old ? c.categoryId! : undefined, neckStyle: old ? c.style : undefined,
        fabric: c.fabric, colorType: c.colorType ?? "normal", mockupCode: lineCode, sheetNo: c.sheetNo, sizes: categorySizes(pk, c),
        // 013: the approved mockup article this line makes (its picture), and the customer's name for it. Old design
        // (owner 2026-11-11): the article of the mockup made for it above, which holds the pictures.
        sourceItemId: src?.mrItemId ?? c.itemId, itemName: old ? "" : byCode.get(pk.code)!.categories.find((x) => x.itemId === c.itemId)?.itemName ?? "",
        notes: old ? c.note ?? "" : undefined,
      });
      // The article's own order sheet (one per article since 2026-11-06); one row per piece for staff and production.
      const s = pk.sheets.find((x) => x.no === c.sheetNo);
      if (s) {
        const flat = s.mode === "sheet" && s.sheet ? expandRows(s.sheet) : null;
        const [sheet] = await tx.insert(orderSheet).values({
          requestId: partId, mockupCode: lineCode, sheetNo: s.no, mode: s.mode, fileName: s.fileName ?? null,
          headers: flat?.headers ?? [], sizes: sheetSizes(s),
          // As the customer gave it, with Qty (owner 2026-11-06), for showing; the rows below are one per piece.
          given: s.mode === "sheet" && s.sheet ? { headers: s.sheet.headers, rows: s.sheet.rows, colors: s.sheet.colors, exact: s.sheet.exact } : null,
          original: s.mode === "sheet" && s.original ? { provider: s.original.provider, key: s.original.key, name: s.original.name, mime: s.original.mime, size: s.original.size } : null,
        }).returning({ id: orderSheet.id });
        const rows = flat?.rows ?? [];
        for (let k = 0; k < rows.length; k += 500) {
          await tx.insert(orderSheetRow).values(rows.slice(k, k + 500).map((data, j) => ({ sheetId: sheet.id, rowNo: k + j + 1, data })));
        }
      }
      await tx.insert(requestHistory).values(withKinds({ requestId: partId, fromLabel: by.by, toLabel: part.hold ? ON_HOLD_LABEL : "Admin", kind: "submitted", action: "Submitted", note: partNote, actorId: by.user.id }));
      // A held part is not Admin's work yet: its history says why it waits (not a bell for Admin).
      if (part.hold) {
        await tx.insert(requestHistory).values(withKinds({ requestId: partId, fromLabel: by.by, toLabel: ON_HOLD_LABEL, kind: "on_hold", action: ON_HOLD_ACTION, note: `${pk.code} · A${byCode.get(pk.code)!.categories.find((x) => x.itemId === c.itemId)?.n ?? ""}`, actorId: by.user.id }));
      }
    }
    await tx.insert(schema.orderEstimate).values({ customerId: by.customer.id, orderCode: code, ...estimate });
  });
  ringStaff(code, madeMockups); // Offline copies of the accounts this order shows to are saved again (after the response).
  return { ok: true, code };
}
