import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
import type { Page } from "@playwright/test";
import { hashPassword } from "better-auth/crypto";
import { eq, inArray, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../../../src/lib/db/schema/index.ts";
import { cloudinaryProvider } from "../../../src/lib/storage/cloudinary";
import { encryptSecret } from "../../../src/lib/crypto/secret-box";
import { staffEmail } from "../../../src/lib/domain/auth-rules.ts";
import type { Department, Role } from "../../../src/lib/domain/roles.ts";
import { withKinds } from "../../../src/lib/domain/history-kind.ts";

export const PASSWORD = "e2e-pass-1234";
export const db = drizzle(neon(process.env.DATABASE_URL!), { schema });

/** Every e2e account starts with this prefix so cleanup can remove them. */
export const PREFIX = "e2e";

export async function createStaff(username: string, roles: Role[], department: Department | null = null) {
  const id = randomUUID();
  await db.insert(schema.user).values({
    id, name: username, email: staffEmail(username), emailVerified: true, username, displayUsername: username,
    kind: "staff", roles, department, passwordEnc: encryptSecret(PASSWORD, process.env.STAFF_PASSWORD_KEY!),
  });
  await db.insert(schema.account).values({
    id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(PASSWORD),
  });
  return id;
}

export const setStatus = (id: string, status: "active" | "disabled") =>
  db.update(schema.user).set({ status }).where(eq(schema.user.id, id));

export const setRoles = (id: string, roles: Role[], department: Department | null) =>
  db.update(schema.user).set({ roles, department }).where(eq(schema.user.id, id));

/** Verified email/password customer with a completed profile. */
export async function createCustomerAccount(email: string, clubName: string) {
  const id = randomUUID();
  await db.insert(schema.user).values({ id, name: clubName, email, emailVerified: true });
  await db.insert(schema.account).values({
    id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: await hashPassword(PASSWORD),
  });
  await db.insert(schema.customer).values({ userId: id, clubName, phone: "+923001234567", folderSlug: `${PREFIX}-${id.slice(0, 8)}` });
  return id;
}

const cloudFor = () => process.env.CLOUDINARY_CLOUD_NAME
  ? cloudinaryProvider({ cloud: process.env.CLOUDINARY_CLOUD_NAME, apiKey: process.env.CLOUDINARY_API_KEY!, apiSecret: process.env.CLOUDINARY_API_SECRET! })
  : null;

/** Removes everything the e2e tests created (rows named/emailed with the e2e prefix). */
export async function cleanup() {
  // Requests of e2e customers, with their uploaded files.
  const e2eCustomers = db.select({ id: schema.customer.id }).from(schema.customer)
    .innerJoin(schema.user, eq(schema.user.id, schema.customer.userId)).where(like(schema.user.email, `${PREFIX}%`));
  const e2eRequests = await db.select({ id: schema.request.id }).from(schema.request).where(inArray(schema.request.customerId, e2eCustomers));
  if (e2eRequests.length) {
    const ids = e2eRequests.map((r) => r.id);
    const files = await db.select().from(schema.requestFile).where(inArray(schema.requestFile.requestId, ids));
    const cloud = cloudFor();
    for (const f of files) if (f.provider === "cloudinary" && cloud) await cloud.delete(f.key).catch(() => {});
    await db.delete(schema.request).where(inArray(schema.request.id, ids));
  }
  const e2eUsers = db.select({ id: schema.user.id }).from(schema.user)
    .where(or(like(schema.user.name, `${PREFIX}%`), like(schema.user.email, `${PREFIX}%`)));
  await db.delete(schema.adminLog).where(or(inArray(schema.adminLog.actorId, e2eUsers), inArray(schema.adminLog.entityId, e2eUsers)));

  const e2eCats = db.select({ id: schema.category.id }).from(schema.category).where(like(schema.category.name, `${PREFIX}%`));
  await db.delete(schema.priceRow).where(or(inArray(schema.priceRow.product1Id, e2eCats), inArray(schema.priceRow.product2Id, e2eCats),
    like(schema.priceRow.fabric1, `${PREFIX}%`), like(schema.priceRow.fabric2, `${PREFIX}%`)));
  await db.delete(schema.category).where(like(schema.category.name, `${PREFIX}%`));
  await db.delete(schema.fabric).where(like(schema.fabric.name, `${PREFIX}%`));
  const charts = await db.select().from(schema.customerDoc).where(like(schema.customerDoc.name, `${PREFIX}%`));
  const cloud = cloudFor();
  for (const c of charts) if (c.provider === "cloudinary" && c.fileKey && cloud) await cloud.delete(c.fileKey).catch(() => {});
  await db.delete(schema.customerDoc).where(like(schema.customerDoc.name, `${PREFIX}%`));
  await db.delete(schema.user).where(or(like(schema.user.name, `${PREFIX}%`), like(schema.user.email, `${PREFIX}%`)));
  await db.delete(schema.rateLimit);
}

export async function customerLogin(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login?mode=login");
  await page.getByLabel("Email").fill(email);
  // exact: the eye button beside it is labelled "Show password".
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await settle(page, "/login");
}

export async function staffLogin(page: Page, username: string, password = PASSWORD) {
  await page.goto("/staff/login");
  await page.getByLabel("Username").fill(username);
  // exact: the eye button beside it is labelled "Show password".
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await settle(page, "/staff/login");
}

/** Waits until the login form has answered: either we left the page or an error is shown. */
async function settle(page: Page, path: string) {
  await Promise.race([
    page.waitForURL((u) => !u.pathname.startsWith(path), { timeout: 20_000 }),
    page.getByRole("alert").filter({ hasText: /\S/ }).first().waitFor({ timeout: 20_000 }),
  ]).catch(() => {});
}

/** Last email sent to `to`, read from the test outbox file. */
export async function lastEmail(to: string): Promise<{ subject: string; url: string }> {
  const lines = (await readFile("test-results/email-outbox.jsonl", "utf8")).trim().split("\n").map((l) => JSON.parse(l));
  const mail = lines.reverse().find((m) => m.to === to);
  if (!mail) throw new Error(`No email for ${to}`);
  return mail;
}

/**
 * The test's own product (owner 2026-11-17, best practice: tests don't depend on the dev catalog): "e2e Jersey" etc.,
 * made once and removed by `cleanup` with the other e2e rows. Requests keep the plain name ("Jersey") as their text.
 */
export async function e2eProduct(name: string): Promise<string> {
  const full = `${PREFIX} ${name}`;
  const [have] = await db.select({ id: schema.category.id }).from(schema.category).where(eq(schema.category.name, full));
  if (have) return have.id;
  const [made] = await db.insert(schema.category).values({ name: full, active: true }).onConflictDoNothing().returning({ id: schema.category.id });
  if (made) return made.id;
  const [again] = await db.select({ id: schema.category.id }).from(schema.category).where(eq(schema.category.name, full));
  return again.id;
}

/** A submitted mockup request (with Admin) for an e2e customer; returns its code. */
export async function createMockupRequest(customerEmail: string, title: string) {
  const [c] = await db.select({ id: schema.customer.id }).from(schema.customer)
    .innerJoin(schema.user, eq(schema.user.id, schema.customer.userId)).where(eq(schema.user.email, customerEmail));
  const cat = { id: await e2eProduct("Jersey") };
  const [{ n }] = (await db.execute<{ n: string }>(sql`select nextval('mockup_code_seq') as n`)).rows;
  const id = randomUUID();
  const code = `MR-${n}`;
  await db.insert(schema.request).values({ id, code, type: "mockup", customerId: c.id, title, notes: "Navy and gold", at: "admin" });
  await db.insert(schema.requestDesign).values({ requestId: id, key: 1, label: "" });
  await db.insert(schema.requestItem).values({ id: randomUUID(), requestId: id, position: 0, categoryId: cat.id, categoryName: "Jersey", designKey: 1 });
  await db.insert(schema.requestHistory).values(withKinds({ requestId: id, fromLabel: "Customer", toLabel: "Admin", kind: "submitted", action: "Submitted" }));
  return code;
}

/** An approved (done) mockup with Jersey + Shorts for an e2e customer; returns its code. */
export async function createApprovedMockup(customerEmail: string, title: string) {
  const code = await createMockupRequest(customerEmail, title);
  const [r] = await db.select().from(schema.request).where(eq(schema.request.code, code));
  const shorts = { id: await e2eProduct("Shorts") };
  await db.insert(schema.requestItem).values({ id: randomUUID(), requestId: r.id, position: 1, categoryId: shorts.id, categoryName: "Shorts", designKey: 1 });
  await db.update(schema.request).set({ at: "done", started: true, rev: 1, sentRev: 1 }).where(eq(schema.request.id, r.id));
  return code;
}

/** A submitted order from an approved mockup: Jersey + Shorts on one uploaded sheet. `done` adds a production print file. */
export async function createOrder(customerEmail: string, mockupCode: string, kind: "new" | "addon", at: "admin" | "incharge" | "done" | "printing" | "transfer" | "cutting" | "packing" = "admin", shortsRoute?: "printing" | "cutting") {
  const [c] = await db.select({ id: schema.customer.id }).from(schema.customer)
    .innerJoin(schema.user, eq(schema.user.id, schema.customer.userId)).where(eq(schema.user.email, customerEmail));
  const ids = { Jersey: await e2eProduct("Jersey"), Shorts: await e2eProduct("Shorts") };
  const cat = (n: "Jersey" | "Shorts") => ids[n];
  const [{ n }] = (await db.execute<{ n: string }>(sql`select nextval('order_code_seq') as n`)).rows;
  const id = randomUUID();
  const code = `OR-${n}`;
  await db.insert(schema.request).values({
    id, code, type: "order", kind, customerId: c.id, title: `${PREFIX} order ${code}`, at, parentCodes: [mockupCode],
    started: at !== "admin", rev: at === "done" ? 1 : 0, sentRev: at === "done" ? 1 : null,
  });
  await db.insert(schema.requestDesign).values({ requestId: id, key: 1, label: mockupCode });
  const sizes = { M: 2, L: 1 };
  await db.insert(schema.requestItem).values([
    { id: randomUUID(), requestId: id, position: 0, categoryId: cat("Jersey"), categoryName: "Jersey", designKey: 1, fabric: "Dri-fit 140gsm", mockupCode, sheetNo: 1, sizes },
    { id: randomUUID(), requestId: id, position: 1, categoryId: cat("Shorts"), categoryName: "Shorts", designKey: 1, fabric: "Micro mesh", mockupCode, sheetNo: 1, sizes, route: shortsRoute ?? null },
  ]);
  const [sh] = await db.insert(schema.orderSheet).values({ requestId: id, mockupCode, sheetNo: 1, mode: "sheet", fileName: "team.xlsx", headers: ["Size", "Front Name", "Back Number"], sizes }).returning();
  await db.insert(schema.orderSheetRow).values([
    { sheetId: sh.id, rowNo: 1, data: { Size: "M", "Front Name": "ALI", "Back Number": "07" } },
    { sheetId: sh.id, rowNo: 2, data: { Size: "M", "Front Name": "RAZA", "Back Number": "23" } },
    { sheetId: sh.id, rowNo: 3, data: { Size: "L", "Front Name": "USMAN", "Back Number": "05" } },
  ]);
  await db.insert(schema.requestHistory).values(withKinds({ requestId: id, fromLabel: "Customer", toLabel: "Admin", kind: "submitted", action: "Submitted" }));
  if (at === "done") {
    await db.insert(schema.requestFile).values({ requestId: id, scope: "print_rev", rev: 1, provider: "dev-local", key: `e2e/${id}/print.png`, name: "jersey-print.png", mime: "image/png", size: 10 });
  }
  return code;
}
