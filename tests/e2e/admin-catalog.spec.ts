import { expect, test, type Page } from "@playwright/test";
import { SEED_CATEGORIES } from "../../src/lib/admin/seed-data";
import { cleanup, createCustomerAccount, createStaff, customerLogin, PREFIX, staffLogin } from "./fixtures/users";

test.afterAll(cleanup);

/** A real 1×1 PNG (cloud storage rejects fake files). */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

const stamp = () => Date.now().toString().slice(-7);

async function asAdmin(page: Page, section: string) {
  const username = `${PREFIX}-cat-${stamp()}`;
  await createStaff(username, ["admin"]);
  await staffLogin(page, username);
  await expect(page).toHaveURL(/\/app\/overview$/);
  await page.goto(`/app/administration/${section}`);
}

/** Logs out the admin and logs in as the given customer. */
async function asCustomer(page: Page, email: string, tab: string) {
  await page.getByRole("button", { name: "Log out" }).click();
  await customerLogin(page, email);
  await page.goto(`/portal/${tab}`);
}

/** Opens Administration → Customers → <customer> → <tab>. */
async function openCustomer(page: Page, email: string, tab: string) {
  await page.goto("/app/administration/customers");
  await page.getByRole("cell", { name: email, exact: true }).first().click();
  await expect(page).toHaveURL(/\/customers\/[0-9a-f-]{36}\/details$/);
  await page.getByRole("navigation", { name: "Customer" }).getByRole("link", { name: tab }).click();
}

const newCustomer = async (label: string) => {
  const email = `${PREFIX}-${label}-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} ${label}`);
  return email;
};

test("products: seeded, add with neck styles, duplicate name refused, hide", async ({ page }) => {
  await asAdmin(page, "categories");
  for (const name of SEED_CATEGORIES) await expect(page.getByRole("cell", { name, exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Straight to Cutting" })).toHaveCount(0);

  const name = `${PREFIX} Cap ${stamp()}`;
  await page.getByRole("button", { name: "+ Product" }).click();
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("New neck style").fill("Snapback");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Straight to Cutting", exact: true }).click();
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page.getByRole("cell", { name })).toBeVisible();
  await expect(page.getByRole("row", { name: new RegExp(name) }).getByText("Snapback")).toBeVisible();

  // Product names are unique (any case).
  await page.getByRole("button", { name: "+ Product" }).click();
  await page.getByLabel("Name", { exact: true }).fill("jersey");
  await page.getByRole("button", { name: "Add product" }).click();
  await expect(page.getByText("A product with this name already exists.")).toBeVisible();

  await page.getByRole("cell", { name }).click();
  await page.getByLabel(/Active/).uncheck();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("row", { name: new RegExp(name) }).getByText("Hidden")).toBeVisible();
});

test("a customer's own size chart replaces the company one; Sizing specs lists size charts only", async ({ page }) => {
  const lions = await newCustomer("lions");
  const rams = await newCustomer("rams");
  await asAdmin(page, "customers");

  await openCustomer(page, lions, "Size charts");
  const chart = `${PREFIX} Chart ${stamp()}`;
  await page.getByRole("button", { name: "+ Size chart" }).click();
  await page.getByLabel("Product").selectOption({ label: "Basketball Jersey" });
  await page.getByLabel("Name", { exact: true }).filter({ visible: true }).fill(chart);
  await page.getByRole("button", { name: "Start from the company chart" }).click();
  await page.getByLabel("M Chest").fill("21.5");
  await page.locator('input[type="file"]').setInputFiles({ name: "chart.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(page.getByText("chart.png")).toBeVisible();
  await page.getByRole("button", { name: "Add size chart" }).click();
  await expect(page.getByRole("cell", { name: chart })).toBeVisible();

  await page.getByRole("navigation", { name: "Customer" }).getByRole("link", { name: "Mockup pattern" }).click();
  const spec = `${PREFIX} Pattern ${stamp()}`;
  await page.getByRole("button", { name: "+ Mockup pattern" }).click();
  await page.getByLabel("Product").selectOption({ label: "Basketball Jersey" });
  await page.getByLabel("Name", { exact: true }).filter({ visible: true }).fill(spec);
  await page.locator('input[type="file"]').setInputFiles({ name: "pattern.dxf", mimeType: "application/dxf", buffer: Buffer.from("0\nSECTION\n2\nENTITIES\n0\nENDSEC\n0\nEOF\n") });
  await expect(page.getByText("pattern.dxf")).toBeVisible();
  await page.getByRole("button", { name: "Add mockup pattern" }).click();
  await expect(page.getByRole("cell", { name: spec })).toBeVisible();

  // Lions sees their own chart for Basketball Jersey (21.5) with its file; Sizing specs has no mockup patterns.
  await asCustomer(page, lions, "sizing");
  await page.getByText("Basketball Jersey", { exact: true }).click();
  await expect(page.getByText(chart)).toBeVisible();
  await expect(page.getByRole("row", { name: "M 21.5 29", exact: true })).toBeVisible();
  // The uploaded chart picture is shown inline and opens full size.
  const href = await page.getByRole("link", { name: chart }).first().getAttribute("href");
  expect((await page.request.get(href!)).status()).toBe(200);
  await expect(page.getByText(spec)).toHaveCount(0);

  // Another customer sees the company chart (no 21.5), not Lions' one.
  await page.getByRole("button", { name: "Log out" }).click();
  await customerLogin(page, rams);
  await page.goto("/portal/sizing");
  await page.getByText("Basketball Jersey", { exact: true }).click();
  await expect(page.getByText("Basketball Jersey size chart")).toBeVisible();
  await expect(page.getByText(chart)).toHaveCount(0);
});

test("price list and terms are per customer", async ({ page }) => {
  const lions = await newCustomer("plions");
  const rams = await newCustomer("prams");
  await asAdmin(page, "customers");

  await openCustomer(page, lions, "Price list");
  const fabric = `${PREFIX} Fabric ${stamp()}`;
  await page.getByRole("button", { name: "+ Price" }).click();
  await page.getByLabel("Category").selectOption({ label: "Basketball Jersey" });
  await page.getByLabel("Fabric").fill(fabric);
  await page.getByLabel("1–49 pcs (Rs)").fill("1450");
  await page.getByLabel("50–199 (Rs)").fill("1250");
  await page.getByLabel("200+ (Rs)").fill("1100");
  await page.getByRole("button", { name: "Add price" }).click();
  await expect(page.getByRole("cell", { name: fabric })).toBeVisible();

  await page.getByRole("navigation", { name: "Customer" }).getByRole("link", { name: "Terms" }).click();
  await page.getByLabel(/Terms & conditions/).fill(`${PREFIX} terms
1. Line one.`);
  await page.getByRole("button", { name: "Publish as version 1" }).click();
  await expect(page.getByRole("status")).toHaveText("Terms published");
  await expect(page.getByRole("button", { name: "Publish as version 2" })).toBeVisible();

  await asCustomer(page, lions, "price");
  await expect(page.getByRole("cell", { name: fabric })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Rs 1,450" })).toBeVisible();
  await page.goto("/portal/terms");
  await expect(page.getByText("Version 1")).toBeVisible();
  await expect(page.getByText("1. Line one.")).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();
  await customerLogin(page, rams);
  await page.goto("/portal/price");
  await expect(page.getByText("Prices on request. Message the admin.")).toBeVisible();
  await page.goto("/portal/terms");
  await expect(page.getByText("Nothing here yet.")).toBeVisible();
});
