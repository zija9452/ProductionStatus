import { expect, test, type Page } from "@playwright/test";
import { and, arrayContains, count, eq, notLike } from "drizzle-orm";
import * as schema from "../../src/lib/db/schema/index.ts";
import { LAST_ADMIN_MSG, MAIN_ADMIN_MSG } from "../../src/lib/domain/admin-rules";
import { MSG } from "../../src/lib/domain/auth-rules";
import {
  cleanup, createCustomerAccount, createStaff, customerLogin, db, PASSWORD, PREFIX, staffLogin,
} from "./fixtures/users";

test.afterAll(cleanup);

const stamp = () => Date.now().toString().slice(-7);

async function adminLogin(page: Page) {
  const username = `${PREFIX}-adm-${stamp()}`;
  const id = await createStaff(username, ["admin"]);
  await staffLogin(page, username);
  await expect(page).toHaveURL(/\/app\/overview$/);
  return { id, username };
}

const logout = (page: Page) => page.getByRole("button", { name: "Log out" }).click();

test("non-admins cannot open Administration", async ({ page }) => {
  const username = `${PREFIX}-cut-${stamp()}`;
  await createStaff(username, ["cutting"]);
  await staffLogin(page, username);
  await page.goto("/app/administration/users");
  await expect(page).toHaveURL(/\/app\/queue$/);
});

test("admin creates a Filing Designer who can log in", async ({ page }) => {
  await adminLogin(page);
  await page.getByRole("link", { name: "Administration" }).click();
  await expect(page).toHaveURL(/\/app\/administration\/users$/);

  const username = `${PREFIX}-bilal-${stamp()}`;
  await page.getByRole("button", { name: "+ New user" }).click();
  await page.getByLabel("Name", { exact: true }).filter({ visible: true }).fill(`${PREFIX} Bilal`);
  await page.getByLabel("Username", { exact: true }).filter({ visible: true }).fill(username);
  await page.getByLabel("Role").selectOption("filing-designer");
  await page.getByRole("textbox", { name: "Password", exact: true }).filter({ visible: true }).fill("bilal-pass-1");
  await page.getByRole("button", { name: "Create user" }).click();
  await expect(page.getByRole("cell", { name: username, exact: true }).first()).toBeVisible();

  // Duplicate usernames are refused.
  await page.getByRole("button", { name: "+ New user" }).click();
  await page.getByLabel("Name", { exact: true }).filter({ visible: true }).fill(`${PREFIX} Copy`);
  await page.getByLabel("Username", { exact: true }).filter({ visible: true }).fill(username.toUpperCase());
  await page.getByLabel("Role").selectOption("cutting");
  await page.getByRole("textbox", { name: "Password", exact: true }).filter({ visible: true }).fill("copy-pass-1");
  await page.getByRole("button", { name: "Create user" }).click();
  await expect(page.getByText("This username is already taken.")).toBeVisible();

  await logout(page);
  await staffLogin(page, username, "bilal-pass-1");
  await expect(page).toHaveURL(/\/app\/tasks$/);
});

test("double role, disable/enable and password reset", async ({ page }) => {
  await adminLogin(page);
  const username = `${PREFIX}-usman-${stamp()}`;
  await createStaff(username, ["designer"], "filing");
  await page.goto("/app/administration/users");
  await page.getByRole("cell", { name: username, exact: true }).first().click();

  await page.getByLabel("Role").selectOption("filing-incharge");
  await page.getByLabel("Also works as a designer").check();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Saved");

  await page.getByLabel("New password").fill("new-pass-123");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByRole("status")).toHaveText("Password reset");

  await page.getByRole("button", { name: /Disable account/ }).click();
  await expect(page.getByRole("button", { name: "Enable account" })).toBeVisible();

  await logout(page);
  await staffLogin(page, username, "new-pass-123");
  await expect(page.getByText(MSG.disabled)).toBeVisible();

  await adminLogin(page);
  await page.goto("/app/administration/users");
  await page.getByRole("cell", { name: username, exact: true }).first().click();
  await page.getByRole("button", { name: "Enable account" }).click();
  await expect(page.getByRole("button", { name: /Disable account/ })).toBeVisible();

  await logout(page);
  await staffLogin(page, username, PASSWORD); // old password no longer works
  await expect(page.getByText("Invalid username or password")).toBeVisible();
  await staffLogin(page, username, "new-pass-123");
  await expect(page).toHaveURL(/\/app\/queue$/);
  await expect(page.getByText("My design work")).toBeVisible();
});

test("admin disables a customer", async ({ page }) => {
  const email = `${PREFIX}-cust-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Rams`);
  await adminLogin(page);
  await page.goto("/app/administration/customers");
  await page.getByRole("cell", { name: email, exact: true }).first().click();
  await page.getByRole("button", { name: "Disable account" }).click();
  await expect(page.getByRole("button", { name: "Enable account" })).toBeVisible();

  await logout(page);
  await customerLogin(page, email);
  await expect(page.getByText(MSG.disabled)).toBeVisible();
});

test("the last active admin cannot be disabled or demoted", async ({ page }) => {
  const [{ others }] = await db.select({ others: count() }).from(schema.user).where(and(
    arrayContains(schema.user.roles, ["admin"]), eq(schema.user.status, "active"), notLike(schema.user.name, `${PREFIX}%`),
  ));
  test.skip(others > 0, "A real admin exists in this database, so the e2e admin is never the last one.");

  const { username } = await adminLogin(page);
  await page.goto("/app/administration/users");
  await page.getByRole("cell", { name: username, exact: true }).first().click();
  await page.getByRole("button", { name: /Disable account/ }).click();
  await expect(page.getByText(LAST_ADMIN_MSG)).toBeVisible();
  await page.getByLabel("Role").selectOption("cutting");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText(LAST_ADMIN_MSG)).toBeVisible();
});

test("the protected main admin cannot be disabled or demoted", async ({ page }) => {
  const main = process.env.SUPER_ADMIN_USERNAME;
  test.skip(!main, "SUPER_ADMIN_USERNAME is not set.");
  await adminLogin(page);
  await page.goto("/app/administration/users");
  await page.getByRole("cell", { name: main!, exact: true }).first().click();
  await page.getByRole("button", { name: /Disable account/ }).click();
  await expect(page.getByText(MAIN_ADMIN_MSG)).toBeVisible();
  await page.getByLabel("Role").selectOption("cutting");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText(MAIN_ADMIN_MSG)).toBeVisible();
});
