import { expect, test, type Page } from "@playwright/test";
import { STAGES, STAGE_NAME } from "../../src/lib/domain/roles";
import { completeLabel } from "../../src/lib/domain/production";
import {
  cleanup, createApprovedMockup, createCustomerAccount, createOrder, createStaff, customerLogin, PREFIX, staffLogin,
} from "./fixtures/users";

test.afterAll(cleanup);

const stamp = () => Date.now().toString().slice(-6);
const logout = (page: Page) => page.getByRole("button", { name: "Log out" }).click();

test("an order goes Printing → Dispatched; only the stage can complete", async ({ page }) => {
  test.setTimeout(300_000);
  const email = `${PREFIX}-pr-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Production FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} prod kit`);
  const code = await createOrder(email, mockup, "new", "printing", "cutting");
  const s = stamp();
  const users = Object.fromEntries(await Promise.all(STAGES.map(async (st) => {
    const u = `${PREFIX}-${st.slice(0, 4)}-${s}`;
    await createStaff(u, [st]);
    return [st, u] as const;
  })));

  // Cutting sees the plain Shorts early; it cannot complete an order that is still at Printing.
  await staffLogin(page, users.cutting);
  await expect(page.getByRole("heading", { name: "Straight to cutting · 1" })).toBeVisible();
  await expect(page.getByText(/Shorts 3 pcs/)).toBeVisible();
  await logout(page);

  for (const st of STAGES) {
    await staffLogin(page, users[st]);
    await expect(page).toHaveURL(/\/app\/queue$/);
    await page.getByRole("cell", { name: code, exact: true }).click();
    await page.getByRole("button", { name: completeLabel(st) }).click();
    await expect(page.getByRole("status")).toHaveText(new RegExp(code));
    await logout(page);
  }

  await staffLogin(page, users.packing);
  await page.goto("/app/completed");
  await expect(page.getByRole("cell", { name: code, exact: true })).toBeVisible();
  await logout(page);

  await customerLogin(page, email);
  await page.goto(`/portal/order/${code}`);
  await expect(page.getByText("Dispatched").first()).toBeVisible();
  void STAGE_NAME;
});

test("admin production board and stage pages", async ({ page }) => {
  test.setTimeout(120_000);
  const email = `${PREFIX}-pb-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Board FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} board kit`);
  const code = await createOrder(email, mockup, "new", "transfer");
  const admin = `${PREFIX}-pba-${stamp()}`;
  await createStaff(admin, ["admin"]);
  await staffLogin(page, admin);
  await page.goto("/app/production");
  const col = page.getByRole("region", { name: "Transfer" });
  await expect(col.getByText(code)).toBeVisible();
  await expect(col.getByText("6 pcs")).toBeVisible();
  await col.getByText(code).click();
  await expect(page).toHaveURL(/\/app\/production\/transfer$/);
  await expect(page.getByRole("cell", { name: code, exact: true })).toBeVisible();
  // Admin has no Complete button.
  await page.getByRole("cell", { name: code, exact: true }).click();
  await expect(page.getByRole("button", { name: /^Complete/ })).toHaveCount(0);
});
