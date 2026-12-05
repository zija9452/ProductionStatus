import { expect, test } from "@playwright/test";
import { MSG, staffEmail } from "../../src/lib/domain/auth-rules";
import { cleanup, createStaff, lastEmail, PREFIX } from "./fixtures/users";

test.afterAll(cleanup);

test("staff cannot sign up or log in on the customer page", async ({ page }) => {
  const username = `${PREFIX}-edge-${Date.now()}`;
  await createStaff(username, ["printing"]);

  await page.goto("/login");
  await page.getByLabel("Club / company name").fill(`${PREFIX} Fake`);
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Email").fill(staffEmail(username));
  await page.getByLabel("Phone / WhatsApp").fill("0300 1234567");
  await page.getByLabel("Password", { exact: true }).fill("whatever-123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText(MSG.staffEmail)).toBeVisible();

  await page.goto("/login?mode=login");
  await page.getByLabel("Email").fill(staffEmail(username));
  await page.getByLabel("Password", { exact: true }).fill("whatever-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText(MSG.useStaffLogin)).toBeVisible();
});

test("forgot password sends a reset link", async ({ page }) => {
  const email = `${PREFIX}-reset-${Date.now()}@example.com`;
  await page.goto("/login");
  await page.getByLabel("Club / company name").fill(`${PREFIX} Reset CC`);
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Phone / WhatsApp").fill("0300 7654321");
  await page.getByLabel("Password", { exact: true }).fill("reset-pass-1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/verify-email/);

  await page.goto("/reset-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText(/reset link is on its way/)).toBeVisible();
  const mail = await lastEmail(email);
  expect(mail.subject).toMatch(/Reset your password/);
});
