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

for (const id of ["record-list", "record-detail"]) {
  test(`${id} keeps all four totals readable inside a narrow desktop pane`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 940 });
    await page.goto(`/#${id}?bare`);
    const record = page.locator(`[data-${id}]`).first();
    const summary = record.locator(":scope > [data-columns]");
    await expect(summary.locator("[data-numeric]")).toHaveCount(4);
    await page.evaluate(() => document.fonts.ready);

    for (const [width, columns] of [[494, 2], [670, 2], [736, 2], [737, 4], [910, 4]] as const) {
      await record.evaluate((el, pixels) => {
        el.style.maxWidth = pixels + "px";
      }, width);
      const result = await summary.evaluate((row) => {
        const cells = [...row.children];
        const top = row.getBoundingClientRect().top;
        const columns = cells.filter((cell) => cell.getBoundingClientRect().top === top).length;
        const clipped = [...row.querySelectorAll("span")].filter((span) =>
          span.scrollWidth > span.clientWidth + 1 ||
          span.getBoundingClientRect().right > row.getBoundingClientRect().right + 1,
        );
        return { columns, clipped: clipped.map((span) => span.textContent) };
      });
      expect(result, `${width}px pane`).toEqual({ columns, clipped: [] });
      if (id === "record-detail") {
        const credit = record.locator('dd [aria-live="polite"]');
        await expect(credit).toHaveText("$80,000");
        expect(await credit.evaluate((el) => el.getClientRects().length)).toBe(1);
      }
    }
  });
}
