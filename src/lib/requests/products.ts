import { and, asc, eq, inArray, isNull, or } from "drizzle-orm";
import { activeStyles, byOrder, docUrl, enabledStyleIds } from "@/lib/admin/queries";
import { db, schema } from "@/lib/db/client";
import { pickDoc, pickDocs, type SizeChart } from "@/lib/domain/products";

const { category, articleGroup, customerDoc } = schema;
type Doc = typeof customerDoc.$inferSelect;

/**
 * Size charts or mockup patterns that can apply to this customer: their own and the company defaults. Size specs are
 * only the customer's own (owner 2026-12-08: the global catalog has none; old company charts are no longer picked).
 */
async function docsFor(customerId: string, kind: "size_chart" | "mockup_pattern" | "piece_photo" | "product_cover", categoryIds?: string[]) {
  return db().select().from(customerDoc).where(and(
    eq(customerDoc.kind, kind),
    kind === "size_chart" ? eq(customerDoc.customerId, customerId) : or(eq(customerDoc.customerId, customerId), isNull(customerDoc.customerId)),
    categoryIds ? inArray(customerDoc.categoryId, categoryIds) : undefined,
  )).orderBy(...byOrder(customerDoc.sortOrder), asc(customerDoc.name));
}

export type CatalogDoc = { id: string; name: string; url: string | null; mime: string | null };
export type CatalogChart = CatalogDoc & { chart: SizeChart | null };
export type CatalogProduct = {
  /** `styles`: the product's style names (every offered product has at least one, owner 2026-10-27). */
  id: string; name: string; label: string; styles: string[];
  /** Spec 017: none of its styles is switched on for this customer (only in Admin's "+ Add Order"). */
  global: boolean;
  /** By style: the customer's own size charts for it, else the company ones (see pickDocs). */
  sizeCharts: Record<string, CatalogChart[]>;
  /**
   * By style: blank front/back so the customer sees what it looks like (owner 2026-10-24). Production patterns are
   * never sent.
   */
  mockupPatterns: Record<string, CatalogDoc>;
  /** By style: the company's other mockup patterns besides the main one (owner 2026-10-29), shown small. */
  mockupExtras: Record<string, CatalogDoc[]>;
  /** By style: photos of a real made piece (main first; owner 2026-11-03), shown on the "Real piece" tab. */
  piecePhotos: Record<string, CatalogDoc[]>;
  /** The product's own picture for its tile (owner 2026-11-03); else the tile shows its first style's mockup. */
  cover: CatalogDoc | null;
  /** Its Category when active (0 or 1; `rank`: place among all categories). */
  groups: { id: string; name: string; rank: number }[];
  /** By style: its own patterns the customer describes (Front, Back, Neck…; owner 2026-10-29). */
  parts: Record<string, string[]>;
};

/**
 * Active style names of some or all products with each style's own patterns (`activeStyles` order); with `only`, just
 * those styles (the ones switched on for a customer, owner 2026-12-08).
 */
async function stylesWithParts(categoryIds?: string[], only?: Set<string>) {
  const out = new Map<string, { styles: string[]; parts: Record<string, string[]> }>();
  for (const r of await activeStyles(categoryIds)) {
    if (only && !only.has(r.id)) continue;
    const o = out.get(r.articleId) ?? { styles: [], parts: {} };
    o.styles.push(r.name);
    o.parts[r.name] = r.patterns;
    out.set(r.articleId, o);
  }
  return out;
}

const view = async (d: Doc): Promise<CatalogDoc> => ({ id: d.id, name: d.name, url: await docUrl(d), mime: d.mime });

/**
 * Active products that have a style, for the mockup wizard, each with the mockup picture and size charts this
 * customer sees per style. Spec 017 (owner 2026-12-08): the global catalog, only the styles switched on for this
 * customer, with their own size specs; `withGlobal` (Admin's "+ Add Order" only) offers every active global style.
 */
export async function customerCatalog(customerId: string, opts: { withGlobal?: boolean } = {}): Promise<CatalogProduct[]> {
  const on = await enabledStyleIds(customerId);
  const [rows, styles, charts, patterns, photos, covers, groups, onNames] = await Promise.all([
    db().select().from(category).where(and(eq(category.active, true), isNull(category.customerId)))
      .orderBy(...byOrder(category.sortOrder), asc(category.name)),
    stylesWithParts(undefined, opts.withGlobal ? undefined : on),
    docsFor(customerId, "size_chart"),
    docsFor(customerId, "mockup_pattern"),
    docsFor(customerId, "piece_photo"),
    docsFor(customerId, "product_cover"),
    db().select().from(articleGroup).where(and(eq(articleGroup.active, true), isNull(articleGroup.customerId)))
      .orderBy(...byOrder(articleGroup.sortOrder), asc(articleGroup.name))
      .then((g) => g.map((x, rank) => ({ id: x.id, name: x.name, rank }))),
    stylesWithParts(undefined, on),
  ]);
  return Promise.all(rows.filter((c) => styles.has(c.id)).map(async (c) => {
    const { styles: names, parts } = styles.get(c.id)!;
    const perStyle = await Promise.all(names.map(async (s) => {
      const d = pickDoc(patterns, customerId, c.id, s);
      const extras = patterns.filter((x) => x.active && x.customerId === null && x.categoryId === c.id && x.id !== d?.id
        && (x.neckStyle ?? "").toLowerCase() === s.toLowerCase());
      const cs = await Promise.all(pickDocs(charts, customerId, c.id, s).map(async (x) => ({ ...(await view(x)), chart: x.chart })));
      const real = photos.filter((x) => x.active && x.customerId === null && x.categoryId === c.id
        && (x.neckStyle ?? "").toLowerCase() === s.toLowerCase()).sort((a, b) => Number(b.isMain) - Number(a.isMain));
      return { s, pattern: d ? await view(d) : null, extras: await Promise.all(extras.map(view)), photos: await Promise.all(real.map(view)), charts: cs };
    }));
    return {
      id: c.id, name: c.name, label: c.name, styles: names, global: !onNames.has(c.id),
      sizeCharts: Object.fromEntries(perStyle.map((x) => [x.s, x.charts])),
      mockupPatterns: Object.fromEntries(perStyle.flatMap((x) => (x.pattern ? [[x.s, x.pattern]] : []))),
      mockupExtras: Object.fromEntries(perStyle.map((x) => [x.s, x.extras])),
      piecePhotos: Object.fromEntries(perStyle.map((x) => [x.s, x.photos])),
      cover: await (async () => { const d = covers.find((x) => x.customerId === null && x.categoryId === c.id); return d ? view(d) : null; })(),
      groups: groups.filter((g) => g.id === c.groupId),
      parts,
    } satisfies CatalogProduct;
  }));
}

/**
 * Products with their label, style names, each style's part names and whose catalog they are in (`customerId`, null =
 * global; spec 017), for submit checks. With `forCustomer`, only the styles switched on for that customer (2026-12-08).
 */
export async function productsById(ids: string[], forCustomer?: string) {
  if (!ids.length) return new Map<string, { label: string; customerId: string | null; styles: string[]; parts: Record<string, string[]> }>();
  const [rows, styles] = await Promise.all([
    db().select({ id: category.id, name: category.name, customerId: category.customerId }).from(category).where(inArray(category.id, ids)),
    forCustomer ? enabledStyleIds(forCustomer).then((on) => stylesWithParts(ids, on)) : stylesWithParts(ids),
  ]);
  return new Map(rows.map((r) => [r.id, { label: r.name, customerId: r.customerId, styles: styles.get(r.id)?.styles ?? [], parts: styles.get(r.id)?.parts ?? {} }]));
}

/** The size charts and the mockup pattern of its style each item was sent with; kept on the item. */
export async function docsShown(customerId: string, items: { id: string; categoryId: string; neckStyle: string }[]) {
  const categoryIds = [...new Set(items.map((i) => i.categoryId))];
  if (!categoryIds.length) return new Map<string, { sizeChartDocIds: string[]; patternDocId: string | null }>();
  const [charts, patterns] = await Promise.all([docsFor(customerId, "size_chart", categoryIds), docsFor(customerId, "mockup_pattern", categoryIds)]);
  return new Map(items.map((i) => [i.id, {
    sizeChartDocIds: pickDocs(charts, customerId, i.categoryId, i.neckStyle).map((d) => d.id),
    patternDocId: pickDoc(patterns, customerId, i.categoryId, i.neckStyle)?.id ?? null,
  }]));
}

export type ItemDoc = { name: string; url: string | null; mime: string | null; chart: SizeChart | null };
export type ItemDocs = Record<string, { sizeCharts: ItemDoc[]; pattern: ItemDoc | null }>;

/**
 * An order's size charts for the job sheet (owner 2026-11-16: under the size sheet): per order line, the charts its
 * mockup article was sent with; else its style's (the customer's own first, then the company's, as on a mockup).
 */
export async function orderSizeCharts(customerId: string, items: { id: string; sizeChartDocIds: string[]; sourceItemId: string | null; categoryId: string | null; neckStyle: string | null; style?: string | null }[]): Promise<Record<string, ItemDoc[]>> {
  const srcIds = items.map((i) => i.sourceItemId).filter((x): x is string => !!x);
  const sources = srcIds.length ? await db().select({ id: schema.requestItem.id, sizeChartDocIds: schema.requestItem.sizeChartDocIds, categoryId: schema.requestItem.categoryId, neckStyle: schema.requestItem.neckStyle })
    .from(schema.requestItem).where(inArray(schema.requestItem.id, srcIds)) : [];
  const src = (i: (typeof items)[number]) => sources.find((s) => s.id === i.sourceItemId);
  const sent = (i: (typeof items)[number]) => (i.sizeChartDocIds.length ? i.sizeChartDocIds : src(i)?.sizeChartDocIds ?? []);
  // Lines without charts of their own: their style's charts.
  const bare = items.filter((i) => !sent(i).length);
  const cats = [...new Set(bare.map((i) => i.categoryId ?? src(i)?.categoryId).filter((x): x is string => !!x))];
  const pool = cats.length ? await docsFor(customerId, "size_chart", cats) : [];
  const ids = new Map(items.map((i) => {
    const cat = i.categoryId ?? src(i)?.categoryId ?? null;
    return [i.id, sent(i).length ? sent(i) : cat ? pickDocs(pool, customerId, cat, i.style ?? i.neckStyle ?? src(i)?.neckStyle ?? "").map((d) => d.id) : []];
  }));
  const all = [...new Set([...ids.values()].flat())];
  const rows = all.length ? await db().select().from(customerDoc).where(inArray(customerDoc.id, all)) : [];
  const docs = new Map(await Promise.all(rows.map(async (d) => [d.id, { name: d.name, url: await docUrl(d), mime: d.mime, chart: d.chart }] as const)));
  return Object.fromEntries(items.map((i) => [i.id, (ids.get(i.id) ?? []).flatMap((id) => docs.get(id) ?? [])]));
}

/** The size charts and mockup pattern each item of a request was sent with (shown to the customer and staff). */
export async function itemDocs(items: { id: string; sizeChartDocIds: string[]; patternDocId: string | null }[]): Promise<ItemDocs> {
  const ids = [...new Set(items.flatMap((i) => [...i.sizeChartDocIds, i.patternDocId]).filter((x): x is string => !!x))];
  const rows = ids.length ? await db().select().from(customerDoc).where(inArray(customerDoc.id, ids)) : [];
  const docs = new Map(await Promise.all(rows.map(async (d) => [d.id, { name: d.name, url: await docUrl(d), mime: d.mime, chart: d.chart }] as const)));
  return Object.fromEntries(items.map((i) => [i.id, {
    sizeCharts: i.sizeChartDocIds.flatMap((id) => docs.get(id) ?? []),
    pattern: (i.patternDocId && docs.get(i.patternDocId)) || null,
  }]));
}
