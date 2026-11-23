import { expect, test, type Page } from "@playwright/test";
import { cleanup, createCustomerAccount, createStaff, customerLogin, PREFIX, staffLogin } from "./fixtures/users";

test.afterAll(cleanup);

/** A real 1×1 PNG (cloud storage rejects fake files). */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const stamp = () => Date.now().toString().slice(-7);
const uploaded = (page: Page) => expect(page.getByText(/^\d+%$/)).toHaveCount(0, { timeout: 30_000 });

test("customer's own size chart picture, product card with neck style and front file; staff and customer see the card", async ({ page }) => {
  test.setTimeout(300_000);
  const email = `${PREFIX}-pp-${stamp()}@example.com`;
  const club = `${PREFIX} Patterns FC ${stamp()}`;
  await createCustomerAccount(email, club);
  const admin = `${PREFIX}-ppa-${stamp()}`;
  await createStaff(admin, ["admin"]);

  // Admin: the company specs are seeded; give this customer their own chart picture for Soccer Jersey.
  await staffLogin(page, admin);
  await page.goto("/app/administration/company-specs");
  await expect(page.getByRole("cell", { name: "Soccer Jersey size chart" })).toBeVisible();
  await page.goto("/app/administration/customers");
  await page.getByRole("cell", { name: email, exact: true }).first().click();
  await page.getByRole("navigation", { name: "Customer" }).getByRole("link", { name: "Size charts" }).click();
  await page.getByRole("button", { name: "+ Size chart" }).click();
  await page.getByLabel("Product").selectOption({ label: "Soccer Jersey" });
  const chart = `${club} jersey chart`;
  await page.getByLabel("Name", { exact: true }).filter({ visible: true }).fill(chart);
  // The table is optional: with it left empty, only the picture is kept.
  await page.locator('input[type="file"]').setInputFiles({ name: "their-chart.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(page.getByText("their-chart.png")).toBeVisible();
  await page.getByRole("button", { name: "Add size chart" }).click();
  await expect(page.getByRole("cell", { name: chart })).toBeVisible();
  await expect(page.getByRole("row", { name: new RegExp(chart) }).getByRole("cell", { name: "–" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();

  // Customer: Soccer Jersey shows the blank front/back and their own chart picture.
  await customerLogin(page, email);
  await page.goto("/portal/mockup/new");
  await page.getByLabel("Team / request name").fill(`${club} Home`);
  await page.getByRole("button", { name: "Soccer" }).click();
  await page.getByRole("button", { name: "Add Soccer Jersey" }).click();
  await expect(page.getByAltText(chart)).toBeVisible();
  await expect(page.getByText("Soccer Jersey size chart")).toHaveCount(0);
  // The mockup pattern follows the neck style.
  const round = page.getByAltText("Soccer Jersey Round neck front and back");
  await expect(round).toBeVisible();
  const roundSrc = await round.getAttribute("src");
  await page.getByLabel("Neck style").selectOption("V-neck");
  const vneck = page.getByAltText("Soccer Jersey V-neck front and back");
  await expect(vneck).toBeVisible();
  expect(await vneck.getAttribute("src")).not.toBe(roundSrc);
  await page.getByLabel("Front description").fill("Crest left chest");
  await page.locator('input[type="file"]').nth(1).setInputFiles({ name: "crest.png", mimeType: "image/png", buffer: PNG_1PX });
  await uploaded(page);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("cell", { name: "V-neck" })).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit mockup request" }).click();
  await expect(page).toHaveURL(/\/portal\/mockup\/MR-\d+$/, { timeout: 30_000 });
  const code = page.url().split("/").pop()!;
  const card = page.getByRole("region", { name: "Soccer Jersey" });
  await expect(card.getByText("V-neck")).toBeVisible();
  await expect(card.getByText("Crest left chest")).toBeVisible();
  await expect(card.getByText("Front · 1")).toBeVisible();
  await expect(card.getByText("Mockup pattern")).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();

  // Admin: the same card with the pattern and the chart it was sent with.
  await staffLogin(page, admin);
  await page.goto("/app/mockups");
  await page.getByRole("cell", { name: code }).click();
  const staffCard = page.getByRole("region", { name: "Soccer Jersey" });
  await expect(staffCard.getByAltText("Soccer Jersey mockup pattern")).toBeVisible();
  await expect(staffCard.getByText("Crest left chest")).toBeVisible();
  await staffCard.getByText(`Size chart · ${chart}`).click();
  await expect(staffCard.getByAltText(chart)).toBeVisible();
});
