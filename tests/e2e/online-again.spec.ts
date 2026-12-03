import { expect, test } from "@playwright/test";
import { cleanup, createStaff, PREFIX, staffLogin } from "./fixtures/users";

/**
 * Owner 2026-12-03: a Shipment form typed while offline was lost when the internet came back, because the service
 * worker library reloaded the whole page. Now the page's data refreshes in place and what is typed stays. Needs the
 * service worker, so a production build: `npm run build && npx next start -p 3100`, then
 *   SYNC_BASE_URL=http://localhost:3100 npx playwright test online-again
 */
test.afterAll(cleanup);
test.skip(!process.env.SYNC_BASE_URL, "needs a production build (service worker), see the note above");
test.use({ baseURL: process.env.SYNC_BASE_URL });

test("internet back: no page reload, a half-filled form stays", async ({ page, context }) => {
  test.setTimeout(120_000);
  const name = `${PREFIX}-online-${Date.now().toString().slice(-6)}`;
  await createStaff(name, ["shipment"]);
  await staffLogin(page, name);
  await page.goto("/app/queue");
  await page.waitForTimeout(5000); // the service worker takes the page
  let reloads = 0;
  page.on("request", (r) => { if (r.resourceType() === "document") reloads++; });

  await page.getByRole("button", { name: "+ Shipment" }).click();
  await page.getByLabel("Tracking number").fill("TRACK-123");
  await page.getByLabel("Box #").fill("2");
  await context.setOffline(true);
  await page.waitForTimeout(3000);
  await context.setOffline(false);
  await page.waitForTimeout(8000);

  expect(reloads).toBe(0);
  await expect(page.getByLabel("Tracking number")).toHaveValue("TRACK-123");
  await expect(page.getByLabel("Box #")).toHaveValue("2");
});
