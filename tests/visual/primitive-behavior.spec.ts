import { expect, test } from "@playwright/test";

test("the order link, label and hover tokens resolve across theme boundaries", async ({ page }) => {
  await page.goto("/#data-table?bare");
  const order = page.getByRole("link", { name: "SO 10234" }).first();
  const label = page.locator("th").filter({ hasText: "Customer" }).first();
  await expect(order).toHaveCSS("color", "rgb(183, 75, 22)");
  await expect(label).toHaveCSS("color", "rgb(104, 104, 104)");
  const hover = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ls-link-hover").trim());
  expect(await hover()).toBe("#C4511C");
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
