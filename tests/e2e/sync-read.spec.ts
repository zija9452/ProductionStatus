import { expect, test } from "@playwright/test";
import { eq } from "drizzle-orm";
import * as schema from "../../src/lib/db/schema/index.ts";
import { fromWire } from "../../src/lib/offline/wire.ts";
import {
  cleanup, createApprovedMockup, createCustomerAccount, createOrder, createStaff, customerLogin, db, PREFIX, staffLogin,
} from "./fixtures/users";

/**
 * Spec 019 R8d: `GET /api/sync/read`, what background offline saving reads (owner 2026-12-03). Same permission checks
 * as the screens; read only. Runs on the dev server; SYNC_BASE_URL points it at another (e.g. 3100).
 */
test.afterAll(cleanup);
if (process.env.SYNC_BASE_URL) test.use({ baseURL: process.env.SYNC_BASE_URL });

const stamp = () => Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
async function order(at: "cutting" | "admin") {
  const email = `${PREFIX}-read-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Read FC`);
  return { email, code: await createOrder(email, await createApprovedMockup(email, `${PREFIX} read kit`), "new", at) };
}

test("refuses signed-out users, customers and bad queries", async ({ page, request }) => {
  expect((await request.get("/api/sync/read?what=list&page=queue")).status()).toBe(401);
  const { email } = await order("cutting");
  await customerLogin(page, email);
  expect((await page.request.get("/api/sync/read?what=list&page=queue")).status()).toBe(403);
  await page.context().clearCookies();
  const name = `${PREFIX}-readcut-${stamp()}`;
  await createStaff(name, ["cutting"]);
  await staffLogin(page, name);
  for (const q of ["what=nope", "what=detail", "what=detail&code=<script>", "what=list&page=../x", "what=cf-detail&id=1"]) {
    expect((await page.request.get(`/api/sync/read?${q}`)).status(), q).toBe(400);
  }
});

test("a stage user reads their queue and its orders, never another order", async ({ page }) => {
  const mine = await order("cutting");
  const other = await order("admin");
  const name = `${PREFIX}-readcut-${stamp()}`;
  const id = await createStaff(name, ["cutting"]);
  await staffLogin(page, name);

  const list = await page.request.get("/api/sync/read?what=list&page=queue");
  expect(list.status()).toBe(200);
  expect(list.headers()["cache-control"]).toContain("no-store");
  const body = await list.json();
  expect(body.user).toBe(id);
  expect(body.data.rows.map((r: { code: string }) => r.code)).toContain(mine.code);

  const detail = await page.request.get(`/api/sync/read?what=detail&code=${mine.code}&page=queue`);
  expect(detail.status()).toBe(200);
  expect((await detail.json()).data.r.code).toBe(mine.code);
  // Not this user's (still with Admin) and not there at all: 404, so the device drops any old copy.
  expect((await page.request.get(`/api/sync/read?what=detail&code=${other.code}`)).status()).toBe(404);
  expect((await page.request.get("/api/sync/read?what=detail&code=OR-99999999")).status()).toBe(404);
  // Read only: nothing about the order changed.
  const [r] = await db.select({ at: schema.request.at }).from(schema.request).where(eq(schema.request.code, mine.code));
  expect(r.at).toBe("cutting");
});

test("Incharge + Designer: design pages are read as Designer while an Incharge page is open", async ({ page }) => {
  const name = `${PREFIX}-readinch-${stamp()}`;
  await createStaff(name, ["incharge", "designer"], "filing");
  await staffLogin(page, name);
  await page.goto("/app/queue"); // Incharge's Inbox: the active role is Incharge
  for (const p of ["tasks", "to-check", "submitted", "queue", "designers"]) {
    const res = await page.request.get(`/api/sync/read?what=list&page=${p}`);
    expect(res.status(), p).toBe(200);
    expect((await res.json()).data, p).not.toBeNull();
  }
  // A role the user does not hold is never used.
  expect((await (await page.request.get("/api/sync/read?what=list&page=production")).json()).data).toBeNull();
});

test("packets and lists in one call; dates survive; the change count moves on a change", async ({ page }) => {
  const a = await order("cutting");
  const b = await order("cutting");
  const hidden = await order("admin");
  const name = `${PREFIX}-readcut-${stamp()}`;
  await createStaff(name, ["cutting"]);
  await staffLogin(page, name);
  const get = async (q: string) => fromWire<{ user: string; data: any }>(await (await page.request.get(`/api/sync/read?${q}`)).text()); // eslint-disable-line @typescript-eslint/no-explicit-any

  // Every list's first page in one call; pages this user does not have are left out.
  const lists = (await get("what=lists&pages=queue,completed,inbox")).data;
  expect(Object.keys(lists).sort()).toEqual(["completed", "queue"]);
  expect(lists.queue.rows.map((r: { code: string }) => r.code)).toEqual(expect.arrayContaining([a.code, b.code]));
  expect((await get("what=sf-lists&pages=shortfalls,shortfalls-done,shortfall-fixes,orders")).data).not.toHaveProperty("orders");

  // Up to 50 copies in one call: one not this user's comes back null (the device drops its copy); dates are dates.
  const many = (await get(`what=details&kind=detail&page=queue&codes=${a.code},${b.code},${hidden.code}`)).data;
  expect(many[a.code].r.code).toBe(a.code);
  expect(many[b.code].r.code).toBe(b.code);
  expect(many[hidden.code]).toBeNull();
  expect(many[a.code].r.submittedAt).toBeInstanceOf(Date);
  const tooMany = Array.from({ length: 51 }, (_, i) => `OR-${i}`).join(",");
  expect((await page.request.get(`/api/sync/read?what=details&kind=detail&codes=${tooMany}`)).status()).toBe(400);

  // "Has anything changed?": a number that moves when an order changes.
  const before = (await get("what=changed")).data as string;
  expect(before).toMatch(/^\d+$/);
  await db.update(schema.request).set({ title: `${PREFIX} read kit changed` }).where(eq(schema.request.code, a.code));
  await expect.poll(async () => (await get("what=changed")).data, { timeout: 90_000, intervals: [2000] }).not.toBe(before);
});
