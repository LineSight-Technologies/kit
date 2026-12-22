import { expect, test } from "@playwright/test";

for (const width of [320, 390, 1024, 1440]) {
  test(`record list keeps space around the title, actions and summary at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/#record-list?bare");
    const list = page.locator("[data-record-list]").first();
    const band = list.locator("[data-band]").first();
    const title = band.getByRole("heading", { name: "Purchase Orders" });
    const action = band.getByRole("button", { name: "New PO" });
    const phone = width < 640;
    await expect(title).toHaveCSS("font-size", phone ? "28px" : "38px");
    await expect(action).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    const box = (await band.boundingBox())!;
    const label = (await title.boundingBox())!;
    const button = (await action.boundingBox())!;
    const summary = (await list.locator(":scope > header + *").boundingBox())!;
    expect(await band.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    expect(Math.round(summary.y - box.y - box.height)).toBe(phone ? 32 : 40);
    expect(Math.round(button.y - box.y)).toBeGreaterThanOrEqual(phone ? 20 : 28);
    expect(Math.round(box.y + box.height - button.y - button.height)).toBeGreaterThanOrEqual(phone ? 20 : 28);
    if (phone) {
      expect(Math.round(button.y - label.y - label.height)).toBeGreaterThanOrEqual(16);
      expect(button.x).toBeCloseTo(label.x, 0);
    } else {
      expect(Math.round(box.height)).toBe(98);
      expect(button.y + button.height / 2).toBeCloseTo(box.y + box.height / 2, 0);
      expect(button.x).toBeGreaterThan(label.x + label.width);
    }
  });
}
