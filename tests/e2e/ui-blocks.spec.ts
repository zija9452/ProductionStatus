import { expect, test } from "@playwright/test";

test("blocks page fits a 360 px phone without sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/dev/ui");
  await expect(page.getByRole("heading", { name: "Building blocks" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("dark mode uses the prototype dark background", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/dev/ui");
  const bg = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bg").trim());
  expect(bg.toLowerCase()).toBe("#141211");
});

test("detail panel opens, navigates and closes with Esc", async ({ page }) => {
  await page.goto("/dev/ui");
  await page.getByRole("cell", { name: "MR-1040" }).click();
  await expect(page.getByText("MR-1040 · Sample")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("OR-2208 · Sample")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("OR-2208 · Sample")).toHaveCount(0);
});
