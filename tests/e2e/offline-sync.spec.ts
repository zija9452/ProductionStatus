import { expect, test } from "@playwright/test";
import { eq } from "drizzle-orm";
import * as schema from "../../src/lib/db/schema/index.ts";
import { cleanup, createApprovedMockup, createCustomerAccount, createOrder, createStaff, db, PREFIX, staffLogin } from "./fixtures/users";

/**
 * Spec 019 offline sync. The service worker is off in `next dev`, so these run against a production build:
 *   npm run build && npx next start -p 3100
 *   OFFLINE_BASE_URL=http://localhost:3100 npx playwright test offline-sync
 */
const base = process.env.OFFLINE_BASE_URL;
test.skip(!base, "needs a production build (set OFFLINE_BASE_URL)");
test.use({ baseURL: base });
test.afterAll(cleanup);

const stamp = () => Date.now().toString().slice(-6);

test("T001 spike: a stage page saved once opens with no internet", async ({ page, context }) => {
  test.setTimeout(180_000);
  const email = `${PREFIX}-off-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Offline FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} offline kit`);
  const code = await createOrder(email, mockup, "new", "cutting");
  const user = `${PREFIX}-offcut-${stamp()}`;
  await createStaff(user, ["cutting"]);

  await staffLogin(page, user);
  await page.goto("/app/queue");
  await expect(page.getByText(code).first()).toBeVisible();

  // The service worker takes control, then one more visit saves the page.
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.reload();
  await expect(page.getByText(code).first()).toBeVisible();
  // Also save the Completed page through a normal menu visit.
  await page.goto("/app/completed");
  await page.goto("/app/queue");

  // Both pages are saved before the internet goes (saving finishes just after the page arrives).
  const saved = () => page.evaluate(async () => (await (await caches.open("pages")).keys()).map((r) => new URL(r.url).pathname));
  await expect.poll(saved).toEqual(expect.arrayContaining(["/app/queue", "/app/completed"]));
  await context.setOffline(true);
  const failedJs: string[] = [];
  page.on("requestfailed", (r) => { if (r.url().includes("/_next/static/")) failedJs.push(r.url()); });
  await page.reload();
  await expect(page.getByText(code).first()).toBeVisible();
  // The page is alive offline: every JS file came from the precache and React ran (the provider's effect sets
  // window.serwist only after hydration).
  await page.waitForFunction(() => "serwist" in window, null, { timeout: 15_000 });
  // Let the router finish starting up before the next page change (else the two navigations race in the test).
  await page.waitForLoadState("networkidle");
  expect(failedJs).toEqual([]);

  // Another saved page opens offline too.
  // Retried if the page that was still starting up interrupts this navigation (a test-speed race, not the app).
  await expect(async () => {
    await page.goto("/app/completed");
    await expect(page).toHaveURL(/\/app\/completed/, { timeout: 3000 });
  }).toPass({ timeout: 20_000 });
  await expect(page.locator("body")).not.toContainText("No internet connection");

  // A page never saved shows the calm fallback, not a browser error.
  await page.goto("/app/confirmations").catch(() => {});
  await expect(page.locator("body")).toContainText(/No internet connection|Cutting/);

  await context.setOffline(false);
});

/** Reads one store of the device database (spec 019 Dexie "jns-offline"). */
const deviceRows = (page: import("@playwright/test").Page, store: string) => page.evaluate((name) => new Promise<unknown[]>((ok) => {
  const open = indexedDB.open("jns-offline");
  open.onsuccess = () => {
    const tx = open.result.transaction(name, "readonly");
    const all = tx.objectStore(name).getAll();
    all.onsuccess = () => ok(all.result);
    all.onerror = () => ok([]);
  };
  open.onerror = () => ok([]);
}), store);

test("T036: a stage worker completes an order with no internet; it reaches the next stage once when online", async ({ page, context }) => {
  test.setTimeout(240_000);
  const email = `${PREFIX}-off2-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Offline2 FC`);
  const code = await createOrder(email, await createApprovedMockup(email, `${PREFIX} offline2 kit`), "new", "cutting");
  const user = `${PREFIX}-offcut2-${stamp()}`;
  await createStaff(user, ["cutting"]);
  const atNow = async () => (await db.select({ at: schema.request.at }).from(schema.request).where(eq(schema.request.code, code)))[0].at;

  await staffLogin(page, user);
  await page.goto("/app/queue");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.reload();
  await expect(page.getByRole("cell", { name: code, exact: true })).toBeVisible();
  // The work page's orders are saved on the device in the background.
  await expect.poll(async () => (await deviceRows(page, "details")).some((d) => (d as { code: string }).code === code), { timeout: 30_000 }).toBe(true);
  await page.waitForLoadState("networkidle");

  await context.setOffline(true);
  await page.reload();
  await page.getByRole("cell", { name: code, exact: true }).click();
  await page.getByRole("button", { name: /Send to Receiving/ }).click();
  await expect(page.getByText(/will send when online/)).toBeVisible();
  // Optimistic: it leaves the list at once, and the Sync button counts it.
  await expect(page.getByRole("cell", { name: code, exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Sync now, 1 waiting/ })).toBeVisible();
  expect(await atNow()).toBe("cutting");

  // The app closed and opened again with no internet: nothing lost.
  await page.reload();
  await expect(page.getByRole("button", { name: /Sync now, 1 waiting/ })).toBeVisible();
  await expect(page.getByRole("cell", { name: code, exact: true })).toHaveCount(0);

  // Internet back: sent by itself (SC-003: within 30 s), applied once.
  await context.setOffline(false);
  await expect.poll(atNow, { timeout: 30_000 }).toBe("received");
  await expect(page.getByRole("button", { name: /^Sync now$/ })).toBeVisible({ timeout: 15_000 });
  const [r] = await db.select({ id: schema.request.id }).from(schema.request).where(eq(schema.request.code, code));
  const rows = await db.select({ action: schema.requestHistory.action, note: schema.requestHistory.note }).from(schema.requestHistory).where(eq(schema.requestHistory.requestId, r.id));
  const done = rows.filter((h) => h.action === "Cutting completed");
  expect(done).toHaveLength(1);
  expect(done[0].note).toMatch(/Done offline at .+ · synced .+/);
});

const waitControlled = async (page: import("@playwright/test").Page) => {
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
};
const savedPages = (page: import("@playwright/test").Page) => page.evaluate(async () => (await (await caches.open("pages")).keys()).map((r) => new URL(r.url).pathname));

test("T040: the Sync button for staff (Last sync, Sync), never for customers", async ({ page }) => {
  test.setTimeout(180_000);
  const email = `${PREFIX}-sbc-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Sync Btn FC`);
  const user = `${PREFIX}-sbcut-${stamp()}`;
  await createStaff(user, ["cutting"]);
  await staffLogin(page, user);
  await page.goto("/app/queue");
  await page.getByRole("button", { name: "Sync details" }).click();
  await expect(page.getByRole("dialog", { name: "Sync" })).toContainText("Last sync: just now");
  await page.getByRole("dialog", { name: "Sync" }).getByRole("button", { name: "Sync" }).click();
  // A Sync tap also saves every page again, so "Syncing…" can show for a while first.
  await expect(page.getByRole("dialog", { name: "Sync" }).getByRole("status")).toHaveText("All saved", { timeout: 120_000 });
  await page.getByRole("button", { name: "Log out" }).click();
  await page.getByRole("button", { name: "Yes, log out" }).click();
  await page.waitForURL(/staff\/login/);
  const { customerLogin } = await import("./fixtures/users");
  await customerLogin(page, email);
  await page.goto("/portal/status");
  await expect(page.getByRole("button", { name: /Sync now/ })).toHaveCount(0);
});

test("T044/T049: every Admin menu page opens with no internet; Administration and Reports are never saved", async ({ page, context }) => {
  test.setTimeout(300_000);
  const user = `${PREFIX}-offadm-${stamp()}`;
  await createStaff(user, ["admin"]);
  await staffLogin(page, user);
  await page.goto("/app/inbox");
  await waitControlled(page);
  const menu = await page.locator("nav a[href^='/app/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
  const keep = menu.filter((h) => !/^\/app\/(administration|reports)/.test(h) && !h.includes("?"));
  expect(keep.length).toBeGreaterThan(5);
  // Saved in the background (5 s after start, then the Sync tap).
  await page.getByRole("button", { name: "Sync now" }).click();
  await expect.poll(async () => { const have = await savedPages(page); return keep.filter((h) => !have.includes(h)); }, { timeout: 90_000, intervals: [2000] }).toEqual([]);
  expect((await savedPages(page)).some((p) => /^\/app\/(administration|reports)/.test(p))).toBe(false);

  await context.setOffline(true);
  for (const h of keep) {
    await page.goto(h);
    await expect(page.locator("body")).not.toContainText("No internet connection", { timeout: 5000 });
    await expect(page.getByRole("button", { name: "Sync details" })).toBeVisible();
  }
  // Administration needs the internet: the calm page, never a browser error.
  await page.goto("/app/administration").catch(() => {});
  await expect(page.locator("body")).toContainText("No internet connection");
  await context.setOffline(false);
});

test("T047/T045: an order moved by someone else while offline: calm 'needs attention', the order is back", async ({ page, context }) => {
  test.setTimeout(240_000);
  const email = `${PREFIX}-offmv-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Offline Moved FC`);
  const code = await createOrder(email, await createApprovedMockup(email, `${PREFIX} offline moved kit`), "new", "cutting");
  const user = `${PREFIX}-offmv-${stamp()}`;
  await createStaff(user, ["cutting"]);
  await staffLogin(page, user);
  await page.goto("/app/queue");
  await waitControlled(page);
  await page.reload();
  await expect.poll(async () => (await deviceRows(page, "details")).some((d) => (d as { code: string }).code === code), { timeout: 30_000 }).toBe(true);
  await page.waitForLoadState("networkidle");

  await context.setOffline(true);
  await page.reload();
  await page.getByRole("cell", { name: code, exact: true }).click();
  await page.getByRole("button", { name: /Send to Receiving/ }).click();
  await expect(page.getByRole("cell", { name: code, exact: true })).toHaveCount(0);
  // Meanwhile the order is moved elsewhere (e.g. taken back to Admin).
  await db.update(schema.request).set({ at: "admin" }).where(eq(schema.request.code, code));

  await context.setOffline(false);
  await page.getByRole("button", { name: "Sync details" }).click();
  const menu = page.getByRole("dialog", { name: "Sync" });
  await expect(menu).toContainText("needs attention", { timeout: 30_000 });
  await expect(menu).toContainText("This order is no longer at Cutting");
  await expect(menu.getByRole("button", { name: "Send again" })).toBeVisible();
  await expect(menu.getByRole("button", { name: "Remove" })).toBeVisible();
  expect((await db.select({ at: schema.request.at }).from(schema.request).where(eq(schema.request.code, code)))[0].at).toBe("admin");
  // Remove: gone from the device; the order's history keeps it.
  await menu.getByRole("button", { name: "Remove" }).click();
  await expect(menu).not.toContainText("needs attention");
});

test("T048: signing out with actions waiting warns first, then nothing of the account stays on the device", async ({ page, context }) => {
  test.setTimeout(240_000);
  const email = `${PREFIX}-offso-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Offline SO FC`);
  const code = await createOrder(email, await createApprovedMockup(email, `${PREFIX} offline so kit`), "new", "cutting");
  const user = `${PREFIX}-offso-${stamp()}`;
  await createStaff(user, ["cutting"]);
  await staffLogin(page, user);
  await page.goto("/app/queue");
  await waitControlled(page);
  await page.reload();
  await expect.poll(async () => (await deviceRows(page, "details")).some((d) => (d as { code: string }).code === code), { timeout: 30_000 }).toBe(true);
  // The sync address is unreachable (but the rest works), so the action stays waiting.
  await page.route("**/api/sync", (r) => r.abort());
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("cell", { name: code, exact: true }).click();
  await page.getByRole("button", { name: /Send to Receiving/ }).click();
  await expect(page.getByRole("button", { name: /Sync now, 1 waiting/ })).toBeVisible();
  await context.setOffline(false);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByText("1 action not sent yet")).toBeVisible();
  await page.getByRole("button", { name: "Stay" }).click();
  await expect(page).toHaveURL(/\/app\/queue/);
  await page.getByRole("button", { name: "Log out" }).click();
  await page.getByRole("button", { name: "Log out anyway" }).click();
  await page.waitForURL(/staff\/login/);
  expect(await deviceRows(page, "outbox")).toEqual([]);
  expect(await deviceRows(page, "details")).toEqual([]);
  expect(await page.evaluate(async () => (await (await caches.open("pages")).keys()).length)).toBe(0);
});
