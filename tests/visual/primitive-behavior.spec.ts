import { expect, test } from "@playwright/test";

test("the order link, label and hover tokens resolve across theme boundaries", async ({ page }) => {
  await page.goto("/#data-table?bare");
  const order = page.getByRole("link", { name: "SO 10234" }).first();
  const label = page.locator("th").filter({ hasText: "Customer" }).first();
  await expect(order).toHaveCSS("color", "rgb(182, 71, 2)");
  await expect(label).toHaveCSS("color", "rgb(104, 104, 104)");
  const hover = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ls-link-hover").trim());
  expect(await hover()).toBe("#9B3B00");
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await expect(order).toHaveCSS("color", "rgb(229, 112, 58)");
  await expect(label).toHaveCSS("color", "rgb(158, 151, 143)");
  expect(await hover()).toBe("#FF8A4D");
});

test("reduced motion releases the page after closing the unsaved changes prompt", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#dialog?bare");
  await page.getByRole("button", { name: "Leave the page with changes" }).click();
  const prompt = page.getByRole("alertdialog");
  await expect(prompt).toBeVisible();
  await prompt.getByRole("button", { name: "Keep editing" }).click();
  await expect(prompt).toHaveCount(0);
  await page.getByRole("button", { name: "Edit coil", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Edit coil M410074" })).toBeVisible();
});

test("a text link goes a step darker on hover in the light theme", async ({ page }) => {
  await page.goto("/#link?bare");
  const link = page.getByRole("link", { name: "View all invoices" }).first();
  await expect(link).toHaveCSS("color", "rgb(182, 71, 2)");
  await link.hover();
  await expect(link).toHaveCSS("color", "rgb(155, 59, 0)");
});

test("waiting counts are white on the readable orange in both themes", async ({ page }) => {
  await page.goto("/#count?bare");
  const count = page.locator("[data-waiting]").first();
  await expect(count).toHaveCSS("background-color", "rgb(182, 71, 2)");
  await expect(count).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await expect(count).toHaveCSS("background-color", "rgb(182, 71, 2)");
});
