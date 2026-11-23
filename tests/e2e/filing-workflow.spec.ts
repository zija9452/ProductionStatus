import ExcelJS from "exceljs";
import { expect, test, type Page } from "@playwright/test";
import {
  cleanup, createApprovedMockup, createCustomerAccount, createOrder, createStaff, customerLogin, PREFIX, staffLogin,
} from "./fixtures/users";

test.afterAll(cleanup);

const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const stamp = () => Date.now().toString().slice(-6);

async function open(page: Page, path: string, code: string) {
  await page.goto(path);
  await page.getByRole("cell", { name: code, exact: true }).click();
  await expect(page.getByText(new RegExp(`^${code} · `))).toBeVisible();
}
async function act(page: Page, button: string, toast: RegExp) {
  await page.getByRole("button", { name: button, exact: true }).click();
  await expect(page.getByRole("status")).toHaveText(toast);
}
const logout = (page: Page) => page.getByRole("button", { name: "Log out" }).click();
/** Writes in a chat tab of the request panel, then presses a move button there (every move carries a message). */
async function chatMove(page: Page, tab: RegExp, text: string, button: string, toast: RegExp) {
  await page.getByRole("tab", { name: tab }).click();
  await page.getByRole("region", { name: "Chats" }).getByRole("textbox").fill(text);
  await act(page, button, toast);
}

test("new order: filing, print file, routes, production; Excel download", async ({ page }) => {
  test.setTimeout(240_000);
  const email = `${PREFIX}-fl-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Filing FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} kit`);
  const code = await createOrder(email, mockup, "new");
  const s = stamp();
  const admin = `${PREFIX}-fla-${s}`, inch = `${PREFIX}-fli-${s}`, des = `${PREFIX}-fld-${s}`;
  await createStaff(admin, ["admin"]);
  await createStaff(inch, ["incharge"], "filing");
  await createStaff(des, ["designer"], "filing");

  await staffLogin(page, admin);
  await open(page, "/app/inbox", code);
  // Excel download keeps "07" as text.
  const dl = page.waitForEvent("download");
  await page.getByRole("link", { name: "⬇ Download Excel" }).click();
  const file = await (await dl).path();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.getWorksheet("Orders")!;
  const head = (ws.getRow(2).values as string[]).slice(1);
  expect(ws.getRow(3).getCell(head.indexOf("Back Number") + 1).value).toBe("07");
  await chatMove(page, /^💬 Incharge(?! ↔)/, "Print files please.", "Send to Filing Incharge", /sent to Filing Incharge/);
  await logout(page);

  // First visit of a new order: no production option.
  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  await expect(page.getByRole("button", { name: "✓ Approve · send to production" })).toHaveCount(0);
  await page.getByRole("tab", { name: /^💬 Designer/ }).click();
  await page.getByLabel("Designer", { exact: true }).selectOption({ label: des });
  await page.getByRole("region", { name: "Chats" }).getByRole("textbox").fill("Make the print files.");
  await act(page, "Assign", /assigned/);
  await logout(page);

  await staffLogin(page, des);
  await open(page, "/app/tasks", code);
  await page.locator('input[type="file"]').first().setInputFiles({ name: "jersey-print.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(page.getByText(/^\d+%$/)).toHaveCount(0, { timeout: 30_000 });
  await act(page, "Submit Rev 1 to Incharge", /Rev 1 sent to Filing Incharge/);
  await logout(page);

  await staffLogin(page, inch);
  await open(page, "/app/queue", code);
  await page.getByRole("tab", { name: new RegExp(`^💬 ${des}`) }).click();
  await expect(page.getByText(/· Submitted Rev 1$/)).toBeVisible();
  await expect(page.getByText("Where does each article go?")).toBeVisible();
  await page.getByRole("button", { name: "Straight to Cutting" }).nth(1).click();
  await act(page, "✓ Approve · send to production", /sent to production/);
  await logout(page);

  await staffLogin(page, admin);
  await page.goto("/app/orders");
  await page.getByRole("cell", { name: code, exact: true }).click();
  await page.getByText(/^History/).click();
  await expect(page.getByRole("cell", { name: "Shorts straight to Cutting" })).toBeVisible();
  await logout(page);

  await customerLogin(page, email);
  await page.goto(`/portal/order/${code}`);
  await expect(page.getByText("Printing").first()).toBeVisible();
});

test("add-on: Filing Incharge reuses the previous order print files", async ({ page }) => {
  test.setTimeout(180_000);
  const email = `${PREFIX}-ad-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} Addon FC`);
  const mockup = await createApprovedMockup(email, `${PREFIX} addon kit`);
  const prev = await createOrder(email, mockup, "new", "done");
  const addon = await createOrder(email, mockup, "addon", "incharge");
  const inch = `${PREFIX}-adi-${stamp()}`;
  await createStaff(inch, ["incharge"], "filing");

  await staffLogin(page, inch);
  await open(page, "/app/queue", addon);
  await expect(page.getByText("Add-on · print files already made")).toBeVisible();
  await expect(page.getByText(`Same design as ${prev}.`, { exact: false })).toBeVisible();
  await act(page, "✓ Reuse files · send to production", /sent to production/);
  await page.goto("/app/all");
  await page.getByRole("cell", { name: addon, exact: true }).click();
  await expect(page.getByText("Print files", { exact: true })).toBeVisible();
  await expect(page.getByText("jersey-print.png").first()).toBeVisible();
});
