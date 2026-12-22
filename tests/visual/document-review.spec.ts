import { test, expect } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`document-review keeps source, invoice variance and edits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#document-review");
    const sales = page.locator('[data-stage="Sales order"]');
    await sales.getByRole("button", { name: "Edit line 1" }).click();
    await sales.getByLabel("Part number").fill("P-78");
    await sales.getByRole("button", { name: "Finish editing" }).click();
    await sales.getByRole("button", { name: "Enter sales order" }).click();
    await expect(page.getByRole("dialog")).toContainText("P-78");
    await page.keyboard.press("Escape");
    const ap = page.locator('[data-stage="Accounts payable"]');
    await expect(ap.locator("[data-mismatch]")).toHaveCount(2);
    await ap.getByRole("button", { name: "Accept for this bill only" }).click();
    await expect(page.getByRole("dialog")).toContainText("purchase order stays unchanged");
    await page.getByRole("button", { name: "Cancel" }).click();
    const original = ap.getByRole("region", { name: "Original invoice" });
    if (width === 390) {
      await ap.getByRole("button", { name: /View invoice/ }).click();
      await expect(original).toBeFocused();
    }
    await expect(original).toContainText("INV-10482");
    await expect(ap.getByRole("complementary")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`related-decisions keeps both owners mounted at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#related-decisions");
    const review = page.locator('[data-stage="Purchasing and Sales"]');
    const lot = review.getByRole("radio", { name: /Lot-A/ });
    const list = review.getByRole("complementary", { name: "Related Decisions" });
    const toggle = review.getByRole("button", { name: /^Related Decisions/ });
    await lot.check();
    if (width === 390) await toggle.click();
    await expect(list).toBeVisible();
    await list.getByRole("button", { name: /Sales order/ }).press("Escape");
    await expect(toggle).toBeFocused();
    await toggle.click();
    await list.getByRole("button", { name: /Sales order/ }).click();
    await review.getByRole("button", { name: "Edit line 1" }).click();
    await review.getByLabel("Part number").fill("P-79");
    await review.getByRole("button", { name: "Return to material purchase" }).click();
    await expect(lot).toBeChecked();
    await review.getByRole("button", { name: "Review PO proposal" }).click();
    await expect(page.getByRole("dialog")).toContainText("Lot-A");
    await page.getByRole("button", { name: "Cancel" }).click();
    if (width === 390) await toggle.click();
    await list.getByRole("button", { name: /Sales order/ }).click();
    await expect(review.getByLabel("Part number")).toHaveValue("P-79");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
