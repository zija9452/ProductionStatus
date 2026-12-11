import { and, asc, desc, eq, exists, inArray, isNotNull, isNull, sql, type AnyColumn } from "drizzle-orm";
import { rushOf } from "@/lib/domain/prices";
import { cacheMaster } from "@/lib/cache/master";
import { db, schema } from "@/lib/db/client";
import { storageFor } from "@/lib/storage";
import type { ProviderName } from "@/lib/storage/provider";

import type { PrintLists } from "@/lib/domain/printing";
import { fabricLabel, type FabricChoice } from "@/lib/domain/products";
import type { TransferLists } from "@/lib/domain/transfer";
const { user, account, customer, category, articleGroup, part, style, customerStyle, customerFabric, panelSize, garmentWeight, fabric, machine, courier, garmentSize, employee, department, printOption, paperSize, paperGsm, customerDoc, priceRow, orderEstimate, termsVersion, companyTerms, adminLog } = schema;

/** Order 1, 2, 3… first; an Order left at 0 (not set) goes last (owner 2026-10-27). */
export const byOrder = (col: AnyColumn) => [sql`${col} = 0`, asc(col)];

/**
 * Whose catalog (spec 017): null = the global (company) one, else that customer's own. Admin's lists and forms work in
 * one scope at a time.
 */
export type CatalogOwner = string | null;
/** Rows of one owner: `customer_id is null` for global, else that customer's. */
export const ownedBy = (col: AnyColumn, owner: CatalogOwner) => (owner ? eq(col, owner) : isNull(col));

export type StaffRow = Awaited<ReturnType<typeof listStaff>>[number];
export type CustomerRow = Awaited<ReturnType<typeof listCustomers>>[number];
export type LogRow = Awaited<ReturnType<typeof logsFor>>[number];

export async function listStaff() {
  return db().select({
    id: user.id, name: user.name, username: user.username, email: user.contactEmail, roles: user.roles,
    department: user.department, superAdmin: user.superAdmin, status: user.status, createdAt: user.createdAt,
    // Spec 019 (FR-030): when this account's device last sent offline work, and how much of it was not applied.
    // "user"."id" written out: inside a sub-select a bare "id" means offline_op.id (a uuid), which broke the page.
    lastSync: sql<string | null>`(select max(o.synced_at) from offline_op o where o.user_id = "user"."id")`,
    refused: sql<number>`(select count(*)::int from offline_op o where o.user_id = "user"."id" and o.outcome = 'refused')`,
  }).from(user).where(eq(user.kind, "staff")).orderBy(asc(user.name));
}

export async function listCustomers() {
  return db().select({
    id: user.id, email: user.email, status: user.status, verified: user.emailVerified, createdAt: user.createdAt,
    customerId: customer.id, clubName: customer.clubName, phone: customer.phone,
    methods: sql<string[]>`coalesce(array_agg(distinct ${account.providerId}) filter (where ${account.providerId} is not null), '{}')`,
  }).from(user)
    .leftJoin(customer, eq(customer.userId, user.id))
    .leftJoin(account, eq(account.userId, user.id))
    .where(eq(user.kind, "customer"))
    .groupBy(user.id, customer.id)
    .orderBy(desc(user.createdAt));
}

/** Admin log entries for one entity type, newest first, with the actor's name. */
export async function logsFor(entity: string) {
  return db().select({ id: adminLog.id, entityId: adminLog.entityId, action: adminLog.action, at: adminLog.at, actor: user.name })
    .from(adminLog).leftJoin(user, eq(user.id, adminLog.actorId))
    .where(eq(adminLog.entity, entity)).orderBy(desc(adminLog.at)).limit(500);
}

/**
 * The style names of each product (owner 2026-10-29: the `style` table), active ones in their order. A product is
 * offered to customers only with at least one style.
 */
export async function stylesByProduct(categoryIds?: string[]): Promise<Map<string, string[]>> {
  const rows = await activeStyles(categoryIds);
  const out = new Map<string, string[]>();
  for (const r of rows) out.set(r.articleId, [...(out.get(r.articleId) ?? []), r.name]);
  return out;
}

/** Active styles with their patterns, in order (optionally of some products). */
export const activeStyles = (categoryIds?: string[]) => db().select().from(style)
  .where(and(eq(style.active, true), categoryIds ? inArray(style.articleId, categoryIds) : undefined))
  .orderBy(...byOrder(style.sortOrder), asc(style.name));

/**
 * Articles in their order with their style names. `label` is "Category · Article" (owner 2026-10-29: Baseball and
 * Basketball both have a Jersey), used across Administration.
 */
export async function listCategories(owner: CatalogOwner = null) {
  const [rows, styles, groups, covers] = await Promise.all([
    db().select().from(category).where(ownedBy(category.customerId, owner)).orderBy(...byOrder(category.sortOrder), asc(category.name)),
    stylesByProduct(),
    listGroups(owner),
    db().select().from(customerDoc).where(and(eq(customerDoc.kind, "product_cover"), isNull(customerDoc.customerId))),
  ]);
  const groupName = new Map(groups.map((g) => [g.id, g.name]));
  return Promise.all(rows.map(async (c) => {
    const g = c.groupId ? groupName.get(c.groupId) : undefined;
    const d = covers.find((x) => x.categoryId === c.id);
    // Cover picture on the customer's product tile (owner 2026-11-03).
    const cover = d ? { id: d.id, name: d.fileName ?? d.name, mime: d.mime ?? "", url: await docUrl(d) } : null;
    return { ...c, groupName: g ?? null, label: g ? `${g} · ${c.name}` : c.name, styles: styles.get(c.id) ?? [], cover };
  }));
}
export type ProductRow = Awaited<ReturnType<typeof listCategories>>[number];

/** Categories above articles (owner 2026-10-29) of one owner (spec 017), in their order. */
export const listGroups = (owner: CatalogOwner = null) => db().select().from(articleGroup).where(ownedBy(articleGroup.customerId, owner))
  .orderBy(...byOrder(articleGroup.sortOrder), asc(articleGroup.name));
export const listParts = () => db().select().from(part).orderBy(...byOrder(part.sortOrder), asc(part.name));
export type NamedRow = Awaited<ReturnType<typeof listParts>>[number];

/** Fabrics of one owner (spec 017: global or a customer's own), in Admin's order. */
export const listFabrics = (owner: CatalogOwner = null) => db().select().from(fabric).where(ownedBy(fabric.customerId, owner))
  .orderBy(...byOrder(fabric.sortOrder), asc(fabric.name));

/**
 * Fabric names an order form offers (spec 017, owner 2026-12-08): the active global fabrics switched on for the
 * customer; with `withGlobal` (Admin's "+ Add Order" only) every active global fabric.
 */
export async function orderFabrics(customerId: string, withGlobal = false): Promise<FabricChoice[]> {
  "use cache: remote";
  cacheMaster();
  const on = and(eq(customerFabric.fabricId, fabric.id), eq(customerFabric.customerId, customerId), eq(customerFabric.active, true));
  const rows = await db().select({ name: fabric.name, gsm: fabric.gsm }).from(fabric)
    .where(and(eq(fabric.active, true), isNull(fabric.customerId), withGlobal ? undefined : exists(db().select({ x: sql`1` }).from(customerFabric).where(on))))
    .orderBy(...byOrder(fabric.sortOrder), asc(fabric.name));
  // One entry per "Polyzone 160 GSM" (owner 2026-11-25: a name may have several GSMs).
  const seen = new Set<string>();
  return rows.filter((r) => !seen.has(fabricLabel(r)) && !!seen.add(fabricLabel(r)));
}

export const listCouriers = () => db().select().from(courier).orderBy(...byOrder(courier.sortOrder), asc(courier.name));
/** The Sizes tab (owner 2026-12-11): one list for every style, in order. */
export const listSizes = () => db().select().from(garmentSize).orderBy(...byOrder(garmentSize.sortOrder), asc(garmentSize.name));
/** The active sizes' names, in order: the columns of every style's Width & Height and Ready Garment Weight grid. */
export const activeSizeNames = async () => (await listSizes()).filter((z) => z.active).map((z) => z.name);
export const listMachines = () => db().select().from(machine).orderBy(...byOrder(machine.sortOrder), asc(machine.name));
/** Departments for Employees (owner 2026-11-14), in Admin's order, with how many employees each has. */
export async function listDepartments() {
  "use cache: remote";
  cacheMaster();
  return db().select({
    key: department.key, name: department.name, builtIn: department.builtIn, active: department.active, sortOrder: department.sortOrder,
    employees: sql<number>`(select count(*)::int from employee e where e.stage = ${department.key})`,
  }).from(department).orderBy(...byOrder(department.sortOrder), asc(department.name));
}
export type DepartmentRow = Awaited<ReturnType<typeof listDepartments>>[number];

/** Employees with links to their picture and files (owner 2026-11-14), one department or all. */
export async function listEmployees(stage?: string) {
  const rows = await db().select().from(employee).where(stage ? eq(employee.stage, stage) : undefined)
    .orderBy(asc(employee.stage), ...byOrder(employee.sortOrder), asc(employee.name));
  const url = (f: { provider: string; key: string } | null) => (f ? docUrl({ provider: f.provider, fileKey: f.key }) : null);
  return Promise.all(rows.map(async (r) => ({
    ...r, photoUrl: await url(r.photo), fileUrls: await Promise.all(r.files.map((f) => url(f))),
  })));
}
export type EmployeeRow = Awaited<ReturnType<typeof listEmployees>>[number];
export const listPrintOptions = () => db().select().from(printOption).orderBy(asc(printOption.kind), ...byOrder(printOption.sortOrder), asc(printOption.name));

/** Every paper brand with its sizes and each size's GSM (owner 2026-11-17), in order; for Admin. */
export async function listPaper() {
  const [brands, sizes, gsms] = await Promise.all([
    db().select({ id: printOption.id, name: printOption.name, active: printOption.active }).from(printOption).where(eq(printOption.kind, "paper_brand"))
      .orderBy(...byOrder(printOption.sortOrder), asc(printOption.name)),
    db().select().from(paperSize).orderBy(asc(paperSize.sortOrder), asc(paperSize.createdAt)),
    db().select().from(paperGsm).orderBy(asc(paperGsm.sortOrder), asc(paperGsm.createdAt)),
  ]);
  return brands.map((b) => ({
    ...b,
    sizes: sizes.filter((s) => s.brandId === b.id).map((s) => ({ id: s.id, name: s.name, gsm: gsms.filter((g) => g.sizeId === s.id).map((g) => ({ id: g.id, name: g.name })) })),
  }));
}
export type PaperBrand = Awaited<ReturnType<typeof listPaper>>[number];

/** Administration → Printing → "Sizes & GSM" (owner 2026-11-17): one row per brand's size, with its GSM. */
export async function listPaperSizes() {
  return (await listPaper()).flatMap((b, bi) => b.sizes.map((s, si) => ({
    id: s.id, brandId: b.id, brand: b.name, brandActive: b.active, name: s.name, gsm: s.gsm.map((g) => g.name),
    // Brand order, then the size's own order.
    sortOrder: si + 1, brandOrder: bi,
  })));
}
export type PaperSizeRow = Awaited<ReturnType<typeof listPaperSizes>>[number];

/** Printing's form lists (owner 2026-11-12): active entries of Admin's lists, in Admin's order. */
export async function printLists(): Promise<PrintLists> {
  "use cache: remote";
  cacheMaster();
  const [ms, ops, opts, paper] = await Promise.all([
    db().select({ name: machine.name, units: machine.units }).from(machine).where(eq(machine.active, true)).orderBy(...byOrder(machine.sortOrder), asc(machine.name)),
    db().select({ name: employee.name }).from(employee).where(and(eq(employee.active, true), eq(employee.stage, "printing"))).orderBy(...byOrder(employee.sortOrder), asc(employee.name)),
    db().select({ kind: printOption.kind, name: printOption.name }).from(printOption).where(eq(printOption.active, true)).orderBy(...byOrder(printOption.sortOrder), asc(printOption.name)),
    listPaper(),
  ]);
  const of = (k: string) => opts.filter((o) => o.kind === k).map((o) => o.name);
  // Only the active brands that have sizes with GSM (owner 2026-11-17: only what Admin added shows).
  const byBrand = Object.fromEntries(paper.filter((b) => b.active)
    .map((b) => [b.name, b.sizes.filter((s) => s.gsm.length).map((s) => ({ size: s.name, gsm: s.gsm.map((g) => g.name) }))] as const)
    .filter(([, sizes]) => sizes.length));
  return { machines: ms, operators: ops.map((o) => o.name), ink: of("ink"), paper_brand: of("paper_brand").filter((b) => b in byBrand), paper: byBrand };
}

/** Transfer's form lists (owner 2026-11-12): active entries of Administration → Transfer, in Admin's order. */
export async function transferLists(): Promise<TransferLists> {
  "use cache: remote";
  cacheMaster();
  const opts = await db().select({ kind: printOption.kind, name: printOption.name }).from(printOption).where(eq(printOption.active, true))
    .orderBy(...byOrder(printOption.sortOrder), asc(printOption.name));
  const of = (k: string) => opts.filter((o) => o.kind === k).map((o) => o.name);
  return { temperatures: of("transfer_temp"), speeds: of("transfer_speed"), machines: of("transfer_machine") };
}

/**
 * Printing's lists for one order (owner 2026-11-12: the designer / Incharge chose the machine, Printing only its
 * number): the order's machine is in them even if Admin has hidden it since.
 */
export async function printListsFor(machineName: string | null): Promise<PrintLists> {
  const l = await printLists();
  if (machineName && !l.machines.some((m) => m.name === machineName)) {
    const [m] = await db().select({ name: machine.name, units: machine.units }).from(machine).where(eq(machine.name, machineName));
    // A new array: the cached lists are shared, never changed in place.
    return { ...l, machines: [...l.machines, m ?? { name: machineName, units: 0 }] };
  }
  return l;
}

/** The machines a designer can pick (active, in Admin's order). */
export async function activeMachineNames() {
  "use cache: remote";
  cacheMaster();
  return (await db().select({ name: machine.name }).from(machine).where(eq(machine.active, true))
    .orderBy(...byOrder(machine.sortOrder), asc(machine.name))).map((m) => m.name);
}

/** One customer with its login details (Administration → Customers → <customer>). */
export async function customerById(id: string) {
  const rows = await db().select({
    id: customer.id, userId: user.id, clubName: customer.clubName, phone: customer.phone, folderSlug: customer.folderSlug, currency: customer.currency,
    rushKind: customer.rushKind, rushValue: customer.rushValue, rushCurrency: customer.rushCurrency,
    email: user.email, status: user.status, verified: user.emailVerified, createdAt: user.createdAt,
  }).from(customer).innerJoin(user, eq(user.id, customer.userId)).where(eq(customer.id, id)).limit(1);
  if (!rows[0]) return null;
  const methods = await db().select({ p: account.providerId }).from(account).where(eq(account.userId, rows[0].userId));
  return { ...rows[0], methods: methods.map((m) => m.p) };
}
export type CustomerDetail = NonNullable<Awaited<ReturnType<typeof customerById>>>;

/** A customer's rush charge (owner 2026-12-09), for their price list and its PDF; null when none. */
export async function rushCharge(customerId: string) {
  const [c] = await db().select({ rushKind: customer.rushKind, rushValue: customer.rushValue, rushCurrency: customer.rushCurrency })
    .from(customer).where(eq(customer.id, customerId)).limit(1);
  return c ? rushOf(c) : null;
}

/** Signed link (1 hour) to a doc's file, or null when it has none. */
export const docUrl = async (r: { provider: string | null; fileKey: string | null }) =>
  r.provider && r.fileKey ? storageFor(r.provider as ProviderName).getDownloadUrl(r.fileKey, 60 * 60) : null;

export type StyleFile = { id: string; name: string; fileName: string | null; mime: string | null; url: string | null; isMain: boolean };

/**
 * Administration → Styles (owner 2026-10-29): one row per product + style with its parts, mockup patterns and size specs
 * (main first). `pattern` / `chart` are the main ones.
 */
export async function listStyles(owner: CatalogOwner = null) {
  const [rows, files] = await Promise.all([
    db().select({ s: style, product: category.name, group: articleGroup.name, groupId: category.groupId }).from(style)
      .innerJoin(category, eq(category.id, style.articleId))
      .leftJoin(articleGroup, eq(articleGroup.id, category.groupId))
      .where(ownedBy(category.customerId, owner))
      .orderBy(...byOrder(category.sortOrder), asc(category.name), ...byOrder(style.sortOrder), asc(style.name)),
    // A style's own files (the owner is the style's product's; they are saved without a customer).
    db().select().from(customerDoc).where(and(isNull(customerDoc.customerId), isNotNull(customerDoc.styleId)))
      .orderBy(desc(customerDoc.isMain), asc(customerDoc.sortOrder), asc(customerDoc.createdAt)),
  ]);
  const view = async (d: typeof customerDoc.$inferSelect): Promise<StyleFile> =>
    ({ id: d.id, name: d.name, fileName: d.fileName, mime: d.mime, url: await docUrl(d), isMain: d.isMain });
  return Promise.all(rows.map(async ({ s, product, group, groupId }) => {
    const own = files.filter((d) => d.styleId === s.id);
    const mockups = await Promise.all(own.filter((d) => d.kind === "mockup_pattern").map(view));
    const specs = await Promise.all(own.filter((d) => d.kind === "size_chart").map(view));
    const photos = await Promise.all(own.filter((d) => d.kind === "piece_photo").map(view));
    return {
      key: s.id, categoryId: s.articleId, groupId, groupName: group, productName: product,
      productLabel: group ? `${group} · ${product}` : product, name: s.name, active: s.active, sortOrder: s.sortOrder,
      patterns: s.patterns, mockups, specs, photos, pattern: mockups[0] ?? null, chart: specs[0] ?? null,
    };
  }));
}
export type StyleRow = Awaited<ReturnType<typeof listStyles>>[number];

/** Spec 017 (owner 2026-12-08): ids of the global styles switched on for a customer. */
export async function enabledStyleIds(customerId: string) {
  const rows = await db().select({ id: customerStyle.styleId }).from(customerStyle)
    .where(and(eq(customerStyle.customerId, customerId), eq(customerStyle.active, true)));
  return new Set(rows.map((r) => r.id));
}

/** Spec 017 (owner 2026-12-08): ids of the global fabrics switched on for a customer. */
export async function enabledFabricIds(customerId: string) {
  const rows = await db().select({ id: customerFabric.fabricId }).from(customerFabric)
    .where(and(eq(customerFabric.customerId, customerId), eq(customerFabric.active, true)));
  return new Set(rows.map((r) => r.id));
}

/**
 * A customer's Catalog tab (owner 2026-12-08): every global style with its details, this customer's own size specs
 * (main first) and whether it is on for them.
 */
export async function listCustomerStyles(customerId: string) {
  const [rows, on, files] = await Promise.all([
    listStyles(null),
    enabledStyleIds(customerId),
    db().select().from(customerDoc).where(and(eq(customerDoc.customerId, customerId), eq(customerDoc.kind, "size_chart"), isNotNull(customerDoc.styleId)))
      .orderBy(desc(customerDoc.isMain), asc(customerDoc.sortOrder), asc(customerDoc.createdAt)),
  ]);
  return Promise.all(rows.map(async (r) => ({
    ...r,
    on: on.has(r.key),
    specs: await Promise.all(files.filter((d) => d.styleId === r.key).map(async (d): Promise<StyleFile> =>
      ({ id: d.id, name: d.name, fileName: d.fileName, mime: d.mime, url: await docUrl(d), isMain: d.isMain }))),
  })));
}
export type CustomerStyleRow = Awaited<ReturnType<typeof listCustomerStyles>>[number];

/** A customer's Fabrics tab (owner 2026-12-08): every global fabric and whether it is on for them. */
export async function listCustomerFabrics(customerId: string) {
  const [rows, on] = await Promise.all([listFabrics(null), enabledFabricIds(customerId)]);
  return rows.map((f) => ({ ...f, on: on.has(f.id) }));
}
export type CustomerFabricRow = Awaited<ReturnType<typeof listCustomerFabrics>>[number];

/**
 * Width & Height (spec 017): each style of one owner with its panels × sizes and the inches saved for them, in the
 * Styles order. Only the style's panels and the active sizes (Sizes tab) are returned.
 */
export async function listPanelSizes(owner: CatalogOwner = null) {
  const styles = await db().select({ s: style, product: category.name, group: articleGroup.name }).from(style)
    .innerJoin(category, eq(category.id, style.articleId))
    .leftJoin(articleGroup, eq(articleGroup.id, category.groupId))
    .where(ownedBy(category.customerId, owner))
    .orderBy(...byOrder(category.sortOrder), asc(category.name), ...byOrder(style.sortOrder), asc(style.name));
  const ids = styles.map((r) => r.s.id);
  const [cells, sizes] = await Promise.all([ids.length ? db().select().from(panelSize).where(inArray(panelSize.styleId, ids)) : [], activeSizeNames()]);
  return styles.map(({ s, product, group }) => ({
    styleId: s.id, label: `${group ? `${group} · ` : ""}${product} · ${s.name}`, active: s.active, panels: s.patterns, sizes,
    cells: cells.filter((c) => c.styleId === s.id && s.patterns.includes(c.panel) && sizes.includes(c.size))
      .map((c) => ({ panel: c.panel, size: c.size, width: c.widthIn, height: c.heightIn })),
  }));
}
export type PanelSizeStyle = Awaited<ReturnType<typeof listPanelSizes>>[number];

/**
 * Fabrics a style of this catalog can be made in (owner 2026-11-28): the global catalog the global fabrics, a
 * customer's catalog only the customer's own fabrics.
 */
async function weightFabrics(owner: CatalogOwner) {
  const rows = await db().select().from(fabric).where(ownedBy(fabric.customerId, owner))
    .orderBy(...byOrder(fabric.sortOrder), asc(fabric.name), asc(fabric.gsm));
  return rows.map((f) => ({ id: f.id, label: fabricLabel(f), active: f.active }));
}
export type WeightFabric = Awaited<ReturnType<typeof weightFabrics>>[number];

/**
 * Ready Garment Weight (owner 2026-11-25; per fabric 2026-11-28): every style of the catalog (global or one
 * customer's) with the kg of one ready piece per fabric and size, and the fabrics it can be made in.
 */
export async function listGarmentWeights(owner: CatalogOwner = null) {
  const [styles, fabrics, sizes] = await Promise.all([
    db().select({ s: style, product: category.name, group: articleGroup.name }).from(style)
      .innerJoin(category, eq(category.id, style.articleId))
      .leftJoin(articleGroup, eq(articleGroup.id, category.groupId))
      .where(ownedBy(category.customerId, owner))
      .orderBy(...byOrder(category.sortOrder), asc(category.name), ...byOrder(style.sortOrder), asc(style.name)),
    weightFabrics(owner),
    activeSizeNames(),
  ]);
  const ids = styles.map((r) => r.s.id);
  const known = new Set(fabrics.map((f) => f.id));
  const cells = ids.length ? await db().select().from(garmentWeight).where(inArray(garmentWeight.styleId, ids)) : [];
  return {
    fabrics,
    styles: styles.map(({ s, product, group }) => ({
      styleId: s.id, label: `${group ? `${group} · ` : ""}${product} · ${s.name}`, active: s.active, sizes,
      cells: cells.filter((c) => c.styleId === s.id && sizes.includes(c.size) && known.has(c.fabricId))
        .map((c) => ({ fabricId: c.fabricId, size: c.size, kg: c.kg })),
    })),
  };
}
export type GarmentWeights = Awaited<ReturnType<typeof listGarmentWeights>>;
export type GarmentWeightStyle = GarmentWeights["styles"][number];

/**
 * A customer's price list (owner 2026-12-09): each row with its Category and its piece(s) by name, in the catalog's
 * order: every single piece first, then the kits (owner 2026-12-09); inside, Category → Product → Style.
 */
export async function listPriceRows(customerId: string) {
  const rows = await db().select().from(priceRow).where(eq(priceRow.customerId, customerId));
  if (!rows.length) return [];
  const productIds = [...new Set(rows.flatMap((r) => [r.product1Id, r.product2Id]).filter((x): x is string => !!x))];
  const styleIds = [...new Set(rows.flatMap((r) => [r.style1Id, r.style2Id]).filter((x): x is string => !!x))];
  const [products, styles] = await Promise.all([
    db().select({ id: category.id, name: category.name, sort: category.sortOrder, groupId: category.groupId, group: articleGroup.name, groupSort: articleGroup.sortOrder })
      .from(category).leftJoin(articleGroup, eq(articleGroup.id, category.groupId)).where(inArray(category.id, productIds)),
    db().select({ id: style.id, name: style.name, sort: style.sortOrder }).from(style).where(inArray(style.id, styleIds)),
  ]);
  const P = new Map(products.map((x) => [x.id, x]));
  const St = new Map(styles.map((x) => [x.id, x]));
  const piece = (productId: string, styleId: string, fabric: string) =>
    ({ productId, product: P.get(productId)?.name ?? "", styleId, style: St.get(styleId)?.name ?? "", fabric });
  const out = rows.map((r) => {
    const first = P.get(r.product1Id);
    const pieces = [piece(r.product1Id, r.style1Id, r.fabric1)];
    if (r.kind === "kit" && r.product2Id && r.style2Id && r.fabric2) pieces.push(piece(r.product2Id, r.style2Id, r.fabric2));
    return {
      row: { id: r.id, kind: r.kind, currency: r.currency, groupId: first?.groupId ?? null, group: first?.group ?? "Other", pieces, price: r.price, sizePrices: r.sizePrices },
      order: [r.kind === "kit" ? 1 : 0, first?.groupSort ?? 9999, first?.group ?? "", first?.sort ?? 9999, first?.name ?? "", St.get(r.style1Id)?.sort ?? 9999, r.fabric1] as const,
    };
  });
  const cmp = (a: readonly (string | number)[], b: readonly (string | number)[]) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return typeof a[i] === "number" ? (a[i] as number) - (b[i] as number) : String(a[i]).localeCompare(String(b[i]));
    return 0;
  };
  return out.sort((a, b) => cmp(a.order, b.order)).map((x) => x.row);
}
export type PriceListRow = Awaited<ReturnType<typeof listPriceRows>>[number];

/** Rows a page of "Not invoiced yet" brings at a time; the next ones load on scroll (like every list, owner 2026-10-29). */
export const ESTIMATE_PAGE = 50;

/** One row of "Not invoiced yet" (owner 2026-12-09): no line details, those are in its PDF. */
export type AwaitingRow = { code: string; date: string; articles: number; pieces: number; amount: string };

/** The date chips (owner 2026-12-09): customers mostly look for recent bills. */
export const DATE_RANGES = ["month", "3m", "year", "all"] as const;
export type DateRange = (typeof DATE_RANGES)[number];
/** Where a chip starts: this calendar month, the last 3 months, this calendar year. */
function rangeStart(r: Exclude<DateRange, "all">, now = new Date()) {
  if (r === "month") return new Date(now.getFullYear(), now.getMonth(), 1);
  if (r === "year") return new Date(now.getFullYear(), 0, 1);
  return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
}

const AWAIT_DAY = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Karachi" });

/**
 * A page of the customer's orders awaiting an invoice (owner 2026-12-09: 1000+ rows, so like the other lists): the
 * search (order number) runs on the server over every row, ESTIMATE_PAGE rows from `offset`, newest first, with how
 * many match in all.
 */
export async function awaitingPage(customerId: string, page: { q?: string; offset?: number; range?: DateRange } = {}) {
  const { totalsText } = await import("@/lib/domain/estimate");
  const q = page.q?.trim().replace(/[%_\\]/g, (c) => `\\${c}`);
  const since = page.range && page.range !== "all" ? rangeStart(page.range) : null;
  const where = and(eq(orderEstimate.customerId, customerId), isNull(orderEstimate.invoiceId),
    q ? sql`${orderEstimate.orderCode} ilike ${`%${q}%`}` : undefined,
    since ? sql`${orderEstimate.createdAt} >= ${since}` : undefined);
  const [rows, [n]] = await Promise.all([
    db().select({ code: orderEstimate.orderCode, at: orderEstimate.createdAt, lines: orderEstimate.lines, totals: orderEstimate.totals })
      .from(orderEstimate).where(where).orderBy(desc(orderEstimate.createdAt)).limit(ESTIMATE_PAGE).offset(page.offset ?? 0),
    db().select({ n: sql<number>`count(*)::int` }).from(orderEstimate).where(where),
  ]);
  return {
    rows: rows.map((r): AwaitingRow => ({ code: r.code, date: AWAIT_DAY.format(r.at), articles: r.lines.length,
      pieces: r.lines.reduce((x, l) => x + l.pieces, 0), amount: totalsText(r.totals) })),
    total: n?.n ?? 0,
  };
}

/** Everything the customer has awaiting an invoice, added up (the total card: every row, whatever the search). */
export async function awaitingTotal(customerId: string) {
  const { sumTotals, totalsText } = await import("@/lib/domain/estimate");
  const rows = await db().select({
    totals: orderEstimate.totals,
    // The order's pieces, added up in the database (not every line sent here).
    pieces: sql<number>`(select coalesce(sum((x->>'pieces')::int), 0) from jsonb_array_elements(${orderEstimate.lines}) x)::int`,
  }).from(orderEstimate).where(and(eq(orderEstimate.customerId, customerId), isNull(orderEstimate.invoiceId)));
  return { text: totalsText(sumTotals(rows.map((r) => r.totals))), count: rows.length, pieces: rows.reduce((n, r) => n + r.pieces, 0) };
}

/**
 * The Terms a customer sees and accepts: their own newest version, else the company's newest (owner 2026-10-27);
 * `company` says which. Null when neither is published.
 */
export async function latestTerms(customerId: string) {
  const [own] = await db().select().from(termsVersion).where(eq(termsVersion.customerId, customerId))
    .orderBy(desc(termsVersion.version)).limit(1);
  if (own) return { version: own.version, body: own.body, company: false };
  const [co] = await db().select().from(companyTerms).orderBy(desc(companyTerms.version)).limit(1);
  return co ? { version: co.version, body: co.body, company: true } : null;
}

/** Published versions, newest first: a customer's own, or the company's (customerId null). */
export const listTerms = (customerId: string | null) => customerId
  ? db().select({ version: termsVersion.version, body: termsVersion.body, publishedAt: termsVersion.publishedAt, by: user.name })
    .from(termsVersion).leftJoin(user, eq(user.id, termsVersion.publishedBy))
    .where(eq(termsVersion.customerId, customerId)).orderBy(desc(termsVersion.version))
  : db().select({ version: companyTerms.version, body: companyTerms.body, publishedAt: companyTerms.publishedAt, by: user.name })
    .from(companyTerms).leftJoin(user, eq(user.id, companyTerms.publishedBy)).orderBy(desc(companyTerms.version));
