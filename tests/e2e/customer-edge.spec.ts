import { expect, test } from "@playwright/test";
import { MSG, staffEmail } from "../../src/lib/domain/auth-rules";
import { cleanup, createCustomerAccount, createStaff, lastEmail, PREFIX } from "./fixtures/users";

test.afterAll(cleanup);

test("staff cannot log in on the customer page", async ({ page }) => {
  const username = `${PREFIX}-edge-${Date.now()}`;
  await createStaff(username, ["printing"]);

  await page.goto("/login");
  await page.getByLabel("Email").fill(staffEmail(username));
  await page.getByLabel("Password", { exact: true }).fill("whatever-123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText(MSG.useStaffLogin)).toBeVisible();
});

test("forgot password sends a reset link", async ({ page }) => {
  const email = `${PREFIX}-reset-${Date.now()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Reset CC`);

  await page.goto("/reset-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText(/reset link is on its way/)).toBeVisible();
  const mail = await lastEmail(email);
  expect(mail.subject).toMatch(/Reset your password/);
});
