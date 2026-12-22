import { test, expect } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`option-review at ${width}px preserves selections through each preview`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#option-review");
    const buyer = page.locator('[data-stage="Purchasing"]');
    const shipping = page.locator('[data-stage="Shipping"]');
    await expect(buyer.getByText("Supplier offers")).toBeVisible();
    await expect(shipping.getByText("Carrier quotes")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const lot = buyer.getByRole("radio", { name: /Lot-A/ });
    await lot.check();
    await buyer.getByRole("button", { name: "Review PO proposal" }).click();
    await expect(page.getByRole("dialog")).toContainText("Lot-A");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(lot).toBeChecked();

    const details = shipping.getByRole("button", { name: "Load details" });
    await details.click();
    await expect(details).toHaveAttribute("aria-expanded", "true");
    await expect(shipping.getByText(/Freight terms/)).toBeVisible();
    if (width === 390) {
      await expect(shipping.getByText("Rate valid until", { exact: true }).last()).toBeVisible();
    }
    await shipping.getByRole("rowheader", { name: "Summit" }).click();
    await expect(shipping.getByRole("status")).toContainText("Summit at $2,390");
    await shipping.getByRole("button", { name: "Review carrier booking" }).click();
    await expect(page.getByRole("dialog")).toContainText("Summit at $2,390");
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(shipping.getByRole("radio", { name: "Summit" })).toBeChecked();
    await expect(lot).toBeChecked();
  });
}
