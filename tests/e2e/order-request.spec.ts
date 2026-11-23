import ExcelJS from "exceljs";
import { expect, test } from "@playwright/test";
import { cleanup, createApprovedMockup, createCustomerAccount, createStaff, customerLogin, PREFIX, staffLogin } from "./fixtures/users";

test.afterAll(cleanup);

const stamp = () => Date.now().toString().slice(-6);

/** A filled order sheet like the J&S template: title row, header row, one row per player. */
async function orderSheet(rows: string[][]) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Orders");
  ws.addRow(["STANDARD ORDER SHEET"]);
  ws.addRow(["Size", "Front Name", "Front Number", "Back Name", "Back Number"]);
  rows.forEach((r) => ws.addRow(r));
  return Buffer.from(await wb.xlsx.writeBuffer());
}

test("order from an approved mockup: tops sheet + bottoms sizes only", async ({ page }) => {
  test.setTimeout(180_000);
  const email = `${PREFIX}-or-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Order FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} Home kit`);

  await customerLogin(page, email);
  await page.goto("/portal/order");
  await page.getByRole("link", { name: "+ New order request" }).click();
  await page.getByRole("button", { name: /New order/ }).click();

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Select at least one article." })).toBeVisible();
  await page.getByRole("button", { name: new RegExp(mockup) }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  // Fabrics
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("alert").filter({ hasText: `${mockup}: choose a fabric for Jersey.` })).toBeVisible();
  await page.getByLabel("Jersey fabric").selectOption("Dri-fit 140gsm");
  await page.getByLabel("Shorts fabric").selectOption("Micro mesh");

  // Sheet 1 (tops): upload; "07" and sizes are read from the file.
  await page.getByLabel(`Upload order sheet ${mockup} 1`).setInputFiles({
    name: "lions.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: await orderSheet([["Large", "ALI", "7", "ALI", "07"], ["Medium", "RAZA", "23", "RAZA", "23"], ["Medium", "USMAN", "5", "USMAN", "05"]]),
  });
  await expect(page.getByText("lions.xlsx")).toBeVisible();
  await page.getByText("Preview", { exact: true }).click();
  await expect(page.getByRole("cell", { name: "07" })).toBeVisible();

  // Sheet 2 (bottoms): sizes only.
  // Every article has its own order sheet (owner 2026-11-06): Shorts are sheet 2.
  await page.getByRole("button", { name: "Sizes only" }).nth(1).click();
  await page.getByLabel(`${mockup} sheet 2 S`).fill("4");
  await page.getByLabel(`${mockup} sheet 2 M`).fill("6");
  // The deadline is required.
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Choose the deadline for this order." })).toBeVisible();
  await page.getByLabel("Deadline").fill("2099-12-31");
  await page.getByRole("button", { name: "Continue" }).click();

  // Review
  await expect(page.getByRole("row", { name: /Jersey.*3$/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Shorts.*10$/ })).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit order" }).click();
  await expect(page).toHaveURL(/\/portal\/order\/OR-\d+$/, { timeout: 30_000 });
  const code = page.url().split("/").pop()!;
  await expect(page.getByText(`from ${mockup}`)).toBeVisible();

  // Admin sees it with the total quantity.
  const admin = `${PREFIX}-ora-${stamp()}`;
  await createStaff(admin, ["admin"]);
  await staffLogin(page, admin);
  await page.goto("/app/orders");
  await page.getByRole("cell", { name: code, exact: true }).click();
  await expect(page.getByText("13 pcs")).toBeVisible();
  await expect(page.getByText("lions.xlsx · 3 pieces")).toBeVisible();
});
