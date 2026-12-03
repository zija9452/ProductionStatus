import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import * as schema from "../../src/lib/db/schema/index.ts";
import {
  cleanup, createApprovedMockup, createCustomerAccount, createOrder, createStaff, customerLogin, db, PREFIX, staffLogin,
} from "./fixtures/users";

/** Spec 019 `/api/sync` (contract: specs/019-offline-sync/contracts/sync.openapi.yaml). Runs on the dev server. */
test.afterAll(cleanup);
// Runs on the dev server by default; SYNC_BASE_URL points it at another (e.g. a production build on 3100).
if (process.env.SYNC_BASE_URL) test.use({ baseURL: process.env.SYNC_BASE_URL });

const stamp = () => Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
const item = (userId: string, p: { kind?: string; code: string; expectAt: string; group?: string; seq?: number; input?: unknown; id?: string }) => ({
  id: p.id ?? randomUUID(), group: p.group ?? `${p.code}#1`, seq: p.seq ?? 1, userId, kind: p.kind ?? "complete_stage",
  code: p.code, expectAt: p.expectAt, doneAt: new Date(Date.now() - 60_000).toISOString(), input: p.input ?? { note: "" },
});
const sync = (page: Page, items: unknown[]) => page.request.post("/api/sync", { data: { v: 1, items } });
const orderAt = async (code: string) => (await db.select({ at: schema.request.at }).from(schema.request).where(eq(schema.request.code, code)))[0]?.at;
const historyOf = async (code: string) => {
  const [r] = await db.select({ id: schema.request.id }).from(schema.request).where(eq(schema.request.code, code));
  return db.select({ action: schema.requestHistory.action, kind: schema.requestHistory.kind, note: schema.requestHistory.note })
    .from(schema.requestHistory).where(eq(schema.requestHistory.requestId, r.id));
};
async function order(at: "cutting" | "packing" | "admin" | "printing") {
  const email = `${PREFIX}-sync-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Sync FC`);
  return { email, code: await createOrder(email, await createApprovedMockup(email, `${PREFIX} sync kit`), "new", at) };
}
async function staff(role: "cutting" | "packing" | "printing") {
  const name = `${PREFIX}-sync${role.slice(0, 3)}-${stamp()}`;
  return { name, id: await createStaff(name, [role]) };
}

test("refuses signed-out, customers, another user's items and too many items", async ({ page, request }) => {
  expect((await request.post("/api/sync", { data: { v: 1, items: [] } })).status()).toBe(401);
  const { email } = await order("cutting");
  await customerLogin(page, email);
  expect((await sync(page, [item("x", { code: "OR-1", expectAt: "cutting" })])).status()).toBe(403);
  await page.context().clearCookies();
  const cut = await staff("cutting");
  await staffLogin(page, cut.name);
  expect((await sync(page, [item("someone-else", { code: "OR-1", expectAt: "cutting" })])).status()).toBe(409);
  const many = Array.from({ length: 51 }, (_, i) => item(cut.id, { code: "OR-1", expectAt: "cutting", seq: i }));
  expect((await sync(page, many)).status()).toBe(413);
  expect((await page.request.post("/api/sync", { data: { v: 1 } })).status()).toBe(400);
});

test("an offline Complete is applied once, even when sent again", async ({ page }) => {
  const { code } = await order("cutting");
  const cut = await staff("cutting");
  await staffLogin(page, cut.name);
  const it = item(cut.id, { code, expectAt: "cutting", input: { note: "bag 3" } });
  const first = await (await sync(page, [it])).json();
  expect(first.results).toEqual([{ id: it.id, ok: true, outcome: "applied" }]);
  expect(await orderAt(code)).toBe("received");
  // The answer was lost and the device sends the same action again: the stored result, no second move.
  const again = await (await sync(page, [it])).json();
  expect(again.results[0]).toMatchObject({ id: it.id, ok: true, outcome: "applied" });
  expect(await orderAt(code)).toBe("received");
  const done = (await historyOf(code)).filter((h) => h.action === "Cutting completed");
  expect(done).toHaveLength(1);
  expect(done[0].note).toMatch(/bag 3\nDone offline at .+ · synced .+/);
});

test("a colleague already completed it: counts as done, with their name, no second move", async ({ page }) => {
  const { code } = await order("cutting");
  const [a, b] = [await staff("cutting"), await staff("cutting")];
  await staffLogin(page, b.name);
  expect((await (await sync(page, [item(b.id, { code, expectAt: "cutting" })])).json()).results[0].outcome).toBe("applied");
  await page.context().clearCookies();
  await staffLogin(page, a.name);
  const res = (await (await sync(page, [item(a.id, { code, expectAt: "cutting" })])).json()).results[0];
  expect(res).toMatchObject({ ok: true, outcome: "already_done", message: `Already completed by ${b.name}` });
  expect(await orderAt(code)).toBe("received");
  expect((await historyOf(code)).some((h) => h.kind === "offline_already_done")).toBe(true);
});

test("Packing with a shortfall Admin added meanwhile: not applied, calm words", async ({ page }) => {
  const { code } = await order("packing");
  const [r] = await db.select().from(schema.request).where(eq(schema.request.code, code));
  await db.insert(schema.shortfall).values({
    code: `${code}-S9`, requestId: r.id, article: "Jersey", size: "M", part: "Front", qty: 1, foundAt: "packing", at: "printing",
    mistakeDept: "printing", reason: `${PREFIX} test`,
  });
  const pack = await staff("packing");
  await staffLogin(page, pack.name);
  const res = (await (await sync(page, [item(pack.id, { code, expectAt: "packing" })])).json()).results[0];
  expect(res).toMatchObject({ ok: false, outcome: "refused", reason: "shortfall_open", message: "Admin added a shortfall · wait for the missing pieces" });
  expect(await orderAt(code)).toBe("packing");
  expect((await historyOf(code)).some((h) => h.kind === "offline_not_applied")).toBe(true);
});

test("one order's actions are all or nothing: a refused shortfall stops its Complete", async ({ page }) => {
  const { code } = await order("cutting");
  const cut = await staff("cutting");
  await staffLogin(page, cut.name);
  const g = `${code}#1`;
  const bad = item(cut.id, { kind: "report_shortfall", code, expectAt: "cutting", group: g, seq: 1, input: { nonsense: true } });
  const complete = item(cut.id, { code, expectAt: "cutting", group: g, seq: 2 });
  const { results } = await (await sync(page, [bad, complete])).json();
  expect(results.map((x: { outcome: string }) => x.outcome)).toEqual(["refused", "refused"]);
  expect(results[1].message).toMatch(/^Not sent · Shortfall: /);
  expect(await orderAt(code)).toBe("cutting");
  expect((await historyOf(code)).some((h) => h.action === "Cutting completed")).toBe(false);
  // Another order's group in the same send still goes through.
  const other = await order("cutting");
  const ok = await (await sync(page, [item(cut.id, { code: other.code, expectAt: "cutting" })])).json();
  expect(ok.results[0].outcome).toBe("applied");
});

test("a test print Admin took back: not applied ('both kept'), the work is in the history", async ({ page }) => {
  const { code } = await order("admin");
  const [r] = await db.select().from(schema.request).where(eq(schema.request.code, code));
  await db.insert(schema.requestHistory).values({
    requestId: r.id, fromLabel: "Admin", toLabel: "Customer", kind: "tp_change_accepted", action: "Change accepted · test print", note: "", rev: 0, data: {},
  });
  const pr = await staff("printing");
  await staffLogin(page, pr.name);
  const res = (await (await sync(page, [item(pr.id, { code, expectAt: "printing" })])).json()).results[0];
  expect(res).toMatchObject({ ok: false, reason: "taken_back", message: "Taken back by Admin" });
  expect(await orderAt(code)).toBe("admin");
  const note = (await historyOf(code)).find((h) => h.kind === "offline_not_applied")?.note ?? "";
  expect(note).toMatch(/Complete pressed offline at .+ · not applied: Taken back by Admin/);
  // Admin's bell lists it (rows addressed to Admin).
  const toAdmin = await db.select({ to: schema.requestHistory.toLabel }).from(schema.requestHistory)
    .where(eq(schema.requestHistory.kind, "offline_not_applied"));
  expect(toAdmin.some((h) => h.to === "Admin")).toBe(true);
});

test("a workflow move pressed offline (Admin forward): applied once; a stale one is refused calmly", async ({ page }) => {
  const { code } = await order("admin");
  const name = `${PREFIX}-syncadm-${stamp()}`;
  const adminId = await createStaff(name, ["admin"]);
  await staffLogin(page, name);
  const move = (id = randomUUID()) => ({ ...item(adminId, { kind: "staff_action", code, expectAt: "admin", id, input: { action: "forward", note: "", testPrint: false, deadline: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10) } }), expectRev: 0, role: "admin" });
  const first = move();
  const res = (await (await sync(page, [first])).json()).results[0];
  expect(res).toMatchObject({ ok: true, outcome: "applied" });
  expect(await orderAt(code)).toBe("incharge");
  // The same press sent again: the first answer, no second move.
  expect((await (await sync(page, [first])).json()).results[0]).toMatchObject({ ok: true, outcome: "applied" });
  expect((await historyOf(code)).filter((h) => h.action === "Forwarded")).toHaveLength(1);
  // Another device pressed Forward on the same old view: already moved on.
  const stale = (await (await sync(page, [move()])).json()).results[0];
  expect(stale).toMatchObject({ ok: false, reason: "moved", message: "Already moved on by someone else (now with the Filing Incharge)" });
});
