import { expect, test, type Page } from "@playwright/test";
import { MSG } from "../../src/lib/domain/request";
import { cleanup, createCustomerAccount, createStaff, customerLogin, PREFIX, staffLogin } from "./fixtures/users";

test.afterAll(cleanup);

const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const stamp = () => Date.now().toString().slice(-7);

async function newCustomer(label: string) {
  const email = `${PREFIX}-${label}-${stamp()}@example.com`;
  await createCustomerAccount(email, `${PREFIX} ${label}`);
  return email;
}

const cont = (page: Page) => page.getByRole("button", { name: "Continue" }).click();

test("customer sends a mockup request; only they and Admin see it", async ({ page }) => {
  test.setTimeout(180_000);
  const lions = await newCustomer("mr-lions");
  const rams = await newCustomer("mr-rams");
  await customerLogin(page, lions);
  await page.goto("/portal/mockup");
  await page.getByRole("link", { name: "+ New mockup request" }).click();

  // Step 1: Designs & categories (team name, product cards; no separate overall notes)
  await cont(page);
  await expect(page.getByRole("alert").filter({ hasText: MSG.title })).toBeVisible();
  const title = `${PREFIX} Home Kit ${stamp()}`;
  await page.getByLabel("Team / request name").fill(title);
  await expect(page.getByLabel("Overall notes")).toHaveCount(0);
  await cont(page);
  await expect(page.getByRole("alert").filter({ hasText: MSG.category })).toBeVisible();
  await expect(page.getByText("No products added yet.")).toBeVisible();
  await page.getByRole("button", { name: "Add Basketball Jersey" }).click();
  await cont(page);
  await expect(page.getByRole("alert").filter({ hasText: /add a description or a picture/ })).toBeVisible();

  // The card shows the blank front/back and the size chart; the first upload is its ideal image.
  await expect(page.getByAltText("Basketball Jersey V-neck front and back")).toBeVisible();
  await expect(page.getByText("Basketball Jersey size chart")).toBeVisible();
  await page.locator('input[type="file"]').first().setInputFiles({ name: "crest.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(page.getByTitle("crest.png")).toBeVisible();
  await expect(page.getByText(/^\d+%$/)).toHaveCount(0, { timeout: 30_000 });
  await page.getByRole("button", { name: "Add Basketball Shorts" }).click();
  await page.getByLabel("Back description").last().fill("Player name and number");

  // Draft survives a refresh.
  await page.reload();
  await expect(page.getByLabel("Back description").last()).toHaveValue("Player name and number", { timeout: 20_000 });
  await expect(page.getByTitle("crest.png")).toBeVisible();
  await cont(page);

  // Step 2: Review
  await expect(page.getByText("After you submit, this request is locked and can't be edited.")).toBeVisible();
  await page.getByRole("button", { name: "Submit mockup request" }).click();
  await expect(page.getByRole("alert").filter({ hasText: MSG.terms })).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit mockup request" }).click();

  await expect(page).toHaveURL(/\/portal\/mockup\/MR-\d+$/, { timeout: 30_000 });
  const code = page.url().split("/").pop()!;
  await expect(page.getByText("Submitted and locked.")).toBeVisible();
  await expect(page.getByText("Submitted").first()).toBeVisible();

  await page.goto("/portal/mockup");
  await expect(page.getByRole("link", { name: code })).toBeVisible();

  // Another customer cannot see it, even by URL.
  await page.getByRole("button", { name: "Log out" }).click();
  await customerLogin(page, rams);
  await page.goto("/portal/mockup");
  await expect(page.getByRole("link", { name: code })).toHaveCount(0);
  await page.goto(`/portal/mockup/${code}`);
  await expect(page.getByText("Submitted and locked.")).toHaveCount(0);

  // Admin sees it in Mockups and Inbox.
  const admin = `${PREFIX}-mra-${stamp()}`;
  await createStaff(admin, ["admin"]);
  await staffLogin(page, admin);
  await page.goto("/app/inbox");
  await expect(page.getByRole("cell", { name: code })).toBeVisible();
  await expect(page.getByText("New request").first()).toBeVisible();
  await page.goto("/app/mockups");
  await page.getByRole("cell", { name: code }).click();
  await expect(page.getByText(`${code} · ${title}`)).toBeVisible();
  await expect(page.getByText("Products · 2")).toBeVisible();
  await expect(page.getByText("Ideal image · 1")).toBeVisible();
  await expect(page.getByText("Player name and number")).toBeVisible();
});
