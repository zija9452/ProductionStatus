"use server";

import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { and, desc, eq, inArray, isNotNull, isNull, ne, notInArray, or, sql } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { MASTER_TAG } from "@/lib/cache/master";
import { ringAllStaff } from "@/lib/realtime/staff-ring";
import { z } from "zod";
import * as S from "@/lib/admin/schemas";
import { logAdmin } from "@/lib/admin/log";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth/guards";
import { db, schema, withTx } from "@/lib/db/client";
import { isMainAdmin, LAST_ADMIN_MSG, MAIN_ADMIN_MSG, ROLE_OPTIONS, wouldRemoveAdmin } from "@/lib/domain/admin-rules";
import { isStaffEmail, staffEmail } from "@/lib/domain/auth-rules";
import { normalizePhone } from "@/lib/domain/phone";
import { createCustomer } from "@/lib/customers/create-customer";
import { createInvite, emailInvite } from "@/lib/customers/invite";
import { fabricLabel } from "@/lib/domain/products";
import { centsOk, checkSizePrices } from "@/lib/domain/prices";
import { decryptSecret, encryptSecret } from "@/lib/crypto/secret-box";
import { env } from "@/lib/env";
import { cloudStorage, storageFor } from "@/lib/storage";
import { companyDocKey, customerDocKey, employeeFileKey } from "@/lib/storage/keys";
import { activeSizeNames, enabledStyleIds, orderFabrics, ownedBy, stylesByProduct } from "@/lib/admin/queries";
import { priceWaitingOrders } from "@/lib/requests/estimate";
import { safe } from "@/lib/safe-action";
import type { ProviderName, UploadTarget } from "@/lib/storage/provider";

export type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const { user, account, session, customer, category, articleGroup, part, style, customerStyle, customerFabric, panelSize, garmentWeight, fabric, machine, courier, garmentSize, employee, department, printOption, paperSize, paperGsm, customerDoc, priceRow, termsVersion, companyTerms } = schema;

/** Administration's actions: a Super Admin only (owner 2026-12-11). */
async function admin() {
  return (await requireSuperAdmin()).user;
}

/** Product ▾'s actions (Catalog, Sizes, Customer Size Specs, Fabrics, Width & Height, Garment Weight): any Admin. */
async function productAdmin() {
  return (await requireAdmin()).user;
}

function parse<T extends z.ZodType>(schemaDef: T, input: unknown): { data: z.infer<T> } | { error: string } {
  const r = schemaDef.safeParse(input);
  return r.success ? { data: r.data } : { error: S.firstError(r.error) };
}

/**
 * Data changed: clear the cached master lists (lib/cache/master.ts) so every user's next request reads them fresh, and
 * refresh the open page so lists and panels show it (Next 16 `refresh`).
 */
const done = <T = undefined>(data?: T): Result<T> => {
  updateTag(MASTER_TAG);
  refresh();
  // Accounts, catalog and settings show on many pages: every staff account saves its offline copies again (rare).
  ringAllStaff();
  return { ok: true, data };
};

/**
 * `safe` for Administration's actions: when one fails after it already wrote (e.g. the log row), the cached master
 * lists are cleared too, so they never keep the old data until the time-based refresh.
 */
function act<A extends unknown[], R extends { ok: boolean }>(fn: (...args: A) => Promise<R>) {
  const run = async (...args: A): Promise<R> => {
    try {
      return await fn(...args);
    } catch (e) {
      updateTag(MASTER_TAG);
      throw e;
    }
  };
  Object.defineProperty(run, "name", { value: fn.name }); // safe() logs the action's name with the Ref
  return safe(run);
}

/** "Another active admin exists" check inside the UPDATE itself, so two admins cannot race to zero. */
const otherActiveAdmin = (id: string) =>
  sql`(select count(*) from "user" as u2 where 'admin'::role = any(u2.roles) and u2.super_admin and u2.status = 'active' and u2.id <> ${id}) >= 1`;

// ---------- Staff ----------

export const createStaff = act(async function createStaff(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.StaffCreate, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { name, username, email, role, password } = p.data;
  const taken = await db().query.user.findFirst({ where: eq(user.username, username) });
  if (taken) return { ok: false, error: "This username is already taken." };
  const opt = ROLE_OPTIONS.find((o) => o.key === role)!;
  const id = randomUUID();
  await db().insert(user).values({
    id, name, email: staffEmail(username), emailVerified: true, username, displayUsername: username,
    kind: "staff", roles: opt.roles, superAdmin: !!opt.superAdmin, department: opt.department, contactEmail: email,
    passwordEnc: encryptSecret(password, env().STAFF_PASSWORD_KEY),
  });
  await db().insert(account).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(password) });
  await logAdmin(me.id, "user", id, "Created", { username, role });
  return done();
});

export const updateStaff = act(async function updateStaff(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.StaffUpdate, input);
  if ("error" in p) return { ok: false, error: p.error };
  const before = await db().query.user.findFirst({ where: and(eq(user.id, p.data.id), eq(user.kind, "staff")) });
  if (!before) return { ok: false, error: "User not found." };
  const { username } = p.data;
  if (username !== before.username) {
    const taken = await db().query.user.findFirst({ where: eq(user.username, username) });
    if (taken) return { ok: false, error: "This username is already taken." };
  }
  const opt = ROLE_OPTIONS.find((o) => o.key === p.data.role)!;
  const guard = wouldRemoveAdmin(before, { roles: opt.roles, status: before.status, superAdmin: !!opt.superAdmin });
  if (isMainAdmin(before.username, env().SUPER_ADMIN_USERNAME) && (guard || username !== before.username)) {
    return { ok: false, error: MAIN_ADMIN_MSG };
  }
  const rows = await db().update(user)
    .set({
      name: p.data.name, username, displayUsername: username, email: staffEmail(username),
      contactEmail: p.data.email, roles: opt.roles, superAdmin: !!opt.superAdmin, department: opt.department,
    })
    .where(guard ? and(eq(user.id, before.id), otherActiveAdmin(before.id)) : eq(user.id, before.id))
    .returning({ id: user.id });
  if (rows.length === 0) return { ok: false, error: LAST_ADMIN_MSG };
  await logAdmin(me.id, "user", before.id, username !== before.username ? `Updated · username ${before.username} → ${username}` : "Updated", { role: p.data.role });
  return done();
});

/** Disable or enable a staff member or a customer. Disabling ends their sessions. */
export const setUserStatus = act(async function setUserStatus(id: string, status: "active" | "disabled"): Promise<Result> {
  const me = await admin();
  const before = await db().query.user.findFirst({ where: eq(user.id, id) });
  if (!before) return { ok: false, error: "User not found." };
  const guard = wouldRemoveAdmin(before, { roles: before.roles, status, superAdmin: before.superAdmin });
  if (guard && isMainAdmin(before.username, env().SUPER_ADMIN_USERNAME)) return { ok: false, error: MAIN_ADMIN_MSG };
  const rows = await db().update(user).set({ status })
    .where(guard ? and(eq(user.id, id), otherActiveAdmin(id)) : eq(user.id, id))
    .returning({ id: user.id });
  if (rows.length === 0) return { ok: false, error: LAST_ADMIN_MSG };
  if (status === "disabled") await db().delete(session).where(eq(session.userId, id));
  await logAdmin(me.id, "user", id, status === "disabled" ? "Disabled" : "Enabled");
  return done();
});

// ---------- Customers (owner 2026-12-11: invite-only portal) ----------

const NewCustomer = z.object({
  clubName: z.string().trim().min(2, "Enter the club or company name.").max(120),
  contactName: z.string().trim().min(2, "Enter the contact person's name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email."),
  phone: z.string().trim().min(1, "Enter the phone / WhatsApp number."),
});

/**
 * Admin adds a customer: the account and its profile are made at once, without a password. No email yet (owner
 * 2026-12-11): the invite is sent separately with "Send invite" on the customer's Details, once email is set up.
 */
export const createCustomerAccount = act(async function createCustomerAccount(input: unknown): Promise<Result<{ customerId: string }>> {
  const me = await admin();
  const p = parse(NewCustomer, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { clubName, contactName, email } = p.data;
  const phone = normalizePhone(p.data.phone);
  if (!phone) return { ok: false, error: "Enter a valid phone / WhatsApp number. Outside Pakistan, start with + and the country code." };
  if (isStaffEmail(email)) return { ok: false, error: "This email can't be used for a customer." };
  const taken = await db().query.user.findFirst({ where: eq(user.email, email) });
  if (taken) return { ok: false, error: "An account with this email already exists." };
  const id = randomUUID();
  await db().insert(user).values({ id, name: clubName, email, emailVerified: false, kind: "customer", roles: ["customer"] });
  await createCustomer(id, clubName, phone, contactName);
  const c = await db().query.customer.findFirst({ where: eq(customer.userId, id) });
  await logAdmin(me.id, "user", id, "Customer added", { clubName, email });
  return done({ customerId: c!.id });
});

/**
 * "Send invite" (owner 2026-12-11: its own button): a one-time link (7 days) for a customer who has not set a password
 * yet, emailed to them and given back to copy for WhatsApp. Any older link stops working.
 */
export const sendCustomerInvite = act(async function sendCustomerInvite(userId: string): Promise<Result<{ url: string; emailed: boolean }>> {
  const me = await admin();
  const u = await db().query.user.findFirst({ where: and(eq(user.id, userId), eq(user.kind, "customer")) });
  if (!u) return { ok: false, error: "Customer not found." };
  if (u.status !== "active") return { ok: false, error: "Enable the account first." };
  const has = await db().query.account.findFirst({ where: eq(account.userId, userId) });
  if (has) return { ok: false, error: "This customer already set a password. They can use Forgot password on the login page." };
  const c = await db().query.customer.findFirst({ where: eq(customer.userId, userId) });
  const url = await createInvite(userId);
  const emailed = await emailInvite(u.email, c?.clubName ?? "", url);
  await logAdmin(me.id, "user", userId, emailed ? "Invite emailed" : "Invite link made · not emailed");
  // The link goes back only when the email failed (to copy for WhatsApp); emailed, it stays in the customer's inbox.
  return done({ url: emailed ? "" : url, emailed });
});

export const resetStaffPassword = act(async function resetStaffPassword(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.PasswordReset, input);
  if ("error" in p) return { ok: false, error: p.error };
  const target = await db().query.user.findFirst({ where: and(eq(user.id, p.data.id), eq(user.kind, "staff")) });
  if (!target) return { ok: false, error: "User not found." };
  const hash = await hashPassword(p.data.password);
  const rows = await db().update(account).set({ password: hash })
    .where(and(eq(account.userId, target.id), eq(account.providerId, "credential"))).returning({ id: account.id });
  if (rows.length === 0) {
    await db().insert(account).values({ id: randomUUID(), accountId: target.id, providerId: "credential", userId: target.id, password: hash });
  }
  await db().update(user).set({ passwordEnc: encryptSecret(p.data.password, env().STAFF_PASSWORD_KEY) }).where(eq(user.id, target.id));
  await db().delete(session).where(eq(session.userId, target.id));
  await logAdmin(me.id, "user", target.id, "Password reset");
  return done();
});

/** Admin views a staff password (decrypted on request, every view is logged). */
export const revealStaffPassword = act(async function revealStaffPassword(id: string): Promise<Result<string | null>> {
  const me = await admin();
  const target = await db().query.user.findFirst({ where: and(eq(user.id, id), eq(user.kind, "staff")) });
  if (!target) return { ok: false, error: "User not found." };
  const plain = decryptSecret(target.passwordEnc, env().STAFF_PASSWORD_KEY);
  await logAdmin(me.id, "user", target.id, "Password viewed");
  return { ok: true, data: plain };
});

// ---------- Products (categories) & fabrics ----------

async function nameTaken(table: typeof category | typeof fabric | typeof machine | typeof courier | typeof garmentSize | typeof articleGroup | typeof part, name: string, id?: string) {
  const same = sql`lower(${table.name}) = lower(${name})`;
  const row = await db().select({ id: table.id }).from(table).where(id ? and(same, ne(table.id, id)) : same).limit(1);
  return row.length > 0;
}

/** Spec 017: a name already used by another category or fabric of the same owner (global, or one customer). */
async function ownNameTaken(table: typeof articleGroup, owner: string | null, name: string, id?: string) {
  const row = await db().select({ id: table.id }).from(table).where(and(
    sql`lower(${table.name}) = lower(${name})`, ownedBy(table.customerId, owner), id ? ne(table.id, id) : undefined,
  )).limit(1);
  return row.length > 0;
}

/** A fabric of the same owner with this name and GSM (owner 2026-11-25); case is ignored. */
async function fabricTaken(owner: string | null, name: string, gsm: number, id?: string) {
  const row = await db().select({ id: fabric.id }).from(fabric).where(and(
    sql`lower(${fabric.name}) = lower(${name})`, eq(fabric.gsm, gsm), ownedBy(fabric.customerId, owner), id ? ne(fabric.id, id) : undefined,
  )).limit(1);
  return row.length > 0;
}

/** Spec 017: a new catalog row's owner is a real customer, or global (null). */
async function ownerOk(owner: string | null) {
  return owner === null || !!(await customerOf(owner));
}

/** Saves a product (named "Product" in Admin since 2026-10-29); returns its id (for "+ Create product" in a dropdown). */
export const saveCategory = act(async function saveCategory(input: unknown): Promise<Result<string>> {
  const me = await productAdmin();
  const p = parse(S.Category, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, cover, ...fields } = p.data;
  // Spec 017: a product is in its category's catalog (global or that customer's), and stays in it.
  const group = await db().query.articleGroup.findFirst({ where: eq(articleGroup.id, fields.groupId) });
  if (!group) return { ok: false, error: "Choose the category." };
  const before = id ? await db().query.category.findFirst({ where: eq(category.id, id) }) : undefined;
  if (id && !before) return { ok: false, error: "Not found." };
  if (before && before.customerId !== group.customerId) return { ok: false, error: "Choose a category of the same catalog." };
  const data = { ...fields, customerId: group.customerId };
  // Names repeat across categories (Baseball Jersey, Basketball Jersey), not within one (owner 2026-10-29).
  const same = and(sql`lower(${category.name}) = lower(${data.name})`, eq(category.groupId, data.groupId), id ? ne(category.id, id) : undefined);
  if ((await db().select({ id: category.id }).from(category).where(same).limit(1)).length) {
    return { ok: false, error: "This category already has a product with this name." };
  }
  const [row] = id
    ? await db().update(category).set(data).where(eq(category.id, id)).returning({ id: category.id })
    : await db().insert(category).values(data).returning({ id: category.id });
  if (cover !== undefined && !(cover && "id" in cover)) {
    // New cover or none: the old one leaves the database and the cloud.
    const old = await db().select().from(customerDoc).where(and(eq(customerDoc.categoryId, row.id), eq(customerDoc.kind, "product_cover")));
    if (old.length) await db().delete(customerDoc).where(inArray(customerDoc.id, old.map((d) => d.id)));
    for (const d of old) if (d.provider && d.fileKey) await storageFor(d.provider as ProviderName).delete(d.fileKey).catch(() => {});
    if (cover) {
      await db().insert(customerDoc).values({
        customerId: null, kind: "product_cover", categoryId: row.id, name: `${data.name} · cover · ${randomUUID().slice(0, 8)}`,
        provider: cover.file.provider, fileKey: cover.file.key, fileName: cover.file.name, mime: cover.file.mime, size: cover.file.size,
      });
    }
  }
  await logAdmin(me.id, "category", row.id, id ? "Updated" : "Created", { ...data, cover: cover === undefined ? undefined : cover ? "set" : "removed" });
  return done(row.id);
});

/** Saves a Category (above articles) or a Part (of articles); names are unique (owner 2026-10-29). */
export const saveNamed = act(async function saveNamed(kind: "group" | "part", input: unknown): Promise<Result<string>> {
  const me = await productAdmin();
  const p = parse(S.Named, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, customerId, ...data } = p.data;
  if (kind === "part") {
    if (await nameTaken(part, data.name, id)) return { ok: false, error: "A part with this name already exists." };
    const [row] = id
      ? await db().update(part).set(data).where(eq(part.id, id)).returning({ id: part.id })
      : await db().insert(part).values(data).returning({ id: part.id });
    await logAdmin(me.id, kind, row.id, id ? "Updated" : "Created", data);
    return done(row.id);
  }
  // Categories (spec 017): unique per owner; an edit keeps its owner.
  const before = id ? await db().query.articleGroup.findFirst({ where: eq(articleGroup.id, id) }) : undefined;
  if (id && !before) return { ok: false, error: "Not found." };
  const owner = before ? before.customerId : customerId;
  if (!(await ownerOk(owner))) return { ok: false, error: "Customer not found." };
  if (await ownNameTaken(articleGroup, owner, data.name, id)) return { ok: false, error: "A category with this name already exists." };
  const [row] = id
    ? await db().update(articleGroup).set(data).where(eq(articleGroup.id, id)).returning({ id: articleGroup.id })
    : await db().insert(articleGroup).values({ ...data, customerId: owner }).returning({ id: articleGroup.id });
  await logAdmin(me.id, kind, row.id, id ? "Updated" : "Created", { ...data, customerId: owner });
  return done(row.id);
});

/**
 * Deletes a Category (not while it has articles: delete or move them first) or a Part (articles that had it lose it;
 * old requests keep part names as text).
 */
export const deleteNamed = act(async function deleteNamed(kind: "group" | "part", id: string): Promise<Result> {
  const me = await productAdmin();
  const table = kind === "group" ? articleGroup : part;
  const row = await db().select().from(table).where(eq(table.id, id)).then((r) => r[0]);
  if (!row) return { ok: false, error: "Not found." };
  if (kind === "group") {
    const n = (await db().select({ id: category.id }).from(category).where(eq(category.groupId, id))).length;
    if (n) return { ok: false, error: `${row.name} has ${n} article${n > 1 ? "s" : ""}. Delete them or move them to another category first.` };
    await db().delete(table).where(eq(table.id, id));
  } else {
    await db().delete(table).where(eq(table.id, id));
  }
  await logAdmin(me.id, kind, id, "Deleted", { name: row.name });
  return done();
});

/**
 * Deletes an article. Not while it has styles (delete them first, so no pictures are left behind) or is in a
 * customer's price list. Old requests keep the article name.
 */
export const deleteCategory = act(async function deleteCategory(id: string): Promise<Result> {
  const me = await productAdmin();
  const row = await db().query.category.findFirst({ where: eq(category.id, id) });
  if (!row) return { ok: false, error: "Not found." };
  if (await db().query.style.findFirst({ where: eq(style.articleId, id) })) {
    return { ok: false, error: `${row.name} has styles. Delete its styles first (Administration → Styles).` };
  }
  if (await db().query.priceRow.findFirst({ where: or(eq(priceRow.product1Id, id), eq(priceRow.product2Id, id)) })) {
    return { ok: false, error: `${row.name} is in a customer's price list. Remove it there first.` };
  }
  const docs = await db().select().from(customerDoc).where(eq(customerDoc.categoryId, id));
  await db().delete(customerDoc).where(eq(customerDoc.categoryId, id));
  await db().delete(category).where(eq(category.id, id));
  for (const d of docs) if (d.provider && d.fileKey && d.customerId === null) await storageFor(d.provider as ProviderName).delete(d.fileKey).catch(() => {});
  await logAdmin(me.id, "category", id, "Deleted", { name: row.name });
  return done();
});

export const saveFabric = act(async function saveFabric(input: unknown): Promise<Result> {
  const me = await productAdmin();
  const p = parse(S.Fabric, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, customerId, ...data } = p.data;
  // Spec 017: global or one customer's fabric; an edit keeps its owner. Names are unique per owner.
  const before = id ? await db().query.fabric.findFirst({ where: eq(fabric.id, id) }) : undefined;
  if (id && !before) return { ok: false, error: "Not found." };
  const owner = before ? before.customerId : customerId;
  if (!(await ownerOk(owner))) return { ok: false, error: "Customer not found." };
  // Owner 2026-11-25: the same name may be saved again with another GSM ("Polyzone" 130, 160, 200).
  if (await fabricTaken(owner, data.name, data.gsm, id)) return { ok: false, error: `${data.name} ${data.gsm} GSM already exists.` };
  const [row] = id
    ? await db().update(fabric).set(data).where(eq(fabric.id, id)).returning({ id: fabric.id })
    : await db().insert(fabric).values({ ...data, customerId: owner }).returning({ id: fabric.id });
  await logAdmin(me.id, "fabric", row.id, id ? "Updated" : "Created", { ...data, customerId: owner });
  return done();
});

/**
 * Deletes a fabric (owner 2026-11-28). Not while an order line, an order's job sheet or a price list has it (they keep
 * its name as text, "Polyzone 160 GSM"): hide it instead, so old orders stay as they were. Its Ready Garment Weights go
 * with it.
 */
export const deleteFabric = act(async function deleteFabric(id: string): Promise<Result> {
  const me = await productAdmin();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Not found." };
  const f = await db().query.fabric.findFirst({ where: eq(fabric.id, id) });
  if (!f) return { ok: false, error: "Not found." };
  const names = [...new Set([fabricLabel(f), f.name])].map((n) => n.toLowerCase());
  const has = (col: typeof schema.requestItem.fabric | typeof schema.orderArtwork.fabric | typeof priceRow.fabric1 | typeof priceRow.fabric2) =>
    inArray(sql`lower(trim(${col}))`, names);
  const [item, sheet, price] = await Promise.all([
    db().select({ id: schema.requestItem.id }).from(schema.requestItem).where(has(schema.requestItem.fabric)).limit(1),
    db().select({ id: schema.orderArtwork.requestId }).from(schema.orderArtwork).where(has(schema.orderArtwork.fabric)).limit(1),
    db().select({ id: priceRow.id }).from(priceRow).where(or(has(priceRow.fabric1), has(priceRow.fabric2))).limit(1),
  ]);
  const label = fabricLabel(f);
  if (item.length || sheet.length) return { ok: false, error: `${label} is used on orders, so it can't be deleted. Hide it instead.` };
  if (price.length) return { ok: false, error: `${label} is in a price list. Remove it there first, or hide it.` };
  await db().delete(fabric).where(eq(fabric.id, id));
  await logAdmin(me.id, "fabric", id, "Deleted", { name: f.name, gsm: f.gsm, customerId: f.customerId });
  return done();
});

/** Print machines (owner 2026-11-12): Admin adds, renames, hides; the designer picks from the active ones. */
export const saveMachine = act(async function saveMachine(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.Machine, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, ...data } = p.data;
  if (await nameTaken(machine, data.name, id)) return { ok: false, error: "A machine with this name already exists." };
  const [row] = id
    ? await db().update(machine).set(data).where(eq(machine.id, id)).returning({ id: machine.id })
    : await db().insert(machine).values(data).returning({ id: machine.id });
  await logAdmin(me.id, "machine", row.id, id ? "Updated" : "Created", data);
  return done();
});

/** Courier companies (owner 2026-11-17): Admin adds, renames, hides; Shipment picks from the active ones. */
export const saveCourier = act(async function saveCourier(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.Courier, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, ...data } = p.data;
  if (await nameTaken(courier, data.name, id)) return { ok: false, error: "A courier with this name already exists." };
  const [row] = id
    ? await db().update(courier).set(data).where(eq(courier.id, id)).returning({ id: courier.id })
    : await db().insert(courier).values(data).returning({ id: courier.id });
  await logAdmin(me.id, "courier", row.id, id ? "Updated" : "Created", data);
  return done();
});

/**
 * The Sizes tab (owner 2026-12-11): one size list for every style. A rename moves every style's saved Width & Height
 * and Ready Garment Weight figures to the new name; hiding keeps them (they come back with the size).
 */
export const saveSize = act(async function saveSize(input: unknown): Promise<Result> {
  const me = await productAdmin();
  const p = parse(S.GarmentSize, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, ...data } = p.data;
  if (await nameTaken(garmentSize, data.name, id)) return { ok: false, error: "This size is already in the list." };
  const before = id ? await db().query.garmentSize.findFirst({ where: eq(garmentSize.id, id) }) : undefined;
  if (id && !before) return { ok: false, error: "Not found." };
  const row = await withTx(async (tx) => {
    const [r] = id
      ? await tx.update(garmentSize).set(data).where(eq(garmentSize.id, id)).returning({ id: garmentSize.id })
      : await tx.insert(garmentSize).values(data).returning({ id: garmentSize.id });
    if (before && before.name !== data.name) {
      await tx.update(panelSize).set({ size: data.name }).where(eq(panelSize.size, before.name));
      await tx.update(garmentWeight).set({ size: data.name }).where(eq(garmentWeight.size, before.name));
    }
    return r;
  });
  await logAdmin(me.id, "size", row.id, id ? "Updated" : "Created", { ...data, oldName: before?.name });
  return done();
});

/** Deletes a size and every style's Width & Height and Ready Garment Weight figures for it (orders keep their sizes). */
export const deleteSize = act(async function deleteSize(id: string): Promise<Result> {
  const me = await productAdmin();
  const row = await db().query.garmentSize.findFirst({ where: eq(garmentSize.id, id) });
  if (!row) return { ok: false, error: "Not found." };
  await withTx(async (tx) => {
    await tx.delete(panelSize).where(eq(panelSize.size, row.name));
    await tx.delete(garmentWeight).where(eq(garmentWeight.size, row.name));
    await tx.delete(garmentSize).where(eq(garmentSize.id, id));
  });
  await logAdmin(me.id, "size", id, "Deleted", { name: row.name });
  return done();
});

/**
 * A department for Employees (owner 2026-11-14). A new one gets a key from its name ("Quality Check" → quality-check).
 * Any name can change (owner 2026-11-14); it is only the department's name here, the production flow uses the key.
 */
export const saveDepartment = act(async function saveDepartment(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.Department, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { key, sortOrder: asked, ...rest } = p.data;
  // One number per department (owner 2026-11-14): a new one without a number gets the next free one.
  const all = await db().select({ key: department.key, name: department.name, sortOrder: department.sortOrder }).from(department);
  const sortOrder = asked ?? (key ? all.find((x) => x.key === key)?.sortOrder : undefined) ?? all.reduce((m, x) => Math.max(m, x.sortOrder), 0) + 1;
  const clash = all.find((x) => x.key !== key && x.sortOrder === sortOrder);
  if (clash) return { ok: false, error: `Order ${sortOrder} is already ${clash.name}'s. Use ${all.reduce((m, x) => Math.max(m, x.sortOrder), 0) + 1} or change ${clash.name} first.` };
  const data = { ...rest, sortOrder };
  const same = await db().select({ key: department.key }).from(department).where(sql`lower(${department.name}) = lower(${data.name})`);
  if (same.some((x) => x.key !== key)) return { ok: false, error: "A department with this name already exists." };
  if (key) {
    const [before] = await db().select().from(department).where(eq(department.key, key));
    if (!before) return { ok: false, error: "Department not found." };
    await db().update(department).set({ ...data, updatedAt: new Date() }).where(eq(department.key, key));
    await logAdmin(me.id, "department", key, "Updated", data);
    return done();
  }
  const base = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "dept";
  const taken = new Set((await db().select({ key: department.key }).from(department)).map((x) => x.key));
  let k = base;
  for (let n = 2; taken.has(k); n++) k = `${base}-${n}`;
  await db().insert(department).values({ key: k, ...data });
  await logAdmin(me.id, "department", k, "Created", data);
  return done();
});

/** Deletes a department Admin added (owner 2026-11-14), only while it has no employees; the built-in ones stay. */
export const deleteDepartment = act(async function deleteDepartment(key: string): Promise<Result> {
  const me = await admin();
  const [d] = await db().select().from(department).where(eq(department.key, String(key)));
  if (!d) return { ok: false, error: "Department not found." };
  if (d.builtIn) return { ok: false, error: `${d.name} is part of the production flow; hide it instead.` };
  const [{ n }] = await db().select({ n: sql<number>`count(*)::int` }).from(employee).where(eq(employee.stage, d.key));
  if (n > 0) return { ok: false, error: `${d.name} has ${n} employee${n === 1 ? "" : "s"}. Delete ${n === 1 ? "that employee" : "them"} first, then the department.` };
  await db().delete(department).where(eq(department.key, d.key));
  await logAdmin(me.id, "department", d.key, "Deleted", {});
  return done();
});

/** Production workers without a login (owner 2026-11-12), by department: Printing's operators and others. */
export const saveEmployee = act(async function saveEmployee(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.Employee, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, sortOrder: asked, ...rest } = p.data;
  if (!(await db().select({ key: department.key }).from(department).where(eq(department.key, rest.stage))).length) return { ok: false, error: "Choose the department." };
  // One number per worker in a department (owner 2026-11-14): a new one without a number gets the next free one.
  const mates = await db().select({ id: employee.id, name: employee.name, sortOrder: employee.sortOrder }).from(employee).where(eq(employee.stage, rest.stage));
  const top = mates.reduce((m, x) => Math.max(m, x.sortOrder), 0);
  const sortOrder = asked ?? (id ? mates.find((x) => x.id === id)?.sortOrder : undefined) ?? top + 1;
  const clash = mates.find((x) => x.id !== id && x.sortOrder === sortOrder);
  if (clash) return { ok: false, error: `Order ${sortOrder} is already ${clash.name}'s. Use ${top + 1} or change ${clash.name} first.` };
  const data = { ...rest, sortOrder };
  // Files are this app's employee uploads (never another folder's key).
  if ([data.photo, ...data.files].some((f) => f && !f.key.startsWith("employees/"))) return { ok: false, error: "A file does not belong here. Upload it again." };
  if (data.cnic) {
    const [taken] = await db().select({ id: employee.id, name: employee.name }).from(employee).where(eq(employee.cnic, data.cnic));
    if (taken && taken.id !== id) return { ok: false, error: `This CNIC is already ${taken.name}'s.` };
  }
  const same = await db().select({ id: employee.id }).from(employee).where(and(eq(employee.stage, data.stage), sql`lower(${employee.name}) = lower(${data.name})`));
  if (same.some((x) => x.id !== id)) return { ok: false, error: "This department already has someone with this name." };
  const before = id ? await db().query.employee.findFirst({ where: eq(employee.id, id) }) : undefined;
  const [row] = id
    ? await db().update(employee).set({ ...data, updatedAt: new Date() }).where(eq(employee.id, id)).returning({ id: employee.id })
    : await db().insert(employee).values(data).returning({ id: employee.id });
  // Files taken off or replaced are removed from storage too.
  const kept = new Set([data.photo, ...data.files].flatMap((f) => (f ? [f.key] : [])));
  await removeEmployeeFiles([before?.photo ?? null, ...(before?.files ?? [])].filter((f) => f && !kept.has(f.key)));
  await logAdmin(me.id, "employee", row.id, id ? "Updated" : "Created", { ...data, photo: data.photo?.name ?? null, files: data.files.map((f) => f.name) });
  return done();
});

/** Removes employee files from storage (best effort: a missing file is not an error). */
async function removeEmployeeFiles(files: ({ provider: string; key: string } | null)[]) {
  await Promise.all(files.flatMap((f) => (f ? [storageFor(f.provider as ProviderName).delete(f.key).catch(() => {})] : [])));
}

/** Signed direct-upload target for an employee's picture or file (owner 2026-11-14). */
export const createEmployeeUpload = act(async function createEmployeeUpload(input: unknown): Promise<Result<UploadTarget>> {
  await admin();
  const p = parse(S.StoredFile.pick({ name: true, mime: true, size: true }), input);
  if ("error" in p) return { ok: false, error: p.error };
  return { ok: true, data: await cloudStorage().createUpload(employeeFileKey(p.data.name), p.data.mime, p.data.size) };
});

/** Deletes an employee or a Printing list entry (owner 2026-11-12: Admin adds and deletes); past print runs keep the name. */
export const deleteProductionEntry = act(async function deleteProductionEntry(kind: "employee" | "print_option" | "machine" | "paper_size" | "courier", id: string): Promise<Result> {
  const me = await admin();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Not found." };
  // A machine (owner 2026-11-12: Admin adds and deletes): orders keep its name as text.
  const gone = kind === "employee"
    ? await db().delete(employee).where(eq(employee.id, id)).returning({ id: employee.id, photo: employee.photo, files: employee.files })
    // A courier: shipments keep its name as text.
    : kind === "courier"
    ? await db().delete(courier).where(eq(courier.id, id)).returning({ id: courier.id })
    : kind === "machine"
    ? await db().delete(machine).where(eq(machine.id, id)).returning({ id: machine.id })
    // A paper size goes with its GSM (owner 2026-11-17).
    : kind === "paper_size"
    ? await db().delete(paperSize).where(eq(paperSize.id, id)).returning({ id: paperSize.id })
    : await db().delete(printOption).where(eq(printOption.id, id)).returning({ id: printOption.id });
  if (!gone.length) return { ok: false, error: "Not found." };
  // An employee's picture and files go with them (owner 2026-11-14).
  const g = gone[0] as { photo?: { provider: string; key: string } | null; files?: { provider: string; key: string }[] };
  await removeEmployeeFiles([g.photo ?? null, ...(g.files ?? [])]);
  await logAdmin(me.id, kind, id, "Deleted", {});
  return done();
});

/** Printing's lists (owner 2026-11-12): ink brands, paper brands; Transfer's lists. */
export const savePrintOption = act(async function savePrintOption(input: unknown): Promise<Result<string>> {
  const me = await admin();
  const p = parse(S.PrintOption, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, ...data } = p.data;
  const same = await db().select({ id: printOption.id }).from(printOption).where(and(eq(printOption.kind, data.kind), sql`lower(${printOption.name}) = lower(${data.name})`));
  if (same.some((x) => x.id !== id)) return { ok: false, error: "This list already has this name." };
  const [row] = id
    ? await db().update(printOption).set(data).where(eq(printOption.id, id)).returning({ id: printOption.id })
    : await db().insert(printOption).values(data).returning({ id: printOption.id });
  await logAdmin(me.id, "print_option", row.id, id ? "Updated" : "Created", data);
  // Its id, so a picker can choose a brand just created (owner 2026-11-17).
  return done(row.id);
});

// ---------- Paper: each brand's sizes, each size's GSM (owner 2026-11-17) ----------

const PaperName = (what: string) => z.string().trim().min(1, `Write the ${what}.`).max(40, `Use 40 letters or fewer for the ${what}.`);
const PaperSizeInput = z.object({
  id: z.string().uuid().optional(),
  brandId: z.string().uuid("Choose the paper brand."),
  name: PaperName("paper size"),
  gsm: z.array(PaperName("GSM")).min(1, "Add at least one GSM.").max(30),
});

/** A paper size of a brand with the GSM it comes in, saved together (the GSM list replaces the old one). */
export const savePaperSize = act(async function savePaperSize(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(PaperSizeInput, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, brandId, name } = p.data;
  const gsm = [...new Map(p.data.gsm.map((g) => [g.toLowerCase(), g])).values()];
  const [b] = await db().select({ id: printOption.id }).from(printOption).where(and(eq(printOption.id, brandId), eq(printOption.kind, "paper_brand")));
  if (!b) return { ok: false, error: "Choose the paper brand." };
  const same = await db().select({ id: paperSize.id }).from(paperSize).where(and(eq(paperSize.brandId, brandId), sql`lower(${paperSize.name}) = lower(${name})`));
  if (same.some((x) => x.id !== id)) return { ok: false, error: `This brand already has ${name}.` };
  const res = await withTx(async (tx) => {
    let sizeId = id;
    if (id) {
      const moved = await tx.update(paperSize).set({ brandId, name }).where(eq(paperSize.id, id)).returning({ id: paperSize.id });
      if (!moved.length) return { ok: false, error: "Not found." } as const;
    } else {
      const [{ n }] = await tx.select({ n: sql<number>`coalesce(max(${paperSize.sortOrder}), 0)::int` }).from(paperSize).where(eq(paperSize.brandId, brandId));
      [{ id: sizeId }] = await tx.insert(paperSize).values({ brandId, name, sortOrder: n + 1 }).returning({ id: paperSize.id });
    }
    // The GSM as listed, in that order: the ones kept stay, the others go, new ones are added.
    const had = await tx.select({ id: paperGsm.id, name: paperGsm.name }).from(paperGsm).where(eq(paperGsm.sizeId, sizeId!));
    const keep = (g: string) => had.find((h) => h.name.toLowerCase() === g.toLowerCase());
    const drop = had.filter((h) => !gsm.some((g) => g.toLowerCase() === h.name.toLowerCase())).map((h) => h.id);
    if (drop.length) await tx.delete(paperGsm).where(inArray(paperGsm.id, drop));
    for (const [i, g] of gsm.entries()) {
      const k = keep(g);
      if (k) await tx.update(paperGsm).set({ name: g, sortOrder: i + 1 }).where(eq(paperGsm.id, k.id));
      else await tx.insert(paperGsm).values({ sizeId: sizeId!, name: g, sortOrder: i + 1 });
    }
    return { ok: true, id: sizeId! } as const;
  });
  if (!res.ok) return res;
  await logAdmin(me.id, "paper_size", res.id, id ? "Updated" : "Created", { brandId, name, gsm });
  return done();
});

// ---------- Uploads for styles, and customers' own size charts ----------


async function customerOf(id: string) {
  return db().query.customer.findFirst({ where: eq(customer.id, id) });
}

/** Signed direct-upload target for a size chart or pattern (the file never passes through this server). */
export const createDocUpload = act(async function createDocUpload(input: unknown): Promise<Result<UploadTarget>> {
  await productAdmin();
  const p = parse(S.UploadRequest, input);
  if ("error" in p) return { ok: false, error: p.error };
  let key: string;
  if (p.data.customerId) {
    const c = await customerOf(p.data.customerId);
    if (!c) return { ok: false, error: "Customer not found." };
    key = customerDocKey(c.folderSlug, p.data.kind, p.data.fileName);
  } else key = companyDocKey(p.data.kind, p.data.fileName);
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size) };
});

// ---------- Styles: product, name, parts, mockup patterns and size specs (owner 2026-10-29) ----------

/**
 * Saves a style with its parts and its files: mockup patterns and size specs, each list with one main (main first).
 * Files are kept, added (uploaded on Save) or removed; removed files leave the cloud too. Renaming moves customers'
 * own size charts of the style along. The product is fixed once saved.
 */
export const saveStyle = act(async function saveStyle(input: unknown): Promise<Result<string>> {
  const me = await productAdmin();
  const p = parse(S.Style, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, name, active, sortOrder, patterns, mockups, photos } = p.data;
  const before = id ? await db().query.style.findFirst({ where: eq(style.id, id) }) : undefined;
  if (id && !before) return { ok: false, error: "Not found." };
  const categoryId = before?.articleId ?? p.data.categoryId;
  const product = await db().query.category.findFirst({ where: eq(category.id, categoryId) });
  if (!product) return { ok: false, error: "Choose the product." };
  const dup = await db().select({ id: style.id }).from(style).where(and(
    eq(style.articleId, categoryId), sql`lower(${style.name}) = lower(${name})`, id ? ne(style.id, id) : undefined,
  )).limit(1);
  if (dup.length) return { ok: false, error: `${product.name} already has the style "${name}".` };

  const values = { articleId: categoryId, name, active, sortOrder, patterns };
  const [row] = before
    ? await db().update(style).set(values).where(eq(style.id, before.id)).returning({ id: style.id })
    : await db().insert(style).values(values).returning({ id: style.id });

  // Only the style's own mockups and photos: customers' size specs and old company size specs are left as they are
  // (owner 2026-12-08: size specs are per customer; old requests still point at the old ones).
  const existing = await db().select().from(customerDoc).where(and(
    eq(customerDoc.styleId, row.id), isNull(customerDoc.customerId), inArray(customerDoc.kind, ["mockup_pattern", "piece_photo"]),
  ));
  const keep = new Set([...mockups, ...photos].flatMap((f) => (f.id ? [f.id] : [])));
  const gone = existing.filter((d) => !keep.has(d.id));
  const lists = [["mockup_pattern", mockups, "mockup"], ["piece_photo", photos, "real piece"]] as const;
  for (const [kind, list, word] of lists) {
    for (const [i, f] of list.entries()) {
      const common = { categoryId, neckStyle: name, active, sortOrder: i + 1, isMain: f.isMain };
      if (f.id) {
        await db().update(customerDoc).set(common).where(and(eq(customerDoc.id, f.id), eq(customerDoc.styleId, row.id)));
      } else if (f.file) {
        await db().insert(customerDoc).values({
          ...common, customerId: null, kind, styleId: row.id, name: `${product.name} · ${name} · ${word} · ${randomUUID().slice(0, 8)}`,
          provider: f.file.provider, fileKey: f.file.key, fileName: f.file.name, mime: f.file.mime, size: f.file.size,
        });
      }
    }
  }
  if (gone.length) await db().delete(customerDoc).where(inArray(customerDoc.id, gone.map((d) => d.id)));
  for (const d of gone) if (d.provider && d.fileKey) await storageFor(d.provider as ProviderName).delete(d.fileKey).catch(() => {});
  // Width & Height (spec 017): cells of panels the style no longer has go (sizes are on the Sizes tab, 2026-12-11).
  await db().delete(panelSize).where(and(eq(panelSize.styleId, row.id), notInArray(panelSize.panel, patterns.length ? patterns : [""])));
  if (before && before.name !== name) {
    await db().update(customerDoc).set({ neckStyle: name }).where(and(
      eq(customerDoc.categoryId, categoryId), isNotNull(customerDoc.customerId), sql`lower(${customerDoc.neckStyle}) = lower(${before.name})`,
    ));
  }
  await logAdmin(me.id, "style", row.id, before ? "Updated" : "Created", {
    product: product.name, style: name, oldName: before?.name, active, patterns, mockups: mockups.length, photos: photos.length,
  });
  return done(row.id);
});

/**
 * A global style for one customer (owner 2026-12-08): their own size specs (kept, added or removed; removed files
 * leave the cloud) and whether it is on for them. It is on only with a size spec; one customer's specs never touch
 * another's.
 */
export const saveCustomerStyle = act(async function saveCustomerStyle(input: unknown): Promise<Result> {
  const me = await productAdmin();
  const p = parse(S.CustomerStyle, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { customerId, styleId, active, specs } = p.data;
  if (!(await customerOf(customerId))) return { ok: false, error: "Customer not found." };
  const [s] = await db().select({ id: style.id, name: style.name, articleId: style.articleId, product: category.name, owner: category.customerId })
    .from(style).innerJoin(category, eq(category.id, style.articleId)).where(eq(style.id, styleId));
  if (!s || s.owner !== null) return { ok: false, error: "This style no longer exists." };
  const mine = and(eq(customerDoc.customerId, customerId), eq(customerDoc.styleId, s.id), eq(customerDoc.kind, "size_chart"));
  const existing = await db().select().from(customerDoc).where(mine);
  const keep = new Set(specs.flatMap((f) => (f.id ? [f.id] : [])));
  if ([...keep].some((id) => !existing.some((d) => d.id === id))) return { ok: false, error: "A size spec was removed meanwhile. Open the style again." };
  const gone = existing.filter((d) => !keep.has(d.id));
  if (gone.length) {
    const ids = gone.map((d) => d.id);
    const used = await db().select({ id: schema.requestItem.id }).from(schema.requestItem)
      .where(sql`${schema.requestItem.sizeChartDocIds} && ${sql.raw(`'{${ids.join(",")}}'::uuid[]`)}`).limit(1);
    if (used.length) return { ok: false, error: "A size spec you removed was sent with a request, so it stays. Add a new one and make it main instead." };
  }
  await withTx(async (tx) => {
    for (const [i, f] of specs.entries()) {
      const common = { categoryId: s.articleId, neckStyle: s.name, active: true, sortOrder: i + 1, isMain: f.isMain };
      if (f.id) await tx.update(customerDoc).set(common).where(and(mine, eq(customerDoc.id, f.id)));
      else if (f.file) {
        await tx.insert(customerDoc).values({
          ...common, customerId, kind: "size_chart", styleId: s.id, name: `${s.product} · ${s.name} · size spec · ${randomUUID().slice(0, 8)}`,
          provider: f.file.provider, fileKey: f.file.key, fileName: f.file.name, mime: f.file.mime, size: f.file.size,
        });
      }
    }
    if (gone.length) await tx.delete(customerDoc).where(inArray(customerDoc.id, gone.map((d) => d.id)));
    await tx.insert(customerStyle).values({ customerId, styleId: s.id, active })
      .onConflictDoUpdate({ target: [customerStyle.customerId, customerStyle.styleId], set: { active, updatedAt: new Date() } });
  });
  for (const d of gone) if (d.provider && d.fileKey) await storageFor(d.provider as ProviderName).delete(d.fileKey).catch(() => {});
  await logAdmin(me.id, "customer_style", `${customerId}:${s.id}`, active ? "Switched on" : "Switched off", { style: s.name, product: s.product, specs: specs.length });
  return done();
});

/** A global fabric switched on or off for one customer (owner 2026-12-08). */
export const saveCustomerFabric = act(async function saveCustomerFabric(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.CustomerFabric, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { customerId, fabricId, active } = p.data;
  if (!(await customerOf(customerId))) return { ok: false, error: "Customer not found." };
  const f = await db().query.fabric.findFirst({ where: and(eq(fabric.id, fabricId), isNull(fabric.customerId)) });
  if (!f) return { ok: false, error: "This fabric no longer exists." };
  await db().insert(customerFabric).values({ customerId, fabricId, active })
    .onConflictDoUpdate({ target: [customerFabric.customerId, customerFabric.fabricId], set: { active, updatedAt: new Date() } });
  await logAdmin(me.id, "customer_fabric", `${customerId}:${fabricId}`, active ? "Switched on" : "Switched off", { name: f.name, gsm: f.gsm });
  return done();
});

/**
 * Deletes a style: its mockup patterns, size specs and customers' own charts of it, with their files. Not when a
 * mockup request was sent with them (it shows them); then hide it instead.
 */
export const deleteStyle = act(async function deleteStyle(id: string): Promise<Result> {
  const me = await productAdmin();
  const row = await db().query.style.findFirst({ where: eq(style.id, id) });
  if (!row) return { ok: false, error: "Not found." };
  if (await db().query.priceRow.findFirst({ where: or(eq(priceRow.style1Id, id), eq(priceRow.style2Id, id)) })) {
    return { ok: false, error: `${row.name} is in a customer's price list. Remove it there first, or untick Active to hide it.` };
  }
  const docs = await db().select().from(customerDoc).where(or(
    eq(customerDoc.styleId, id),
    and(eq(customerDoc.categoryId, row.articleId), isNotNull(customerDoc.customerId), sql`lower(${customerDoc.neckStyle}) = lower(${row.name})`),
  ));
  const ids = docs.map((d) => d.id);
  if (ids.length) {
    const used = await db().select({ id: schema.requestItem.id }).from(schema.requestItem).where(or(
      inArray(schema.requestItem.patternDocId, ids), sql`${schema.requestItem.sizeChartDocIds} && ${sql.raw(`'{${ids.join(",")}}'::uuid[]`)}`,
    )).limit(1);
    if (used.length) return { ok: false, error: "This style was sent in a mockup request. Untick Active to hide it instead." };
  }
  if (ids.length) await db().delete(customerDoc).where(inArray(customerDoc.id, ids));
  await db().delete(style).where(eq(style.id, id));
  for (const d of docs) if (d.provider && d.fileKey) await storageFor(d.provider as ProviderName).delete(d.fileKey).catch(() => {});
  await logAdmin(me.id, "style", id, "Deleted", { style: row.name, files: docs.length });
  return done();
});

/**
 * Saves one style's Width & Height grid (spec 017): inches per panel and size. Only the style's current panels and
 * the active sizes (Sizes tab) are kept; a cell with neither width nor height is removed.
 */
export const savePanelSizes = act(async function savePanelSizes(input: unknown): Promise<Result> {
  const me = await productAdmin();
  const p = parse(S.PanelSizes, input);
  if ("error" in p) return { ok: false, error: p.error };
  const s = await db().query.style.findFirst({ where: eq(style.id, p.data.styleId) });
  if (!s) return { ok: false, error: "This style no longer exists." };
  const sizes = await activeSizeNames();
  const filled = p.data.cells.filter((c) => s.patterns.includes(c.panel) && sizes.includes(c.size) && (c.width !== null || c.height !== null));
  if (new Set(filled.map((c) => `${c.panel}\u0000${c.size}`)).size !== filled.length) return { ok: false, error: "A panel and size is given twice." };
  await withTx(async (tx) => {
    await tx.delete(panelSize).where(eq(panelSize.styleId, s.id));
    if (filled.length) {
      await tx.insert(panelSize).values(filled.map((c) => ({ styleId: s.id, panel: c.panel, size: c.size, widthIn: c.width, heightIn: c.height })));
    }
  });
  await logAdmin(me.id, "style", s.id, "Width & height saved", { style: s.name, cells: filled.length });
  return done();
});

/**
 * Saves one style's Ready Garment Weight grid (owner 2026-11-25; per fabric 2026-11-28): kg of a ready piece per
 * fabric and size. Only the active sizes (Sizes tab) and its own catalog's fabrics (global or that customer's) are kept; an empty box is removed.
 */
export const saveGarmentWeights = act(async function saveGarmentWeights(input: unknown): Promise<Result> {
  const me = await productAdmin();
  const p = parse(S.GarmentWeights, input);
  if ("error" in p) return { ok: false, error: p.error };
  const [s] = await db().select({ id: style.id, name: style.name, owner: category.customerId }).from(style)
    .innerJoin(category, eq(category.id, style.articleId)).where(eq(style.id, p.data.styleId));
  if (!s) return { ok: false, error: "This style no longer exists." };
  const fabricIds = [...new Set(p.data.cells.map((c) => c.fabricId))];
  const allowed = fabricIds.length ? await db().select({ id: fabric.id, customerId: fabric.customerId }).from(fabric).where(inArray(fabric.id, fabricIds)) : [];
  const ok = new Set(allowed.filter((f) => f.customerId === s.owner).map((f) => f.id));
  if (fabricIds.some((id) => !ok.has(id))) return { ok: false, error: "A fabric is no longer in the list. Open the page again." };
  const sizes = await activeSizeNames();
  const filled = p.data.cells.filter((c): c is { fabricId: string; size: string; kg: string } => sizes.includes(c.size) && c.kg !== null);
  if (new Set(filled.map((c) => `${c.fabricId}|${c.size}`)).size !== filled.length) return { ok: false, error: "A size is given twice for one fabric." };
  await withTx(async (tx) => {
    await tx.delete(garmentWeight).where(eq(garmentWeight.styleId, s.id));
    if (filled.length) await tx.insert(garmentWeight).values(filled.map((c) => ({ styleId: s.id, fabricId: c.fabricId, size: c.size, kg: c.kg })));
  });
  await logAdmin(me.id, "style", s.id, "Ready Garment Weight saved", { style: s.name, weights: filled.length, fabrics: new Set(filled.map((c) => c.fabricId)).size });
  return done();
});

// ---------- Per-customer price list ----------

export const savePriceRow = act(async function savePriceRow(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.PriceRow, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, customerId, kind, currency, pieces, price, sizePrices } = p.data;
  const cust = await customerOf(customerId);
  if (!cust) return { ok: false, error: "Customer not found." };
  // Owner 2026-12-09: in the chosen currency, in cents; dollars may have cents, rupees are whole.
  if (![price, ...sizePrices.map((x) => x.price)].every((c) => centsOk(c, currency))) {
    return { ok: false, error: currency === "PKR" ? "Rupee prices are whole numbers." : "Prices are dollars with at most 2 decimals." };
  }
  const sizes = checkSizePrices(sizePrices);
  if (!sizes.ok) return { ok: false, error: sizes.error };
  const before = id ? await db().query.priceRow.findFirst({ where: and(eq(priceRow.id, id), eq(priceRow.customerId, customerId)) }) : undefined;
  if (id && !before) return { ok: false, error: "Not found." };
  const kept = before ? [
    { productId: before.product1Id, styleId: before.style1Id, fabric: before.fabric1 },
    { productId: before.product2Id, styleId: before.style2Id, fabric: before.fabric2 },
  ] : [];
  // Spec 017 (owner 2026-12-08): each piece is a global style switched on for this customer, of that product, and a
  // fabric switched on for them; what an older row already has may stay. A kit's two pieces share one Category.
  const [onStyles, fabrics] = await Promise.all([enabledStyleIds(customerId), orderFabrics(customerId)]);
  const groups: (string | null)[] = [];
  for (const [i, x] of pieces.entries()) {
    const which = kind === "kit" ? `Piece ${i + 1}: ` : "";
    const [st] = await db().select({ productId: style.articleId, groupId: category.groupId, owner: category.customerId })
      .from(style).innerJoin(category, eq(category.id, style.articleId)).where(eq(style.id, x.styleId));
    const same = kept[i]?.styleId === x.styleId && kept[i]?.productId === x.productId;
    if (!st || st.productId !== x.productId || (!same && (st.owner !== null || !onStyles.has(x.styleId)))) {
      return { ok: false, error: `${which}choose a product and a style switched on for this customer.` };
    }
    if (!fabrics.some((f) => fabricLabel(f) === x.fabric) && kept[i]?.fabric !== x.fabric) {
      return { ok: false, error: `${which}choose a fabric switched on for this customer.` };
    }
    groups.push(st.groupId);
  }
  if (kind === "kit" && groups[0] !== groups[1]) return { ok: false, error: "Both pieces of a kit must be in the same Category." };
  const [a, b] = pieces;
  const data = {
    customerId, kind, currency, price, sizePrices: sizes.list,
    product1Id: a.productId, style1Id: a.styleId, fabric1: a.fabric,
    product2Id: b?.productId ?? null, style2Id: b?.styleId ?? null, fabric2: b?.fabric ?? null,
  };
  const mine = and(eq(priceRow.id, id ?? ""), eq(priceRow.customerId, customerId));
  const [row] = id
    ? await db().update(priceRow).set(data).where(mine).returning({ id: priceRow.id })
    : await db().insert(priceRow).values(data).returning({ id: priceRow.id });
  if (!row) return { ok: false, error: "Not found." };
  // Remembered for this customer: the next new price starts in this currency (owner 2026-12-09).
  if (cust.currency !== currency) await db().update(customer).set({ currency }).where(eq(customer.id, customerId));
  await logAdmin(me.id, "price_row", row.id, id ? "Updated" : "Created", data);
  // Orders waiting on a price ("Price on request") get it now, so they can be invoiced (owner 2026-12-10).
  await priceWaitingOrders(customerId);
  return done();
});

export const deletePriceRow = act(async function deletePriceRow(customerId: string, id: string): Promise<Result> {
  const me = await admin();
  await db().delete(priceRow).where(and(eq(priceRow.id, id), eq(priceRow.customerId, customerId)));
  await logAdmin(me.id, "price_row", id, "Deleted", { customerId });
  return done();
});

/** A customer's rush charge, per piece (owner 2026-12-09): flat (cents in $ or Rs) or a percent of the item's price; null = none. */
export const saveRushCharge = act(async function saveRushCharge(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.RushCharge, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { customerId, kind, value, currency } = p.data;
  if (!(await customerOf(customerId))) return { ok: false, error: "Customer not found." };
  if (kind === "flat" && value !== null && !centsOk(value, currency)) {
    return { ok: false, error: currency === "PKR" ? "Rupee amounts are whole numbers." : "Dollar amounts have at most 2 decimals." };
  }
  const data = { rushKind: kind, rushValue: value, rushCurrency: currency };
  await db().update(customer).set(data).where(eq(customer.id, customerId));
  await logAdmin(me.id, "customer", customerId, kind ? "Rush charge saved" : "Rush charge removed", data);
  return done();
});

// ---------- Terms: the company's, and a customer's own ----------

/** Publishes a new version of the company's terms (customerId null) or of one customer's own terms. */
export const publishTerms = act(async function publishTerms(input: unknown): Promise<Result<number>> {
  const me = await admin();
  const p = parse(S.Terms, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { customerId, body } = p.data;
  if (customerId && !(await customerOf(customerId))) return { ok: false, error: "Customer not found." };
  const [last] = customerId
    ? await db().select({ v: termsVersion.version }).from(termsVersion)
      .where(eq(termsVersion.customerId, customerId)).orderBy(desc(termsVersion.version)).limit(1)
    : await db().select({ v: companyTerms.version }).from(companyTerms).orderBy(desc(companyTerms.version)).limit(1);
  const version = (last?.v ?? 0) + 1;
  try {
    if (customerId) await db().insert(termsVersion).values({ customerId, version, body, publishedBy: me.id });
    else await db().insert(companyTerms).values({ version, body, publishedBy: me.id });
  } catch {
    return { ok: false, error: "Someone published terms at the same moment. Please try again." };
  }
  await logAdmin(me.id, "terms", `${customerId ?? "company"}:${version}`, "Published", { customerId, version });
  ringAllStaff(); // Admin's order form shows the terms: every staff account saves again (rare, after the response).
  refresh();
  return { ok: true, data: version };
});
