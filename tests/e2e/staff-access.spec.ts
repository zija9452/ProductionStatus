import { expect, test } from "@playwright/test";
import { defaultPage, navFor } from "../../src/lib/domain/nav";
import { STAGES, type Department, type Role } from "../../src/lib/domain/roles";
import { cleanup, createStaff, PREFIX, staffLogin } from "./fixtures/users";

test.afterAll(cleanup);

const CASES: [Role, Department | null][] = [
  ["admin", null], ["incharge", "mockup"], ["incharge", "filing"], ["designer", "mockup"], ["designer", "filing"],
  ...STAGES.map((s) => [s, null] as [Role, null]),
];

for (const [role, dep] of CASES) {
  test(`${role}${dep ? ` (${dep})` : ""}: sidebar, default page, blocked pages`, async ({ page }) => {
    const username = `${PREFIX}-${role}-${dep ?? "x"}-${Date.now()}`.slice(0, 32);
    await createStaff(username, [role], dep);
    await staffLogin(page, username);

    await expect(page).toHaveURL(new RegExp(`${defaultPage(role, dep)}$`));
    const items = navFor(role, dep);
    const nav = page.getByRole("navigation");
    for (const n of items) await expect(nav.getByRole("link", { name: n.label, exact: true })).toBeVisible();
    await expect(nav.getByRole("link")).toHaveCount(items.length);

    // A page of another role redirects back to this role's default page.
    const foreign = role === "admin" ? "/app/tasks" : "/app/overview";
    await page.goto(foreign);
    await expect(page).toHaveURL(new RegExp(`${defaultPage(role, dep)}$`));

    // Staff never see the customer portal.
    await page.goto("/portal/mockup");
    await expect(page).not.toHaveURL(/\/portal\//);
  });
}

test("Filing Incharge + Designer: one sidebar, the page decides the role", async ({ page }) => {
  const username = `${PREFIX}-double-${Date.now()}`;
  await createStaff(username, ["incharge", "designer"], "filing");
  await staffLogin(page, username);
  await expect(page).toHaveURL(/\/app\/queue$/);
  await expect(page.getByText("Filing Incharge + Designer")).toBeVisible();

  // Incharge pages and their own design pages side by side, no role switch.
  await expect(page.getByText("My design work")).toBeVisible();
  await page.getByRole("link", { name: "My tasks" }).click();
  await expect(page).toHaveURL(/\/app\/tasks$/);
  await expect(page.getByRole("link", { name: "Shortfall fixes" })).toBeVisible();
  await page.getByRole("link", { name: "Inbox" }).click();
  await expect(page).toHaveURL(/\/app\/queue$/);
  // Pages of other roles stay closed.
  await page.goto("/app/mockups");
  await expect(page).toHaveURL(/\/app\/queue$/);
});

