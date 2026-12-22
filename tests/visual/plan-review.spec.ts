import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`plan-review at ${width}px keeps previews, edits and confirmations separate`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#plan-review");
    const schedule = page.locator('[data-stage="Scheduling"]');
    const run = schedule.getByLabel("Run time");
    await run.fill("0");
    await expect(schedule.locator(".schedule-confirm")).toBeDisabled();
    await run.press("Escape");
    await expect(run).toHaveValue("75");
    await schedule.getByRole("button", { name: "Rush / hot order" }).click();
    await expect(schedule.locator(".proposed")).toContainText("7:00 AM");
    await expect(schedule.locator(".shifted")).toContainText("Was 7:00 AM");
    await schedule.getByRole("button", { name: "Review 1 move" }).click();
    await expect(page.getByRole("dialog")).toContainText("WO-07003");
    await page.keyboard.press("Escape");
    await schedule.locator(".schedule-confirm").click();
    await expect(page.getByRole("dialog")).toContainText("WO-07003 moves");
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(schedule.getByRole("button", { name: "Rush / hot order" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-stage="Production"] [data-review-issue="warning"]')).toHaveText(/Warning/);
    await run.fill("120");
    await expect(schedule.locator('[data-review-issue="error"]')).toHaveText(/Error/);
    await expect(schedule.locator(".schedule-confirm")).toBeDisabled();
    await run.fill("75");
    await expect(schedule.locator("[data-review-issue]")).toHaveCount(0);
    const actions = page.locator('[data-stage="Production"] [data-plan-actions]');
    await expect(actions).toHaveCount(2);
    for (const action of [actions.first(), actions.last()]) {
      await action.getByRole("button", { name: "Approve work order" }).click();
      await expect(page.getByRole("dialog")).toContainText("MC-4458");
      await page.getByRole("button", { name: "Cancel" }).click();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

for (const width of [1024, 1280, 1440]) {
  test(`related-decisions keeps the order, email and list alongside each other at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#related-decisions");
    const workspace = page.locator('[data-stage="Purchasing and Sales"]');
    const rail = workspace.getByRole("complementary", { name: "Related Decisions" });
    await rail.getByRole("button", { name: /Sales order/ }).click();
    const order = workspace.locator('[data-source-layout="order"] .ls-review-body');
    const email = workspace.getByRole("heading", { name: "Email thread" }).locator("xpath=ancestor::section[1]");
    await expect(email).toBeVisible();
    await workspace.getByRole("button", { name: "Edit line 1" }).click();
    const [a, b, c] = await Promise.all([order.boundingBox(), email.boundingBox(), rail.boundingBox()]);
    expect(a!.x + a!.width).toBeLessThanOrEqual(b!.x);
    expect(b!.x + b!.width).toBeLessThanOrEqual(c!.x);
    expect(Math.abs(a!.y - b!.y)).toBeLessThan(2);
    expect(c!.x + c!.width).toBeLessThanOrEqual(width);
    await workspace.getByRole("button", { name: "Hide related decisions" }).click();
    await expect(rail).toBeHidden();
    await workspace.getByRole("button", { name: /^Related Decisions/ }).click();
    await expect(rail).toBeVisible();
    await expect(workspace.getByLabel("Part number")).toBeVisible();
  });
}
