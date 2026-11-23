import { expect, test } from "@playwright/test";
import { cleanup, createStaff, PREFIX, staffLogin } from "./fixtures/users";

test.afterAll(cleanup);

test("5 wrong passwords → the 6th attempt is slowed down", async ({ page }) => {
  const username = `${PREFIX}-rl-${Date.now()}`;
  await createStaff(username, ["packing"]);
  for (let i = 0; i < 5; i++) {
    await staffLogin(page, username, "wrong-password");
    await expect(page.getByText("Invalid username or password")).toBeVisible();
  }
  await staffLogin(page, username, "wrong-password");
  await expect(page.getByText(/Too many attempts/)).toBeVisible();
});
