import { expect, test } from "@playwright/test";
import { cleanup, lastEmail, PREFIX } from "./fixtures/users";

test.afterAll(cleanup);

test("email sign-up → verify → portal, logout, login again", async ({ page }) => {
  const email = `${PREFIX}-${Date.now()}@example.com`;
  await page.goto("/login");
  await page.getByLabel("Club / company name").fill(`${PREFIX} Lions CC`);
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Phone / WhatsApp").fill("0300 1234567");
  await page.getByLabel("Password", { exact: true }).fill("lions-pass-1");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/verify-email/);
  await expect(page.getByText("Check your email")).toBeVisible();

  // Unverified accounts cannot enter the portal.
  await page.goto("/portal/mockup");
  await expect(page).not.toHaveURL(/\/portal\/mockup$/);

  await page.goto((await lastEmail(email)).url);
  await expect(page).toHaveURL(/\/portal\/mockup/);
  for (const tab of ["Mockup request", "Order request", "Order status", "Price list", "Sizing specs", "Invoices", "Terms & conditions", "Settings"]) {
    await expect(page.getByRole("link", { name: tab, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Notifications" })).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/portal/mockup");
  await expect(page).toHaveURL(/\/login/);

  await page.goto("/login?mode=login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("lions-pass-1");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/portal\/mockup/);
});

test("no demo-only controls exist", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByText("Signed in as (demo)")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reset demo" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Internal" })).toHaveCount(0);
});
