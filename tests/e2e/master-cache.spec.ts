import { expect, test, type Page } from "@playwright/test";
import { like } from "drizzle-orm";
import * as schema from "../../src/lib/db/schema/index.ts";
import { cleanup, createStaff, db, staffLogin } from "./fixtures/users";

/**
 * Master-list cache (lib/cache/master.ts): Admin's Departments ▾ menu is a cached list on every staff page. One Admin's
 * save must show at once for that Admin (read-your-own-writes) AND for another Admin whose page was already cached.
 */
const A = "e2e-cache-a";
const B = "e2e-cache-b";
const name = `e2e Cache Dept ${Date.now().toString(36)}`;
const renamed = `${name} R`;

const removeDepts = () => db.delete(schema.department).where(like(schema.department.name, "e2e%"));
/** Sidebar links of the Departments ▾ menu (they exist in the page even when the menu is closed). */
const menuLink = (page: Page, text: string) =>
  page.locator('a[href^="/app/administration/departments?dept="]', { hasText: new RegExp(`^${text}$`) });

test.beforeAll(async () => {
  await removeDepts();
  await cleanup();
  await createStaff(A, ["admin"]);
  await createStaff(B, ["admin"]);
});
test.afterAll(async () => {
  await removeDepts();
  await cleanup();
});

test("a department saved by one Admin shows at once for both Admins", async ({ browser }) => {
  const a = await (await browser.newContext()).newPage();
  const b = await (await browser.newContext()).newPage();
  await staffLogin(a, A);
  await staffLogin(b, B);

  // A's page fills the cache without the new department.
  await a.goto("/app/administration/departments");
  await expect(menuLink(a, name)).toHaveCount(0);

  // B adds it: B's own menu shows it right away.
  await b.goto("/app/administration/departments");
  await b.getByRole("button", { name: "+ Department" }).click();
  await b.getByLabel("Name", { exact: true }).fill(name);
  await b.getByRole("button", { name: "Add department" }).click();
  await expect(b.getByRole("cell", { name, exact: true })).toBeVisible();
  await expect(menuLink(b, name)).toHaveCount(1);

  // A only reloads (another user, another request): the cleared cache gives the new list.
  await a.reload();
  await expect(menuLink(a, name)).toHaveCount(1);

  // Rename: the old name is gone everywhere, the new one is there.
  await b.getByRole("cell", { name, exact: true }).click();
  await b.getByLabel("Name", { exact: true }).fill(renamed);
  await b.getByRole("button", { name: "Save", exact: true }).click();
  await expect(b.getByRole("cell", { name: renamed, exact: true })).toBeVisible();
  await a.reload();
  await expect(menuLink(a, renamed)).toHaveCount(1);
  await expect(menuLink(a, name)).toHaveCount(0);

  // Delete: gone for A too.
  await b.getByRole("cell", { name: renamed, exact: true }).click();
  await b.getByRole("button", { name: "Delete" }).click();
  await b.getByRole("button", { name: "Yes, delete it!" }).click();
  await expect(b.getByRole("cell", { name: renamed, exact: true })).toHaveCount(0);
  // The row is really gone from the database (the list hides it at once, before the action ends).
  await expect.poll(async () => (await db.select().from(schema.department).where(like(schema.department.name, renamed))).length).toBe(0);
  await expect(menuLink(b, renamed)).toHaveCount(0);
  await a.reload();
  await expect(menuLink(a, renamed)).toHaveCount(0);
});

test("a disabled user is still stopped on the next page load (getUser is cached per request only)", async ({ page }) => {
  const id = await createStaff("e2e-cache-c", ["admin"]);
  await staffLogin(page, "e2e-cache-c");
  await page.goto("/app/administration/departments");
  await expect(page).toHaveURL(/\/app\/administration\/departments/);
  await db.update(schema.user).set({ status: "disabled" }).where(like(schema.user.id, id));
  await page.reload();
  await expect(page).toHaveURL(/\/staff\/login\?disabled=1/);
});
