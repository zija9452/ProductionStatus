"use server";

import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { and, desc, eq, inArray, isNotNull, ne, or, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import * as S from "@/lib/admin/schemas";
import { logAdmin } from "@/lib/admin/log";
import { requireAdmin } from "@/lib/auth/guards";
import { db, schema, withTx } from "@/lib/db/client";
import { isMainAdmin, LAST_ADMIN_MSG, MAIN_ADMIN_MSG, ROLE_OPTIONS, wouldRemoveAdmin } from "@/lib/domain/admin-rules";
import { staffEmail } from "@/lib/domain/auth-rules";
import { decryptSecret, encryptSecret } from "@/lib/crypto/secret-box";
import { env } from "@/lib/env";
import { cloudStorage, storageFor } from "@/lib/storage";
import { companyDocKey, customerDocKey, employeeFileKey } from "@/lib/storage/keys";
import { stylesByProduct } from "@/lib/admin/queries";
import type { ProviderName, UploadTarget } from "@/lib/storage/provider";

export type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

const { user, account, session, customer, category, articleGroup, part, style, fabric, machine, courier, employee, department, printOption, paperSize, paperGsm, customerDoc, priceRow, termsVersion, companyTerms } = schema;

async function admin() {
  return (await requireAdmin()).user;
}

function parse<T extends z.ZodType>(schemaDef: T, input: unknown): { data: z.infer<T> } | { error: string } {
  const r = schemaDef.safeParse(input);
  return r.success ? { data: r.data } : { error: S.firstError(r.error) };
}

/** Data changed: refresh the open page so lists and panels show it (Next 16 `refresh`). */
const done = <T = undefined>(data?: T): Result<T> => {
  refresh();
  return { ok: true, data };
};

/** "Another active admin exists" check inside the UPDATE itself, so two admins cannot race to zero. */
const otherActiveAdmin = (id: string) =>
  sql`(select count(*) from "user" as u2 where 'admin'::role = any(u2.roles) and u2.status = 'active' and u2.id <> ${id}) >= 1`;

// ---------- Staff ----------

export async function createStaff(input: unknown): Promise<Result> {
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
    kind: "staff", roles: opt.roles, department: opt.department, contactEmail: email,
    passwordEnc: encryptSecret(password, env().STAFF_PASSWORD_KEY),
  });
  await db().insert(account).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(password) });
  await logAdmin(me.id, "user", id, "Created", { username, role });
  return done();
}

export async function updateStaff(input: unknown): Promise<Result> {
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
  const guard = wouldRemoveAdmin(before, { roles: opt.roles, status: before.status });
  if (isMainAdmin(before.username, env().SUPER_ADMIN_USERNAME) && (guard || username !== before.username)) {
    return { ok: false, error: MAIN_ADMIN_MSG };
  }
  const rows = await db().update(user)
    .set({
      name: p.data.name, username, displayUsername: username, email: staffEmail(username),
      contactEmail: p.data.email, roles: opt.roles, department: opt.department,
    })
    .where(guard ? and(eq(user.id, before.id), otherActiveAdmin(before.id)) : eq(user.id, before.id))
    .returning({ id: user.id });
  if (rows.length === 0) return { ok: false, error: LAST_ADMIN_MSG };
  await logAdmin(me.id, "user", before.id, username !== before.username ? `Updated · username ${before.username} → ${username}` : "Updated", { role: p.data.role });
  return done();
}

/** Disable or enable a staff member or a customer. Disabling ends their sessions. */
export async function setUserStatus(id: string, status: "active" | "disabled"): Promise<Result> {
  const me = await admin();
  const before = await db().query.user.findFirst({ where: eq(user.id, id) });
  if (!before) return { ok: false, error: "User not found." };
  const guard = wouldRemoveAdmin(before, { roles: before.roles, status });
  if (guard && isMainAdmin(before.username, env().SUPER_ADMIN_USERNAME)) return { ok: false, error: MAIN_ADMIN_MSG };
  const rows = await db().update(user).set({ status })
    .where(guard ? and(eq(user.id, id), otherActiveAdmin(id)) : eq(user.id, id))
    .returning({ id: user.id });
  if (rows.length === 0) return { ok: false, error: LAST_ADMIN_MSG };
  if (status === "disabled") await db().delete(session).where(eq(session.userId, id));
  await logAdmin(me.id, "user", id, status === "disabled" ? "Disabled" : "Enabled");
  return done();
}

export async function resetStaffPassword(input: unknown): Promise<Result> {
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
}

/** Admin views a staff password (decrypted on request, every view is logged). */
export async function revealStaffPassword(id: string): Promise<Result<string | null>> {
  const me = await admin();
  const target = await db().query.user.findFirst({ where: and(eq(user.id, id), eq(user.kind, "staff")) });
  if (!target) return { ok: false, error: "User not found." };
  const plain = decryptSecret(target.passwordEnc, env().STAFF_PASSWORD_KEY);
  await logAdmin(me.id, "user", target.id, "Password viewed");
  return { ok: true, data: plain };
}

// ---------- Products (categories) & fabrics ----------

async function nameTaken(table: typeof category | typeof fabric | typeof machine | typeof courier | typeof articleGroup | typeof part, name: string, id?: string) {
  const same = sql`lower(${table.name}) = lower(${name})`;
  const row = await db().select({ id: table.id }).from(table).where(id ? and(same, ne(table.id, id)) : same).limit(1);
  return row.length > 0;
}

/** Saves a product (named "Product" in Admin since 2026-10-29); returns its id (for "+ Create product" in a dropdown). */
export async function saveCategory(input: unknown): Promise<Result<string>> {
  const me = await admin();
  const p = parse(S.Category, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, cover, ...data } = p.data;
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
}

/** Saves a Category (above articles) or a Part (of articles); names are unique (owner 2026-10-29). */
export async function saveNamed(kind: "group" | "part", input: unknown): Promise<Result<string>> {
  const me = await admin();
  const p = parse(S.Named, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, ...data } = p.data;
  const table = kind === "group" ? articleGroup : part;
  if (await nameTaken(table, data.name, id)) return { ok: false, error: `A ${kind === "group" ? "category" : "part"} with this name already exists.` };
  const [row] = id
    ? await db().update(table).set(data).where(eq(table.id, id)).returning({ id: table.id })
    : await db().insert(table).values(data).returning({ id: table.id });
  await logAdmin(me.id, kind, row.id, id ? "Updated" : "Created", data);
  return done(row.id);
}

/**
 * Deletes a Category (not while it has articles: delete or move them first) or a Part (articles that had it lose it;
 * old requests keep part names as text).
 */
export async function deleteNamed(kind: "group" | "part", id: string): Promise<Result> {
  const me = await admin();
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
}

/**
 * Deletes an article. Not while it has styles (delete them first, so no pictures are left behind) or is in a
 * customer's price list. Old requests keep the article name.
 */
export async function deleteCategory(id: string): Promise<Result> {
  const me = await admin();
  const row = await db().query.category.findFirst({ where: eq(category.id, id) });
  if (!row) return { ok: false, error: "Not found." };
  if (await db().query.style.findFirst({ where: eq(style.articleId, id) })) {
    return { ok: false, error: `${row.name} has styles. Delete its styles first (Administration → Styles).` };
  }
  if (await db().query.priceRow.findFirst({ where: eq(priceRow.categoryId, id) })) {
    return { ok: false, error: `${row.name} is in a customer's price list. Remove it there first.` };
  }
  const docs = await db().select().from(customerDoc).where(eq(customerDoc.categoryId, id));
  await db().delete(customerDoc).where(eq(customerDoc.categoryId, id));
  await db().delete(category).where(eq(category.id, id));
  for (const d of docs) if (d.provider && d.fileKey && d.customerId === null) await storageFor(d.provider as ProviderName).delete(d.fileKey).catch(() => {});
  await logAdmin(me.id, "category", id, "Deleted", { name: row.name });
  return done();
}

export async function saveFabric(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.Fabric, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, ...data } = p.data;
  if (await nameTaken(fabric, data.name, id)) return { ok: false, error: "A fabric with this name already exists." };
  const [row] = id
    ? await db().update(fabric).set(data).where(eq(fabric.id, id)).returning({ id: fabric.id })
    : await db().insert(fabric).values(data).returning({ id: fabric.id });
  await logAdmin(me.id, "fabric", row.id, id ? "Updated" : "Created", data);
  return done();
}

/** Print machines (owner 2026-11-12): Admin adds, renames, hides; the designer picks from the active ones. */
export async function saveMachine(input: unknown): Promise<Result> {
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
}

/** Courier companies (owner 2026-11-17): Admin adds, renames, hides; Shipment picks from the active ones. */
export async function saveCourier(input: unknown): Promise<Result> {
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
}

/**
 * A department for Employees (owner 2026-11-14). A new one gets a key from its name ("Quality Check" → quality-check).
 * Any name can change (owner 2026-11-14); it is only the department's name here, the production flow uses the key.
 */
export async function saveDepartment(input: unknown): Promise<Result> {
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
}

/** Deletes a department Admin added (owner 2026-11-14), only while it has no employees; the built-in ones stay. */
export async function deleteDepartment(key: string): Promise<Result> {
  const me = await admin();
  const [d] = await db().select().from(department).where(eq(department.key, String(key)));
  if (!d) return { ok: false, error: "Department not found." };
  if (d.builtIn) return { ok: false, error: `${d.name} is part of the production flow; hide it instead.` };
  const [{ n }] = await db().select({ n: sql<number>`count(*)::int` }).from(employee).where(eq(employee.stage, d.key));
  if (n > 0) return { ok: false, error: `${d.name} has ${n} employee${n === 1 ? "" : "s"}. Delete ${n === 1 ? "that employee" : "them"} first, then the department.` };
  await db().delete(department).where(eq(department.key, d.key));
  await logAdmin(me.id, "department", d.key, "Deleted", {});
  return done();
}

/** Production workers without a login (owner 2026-11-12), by department: Printing's operators and others. */
export async function saveEmployee(input: unknown): Promise<Result> {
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
}

/** Removes employee files from storage (best effort: a missing file is not an error). */
async function removeEmployeeFiles(files: ({ provider: string; key: string } | null)[]) {
  await Promise.all(files.flatMap((f) => (f ? [storageFor(f.provider as ProviderName).delete(f.key).catch(() => {})] : [])));
}

/** Signed direct-upload target for an employee's picture or file (owner 2026-11-14). */
export async function createEmployeeUpload(input: unknown): Promise<Result<UploadTarget>> {
  await admin();
  const p = parse(S.StoredFile.pick({ name: true, mime: true, size: true }), input);
  if ("error" in p) return { ok: false, error: p.error };
  return { ok: true, data: await cloudStorage().createUpload(employeeFileKey(p.data.name), p.data.mime, p.data.size) };
}

/** Deletes an employee or a Printing list entry (owner 2026-11-12: Admin adds and deletes); past print runs keep the name. */
export async function deleteProductionEntry(kind: "employee" | "print_option" | "machine" | "paper_size" | "courier", id: string): Promise<Result> {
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
}

/** Printing's lists (owner 2026-11-12): ink brands, paper brands; Transfer's lists. */
export async function savePrintOption(input: unknown): Promise<Result<string>> {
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
}

// ---------- Paper: each brand's sizes, each size's GSM (owner 2026-11-17) ----------

const PaperName = (what: string) => z.string().trim().min(1, `Write the ${what}.`).max(40, `Use 40 letters or fewer for the ${what}.`);
const PaperSizeInput = z.object({
  id: z.string().uuid().optional(),
  brandId: z.string().uuid("Choose the paper brand."),
  name: PaperName("paper size"),
  gsm: z.array(PaperName("GSM")).min(1, "Add at least one GSM.").max(30),
});

/** A paper size of a brand with the GSM it comes in, saved together (the GSM list replaces the old one). */
export async function savePaperSize(input: unknown): Promise<Result> {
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
}

// ---------- Uploads for styles, and customers' own size charts ----------


async function customerOf(id: string) {
  return db().query.customer.findFirst({ where: eq(customer.id, id) });
}

/** Signed direct-upload target for a size chart or pattern (the file never passes through this server). */
export async function createDocUpload(input: unknown): Promise<Result<UploadTarget>> {
  await admin();
  const p = parse(S.UploadRequest, input);
  if ("error" in p) return { ok: false, error: p.error };
  let key: string;
  if (p.data.customerId) {
    const c = await customerOf(p.data.customerId);
    if (!c) return { ok: false, error: "Customer not found." };
    key = customerDocKey(c.folderSlug, p.data.kind, p.data.fileName);
  } else key = companyDocKey(p.data.kind, p.data.fileName);
  return { ok: true, data: await cloudStorage().createUpload(key, p.data.mime, p.data.size) };
}

/** The customer's own size chart of one style (matched by article and style name). */
const customerChartOf = (customerId: string, categoryId: string, style: string) => db().query.customerDoc.findFirst({
  where: and(eq(customerDoc.customerId, customerId), eq(customerDoc.kind, "size_chart"), eq(customerDoc.categoryId, categoryId),
    sql`lower(${customerDoc.neckStyle}) = lower(${style})`),
});

/** Saves (or replaces) a customer's own size chart for a company style; customers see it instead of the company one. */
export async function saveCustomerChart(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.CustomerChart, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { customerId, categoryId, style, file } = p.data;
  if (!file) return { ok: false, error: "Upload the size chart." };
  const c = await customerOf(customerId);
  if (!c) return { ok: false, error: "Customer not found." };
  const product = await db().query.category.findFirst({ where: eq(category.id, categoryId) });
  if (!product || !(await stylesByProduct([categoryId])).get(categoryId)?.some((s) => s.toLowerCase() === style.toLowerCase())) {
    return { ok: false, error: "This style no longer exists." };
  }
  const fileCols = { provider: file.provider, fileKey: file.key, fileName: file.name, mime: file.mime, size: file.size };
  const before = await customerChartOf(customerId, categoryId, style);
  const [row] = before
    ? await db().update(customerDoc).set(fileCols).where(eq(customerDoc.id, before.id)).returning({ id: customerDoc.id })
    : await db().insert(customerDoc).values({
      customerId, categoryId, neckStyle: style, kind: "size_chart", name: `${style} ${product.name} size chart`.slice(0, 60), ...fileCols,
    }).returning({ id: customerDoc.id });
  if (before?.fileKey && before.provider && before.fileKey !== file.key) {
    await storageFor(before.provider as ProviderName).delete(before.fileKey).catch(() => {});
  }
  await logAdmin(me.id, "customer_doc", row.id, before ? "Updated" : "Created", { customerId, product: product.name, style, file: file.name });
  return done();
}

/** Removes a customer's own size chart of a style (and its file): the company chart is shown again. */
export async function removeCustomerChart(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.CustomerChart, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { customerId, categoryId, style } = p.data;
  const before = await customerChartOf(customerId, categoryId, style);
  if (!before) return { ok: false, error: "Not found." };
  await db().delete(customerDoc).where(eq(customerDoc.id, before.id));
  if (before.fileKey && before.provider) await storageFor(before.provider as ProviderName).delete(before.fileKey).catch(() => {});
  await logAdmin(me.id, "customer_doc", before.id, "Removed", { customerId, style, file: before.fileName });
  return done();
}

// ---------- Styles: product, name, parts, mockup patterns and size specs (owner 2026-10-29) ----------

/**
 * Saves a style with its parts and its files: mockup patterns and size specs, each list with one main (main first).
 * Files are kept, added (uploaded on Save) or removed; removed files leave the cloud too. Renaming moves customers'
 * own size charts of the style along. The product is fixed once saved.
 */
export async function saveStyle(input: unknown): Promise<Result<string>> {
  const me = await admin();
  const p = parse(S.Style, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, name, active, sortOrder, patterns, mockups, specs, photos } = p.data;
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

  const existing = await db().select().from(customerDoc).where(eq(customerDoc.styleId, row.id));
  const keep = new Set([...mockups, ...specs, ...photos].flatMap((f) => (f.id ? [f.id] : [])));
  const gone = existing.filter((d) => !keep.has(d.id));
  const lists = [["mockup_pattern", mockups, "mockup"], ["size_chart", specs, "size spec"], ["piece_photo", photos, "real piece"]] as const;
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
  if (before && before.name !== name) {
    await db().update(customerDoc).set({ neckStyle: name }).where(and(
      eq(customerDoc.categoryId, categoryId), isNotNull(customerDoc.customerId), sql`lower(${customerDoc.neckStyle}) = lower(${before.name})`,
    ));
  }
  await logAdmin(me.id, "style", row.id, before ? "Updated" : "Created", {
    product: product.name, style: name, oldName: before?.name, active, patterns, mockups: mockups.length, specs: specs.length, photos: photos.length,
  });
  return done(row.id);
}

/**
 * Deletes a style: its mockup patterns, size specs and customers' own charts of it, with their files. Not when a
 * mockup request was sent with them (it shows them); then hide it instead.
 */
export async function deleteStyle(id: string): Promise<Result> {
  const me = await admin();
  const row = await db().query.style.findFirst({ where: eq(style.id, id) });
  if (!row) return { ok: false, error: "Not found." };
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
}

// ---------- Per-customer price list ----------

export async function savePriceRow(input: unknown): Promise<Result> {
  const me = await admin();
  const p = parse(S.PriceRow, input);
  if ("error" in p) return { ok: false, error: p.error };
  const { id, ...data } = p.data;
  if (!(await customerOf(data.customerId))) return { ok: false, error: "Customer not found." };
  const mine = and(eq(priceRow.id, id ?? ""), eq(priceRow.customerId, data.customerId));
  const [row] = id
    ? await db().update(priceRow).set(data).where(mine).returning({ id: priceRow.id })
    : await db().insert(priceRow).values(data).returning({ id: priceRow.id });
  if (!row) return { ok: false, error: "Not found." };
  await logAdmin(me.id, "price_row", row.id, id ? "Updated" : "Created", data);
  return done();
}

export async function deletePriceRow(customerId: string, id: string): Promise<Result> {
  const me = await admin();
  await db().delete(priceRow).where(and(eq(priceRow.id, id), eq(priceRow.customerId, customerId)));
  await logAdmin(me.id, "price_row", id, "Deleted", { customerId });
  return done();
}

// ---------- Terms: the company's, and a customer's own ----------

/** Publishes a new version of the company's terms (customerId null) or of one customer's own terms. */
export async function publishTerms(input: unknown): Promise<Result<number>> {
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
  refresh();
  return { ok: true, data: version };
}
