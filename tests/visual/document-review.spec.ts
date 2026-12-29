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
    await expect(page.getByRole("dialog")).toContainText("The PO stays unchanged. Approval is still required.");
    await page.getByRole("button", { name: "Cancel" }).click();
    const edit = ap.getByRole("button", { name: "Edit bill" });
    const account = ap.getByLabel("Account", { exact: true });
    await edit.click();
    await expect(account).toHaveValue("2100");
    await account.fill("");
    await expect(ap.getByRole("alert")).toContainText("Enter an account.");
    const save = ap.getByRole("button", { name: "Save changes" });
    await expect(save).toBeDisabled();
    await ap.getByRole("button", { name: "Cancel" }).click();
    await edit.click();
    await expect(account).toHaveValue("2100");
    await account.fill("2110");
    await save.click();
    await expect(ap.getByText("2110", { exact: true })).toBeVisible();
    await expect(ap.locator("[data-mismatch]")).toHaveCount(2);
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

for (const width of [390, 1024, 1440]) {
  test(`document-review keeps quote edits and planned lots legible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#document-review");
    const quote = page.locator('[data-stage="Quoting"]');
    const price = quote.getByLabel("Your price for line 1");
    const reply = quote.getByRole("button", { name: "Review reply" });
    await expect(reply).toBeDisabled();
    await price.fill("0.20");
    await expect(quote.getByRole("alert")).toContainText("$6,800");
    await expect(reply).toBeDisabled();
    await quote.getByRole("button", { name: "Reset" }).click();
    await expect(price).toHaveValue("0.408");
    await quote.locator("summary").click();
    await quote.getByRole("button", { name: "Costs and past sales" }).click();
    const costs = quote.getByRole("heading", { name: "Cost breakdown" });
    const sales = quote.getByRole("heading", { name: "Previous sales and quotes" });
    await expect(costs).toBeVisible();
    await expect(sales).toBeVisible();
    await quote.getByRole("button", { name: "Approve 3 decisions" }).click();
    await page.getByRole("button", { name: "Approve estimates" }).click();
    await expect(reply).toBeEnabled();
    const details = quote.getByRole("button", { name: "Costs and past sales" });
    await details.click();
    await expect(costs).toBeHidden();
    await details.click();
    await expect(costs).toBeVisible();
    await expect(sales).toBeVisible();
    const left = (await costs.boundingBox())!;
    const right = (await sales.boundingBox())!;
    if (width === 1440) {
      expect(Math.abs(left.y - right.y)).toBeLessThan(2);
      expect(right.x).toBeGreaterThan(left.x + left.width);
    } else if (width === 390) {
      expect(right.y).toBeGreaterThan(left.y + left.height);
    }
    await quote.getByRole("button", { name: "Use $0.3950/lb from SO-30008" }).click();
    await expect(price).toHaveValue("0.395");
    await expect(quote.locator("[data-rfq-total]")).toContainText("$7,900.00");
    const margin = quote.getByLabel("Margin before processing (%)");
    await margin.fill("100");
    await expect(margin).toHaveAttribute("aria-invalid", "true");
    await expect(price).toHaveValue("0.395");
    await margin.fill("20");
    await expect(price).toHaveValue("0.425");
    await price.fill("0.55");
    await expect(margin).toHaveValue("38.18");
    for (const [key, marker] of [["supplier", ".offer-list"], ["production", "[data-production-coil]"], ["scheduling", ".suggestion-slot"]] as const) {
      const option = quote.locator(`[data-dependency="${key}"]`);
      if (!(await option.isVisible())) await quote.locator("[data-rail-toggle]").click();
      await option.click();
      await expect(quote.locator(marker)).toBeVisible();
      if (key === "production") {
        const drawing = quote.getByRole("img", { name: /Four 12 inch cuts/ });
        await expect(drawing).toBeVisible();
        await expect(drawing.locator('[data-strip-width="12"]')).toHaveCount(4);
        await expect(quote.getByText("1″ (2 × 0.5″)")).toBeVisible();
        await expect(quote.getByRole("table", { name: "Cuts for North Shore Fabrication" })).toContainText("20,000");
      }
      if (key === "supplier") {
        const lots = quote.getByRole("listitem");
        await expect(lots).toHaveCount(2);
        const widths = await lots.first().locator(":scope > span:not(.lot-status)").evaluateAll(
          cells => cells.map(cell => cell.getBoundingClientRect().width)
        );
        expect(widths).toHaveLength(5);
        expect(Math.min(...widths)).toBeGreaterThan(72);
      }
      await quote.getByRole("button", { name: "Return to QT-00031" }).click();
      await expect(price).toHaveValue("0.55");
      await expect(quote.locator("details")).toHaveAttribute("open", "");
      await expect(quote.locator(".rfq-evidence")).toContainText("Landed cost");
      await expect(quote.locator("[data-rfq-total]")).toContainText("$11,000.00");
    }
    await reply.click();
    await expect(page.getByRole("dialog")).toContainText("$11,000.00");
    await expect(page.getByRole("dialog")).not.toContainText("Landed cost");
    await page.keyboard.press("Escape");
    await expect(reply).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
