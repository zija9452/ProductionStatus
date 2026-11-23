import { expect, test } from "@playwright/test";
import { MSG } from "../../src/lib/domain/auth-rules";
import { cleanup, createStaff, PREFIX, setRoles, setStatus, staffLogin } from "./fixtures/users";

test.afterAll(cleanup);

test("a disabled user is logged out on the next page load", async ({ page }) => {
  const username = `${PREFIX}-dis-${Date.now()}`;
  const id = await createStaff(username, ["cutting"]);
  await staffLogin(page, username);
  await expect(page).toHaveURL(/\/app\/queue$/);

  await setStatus(id, "disabled");
  await page.reload();
  await expect(page).toHaveURL(/\/staff\/login/);
  await expect(page.getByText(MSG.disabled)).toBeVisible();

  await staffLogin(page, username);
  await expect(page.getByText(MSG.disabled)).toBeVisible();
});

test("a role change applies on reload", async ({ page }) => {
  const username = `${PREFIX}-chg-${Date.now()}`;
  const id = await createStaff(username, ["cutting"]);
  await staffLogin(page, username);
  await expect(page.getByRole("link", { name: "Cutting queue" })).toBeVisible();

  await setRoles(id, ["packing"], null);
  await page.reload();
  await expect(page.getByRole("link", { name: "Packing queue" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Cutting queue" })).toHaveCount(0);
});
