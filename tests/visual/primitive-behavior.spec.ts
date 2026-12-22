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

test("a dropdown or picker opened inside a pop-up is drawn above it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#dialog?bare");
  await page.getByRole("button", { name: "Book a carrier" }).click();
  const dialog = page.getByRole("dialog", { name: "Book a carrier" });
  await expect(dialog).toBeVisible();

  // Read before a list opens: an open Select hides everything else from the accessibility tree.
  const dialogLayer = await dialog.evaluate((el) => {
    let node: HTMLElement | null = el as HTMLElement;
    while (node && getComputedStyle(node).zIndex === "auto") node = node.parentElement;
    return Number(node ? getComputedStyle(node).zIndex : 0);
  });
  expect(dialogLayer).toBeGreaterThan(0);
  const onTop = (text: string) =>
    page.evaluate((t) => {
      const option = Array.from(document.querySelectorAll<HTMLElement>("[role=option]")).find((o) => o.textContent?.includes(t));
      if (!option) return "missing";
      const r = option.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return hit && option.contains(hit) ? "top" : `under ${hit?.tagName ?? "nothing"}`;
    }, text);

  // The dropdown (Radix Select).
  await dialog.getByRole("combobox", { name: "Trailer" }).click();
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  const listLayer = await listbox.evaluate((el) => {
    const wrapper = el.closest("[data-radix-popper-content-wrapper]") ?? el;
    return Number(getComputedStyle(wrapper).zIndex);
  });
  expect(listLayer).toBeGreaterThan(dialogLayer);
  // Wait for the list to be placed (it starts off screen until it is measured).
  await expect(page.getByRole("option", { name: "Step deck" })).toBeInViewport();
  expect(await onTop("Step deck")).toBe("top");
  await page.getByRole("option", { name: "Step deck" }).click();
  await expect(dialog.getByRole("combobox", { name: "Trailer" })).toHaveText(/Step deck/);
  await expect(dialog).toBeVisible();

  // The search picker (Combobox on a Popover): drawn on top, and its search line keeps focus inside the
  // pop-up, so typing searches.
  await dialog.getByRole("combobox", { name: "Carrier" }).click();
  await expect(page.getByRole("option", { name: /Two Rivers Trucking/ })).toBeInViewport();
  expect(await onTop("Two Rivers Trucking")).toBe("top");
  const search = page.getByPlaceholder("Search…");
  await expect(search).toBeFocused();
  await page.keyboard.type("iron");
  await expect(search).toHaveValue("iron");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(dialog.getByRole("combobox", { name: "Carrier" })).toHaveText(/Ironwood Haulers/);
  await expect(dialog).toBeVisible();
});

test("an invalid text box has the red outline", async ({ page }) => {
  await page.goto("/#input?bare");
  const box = page.getByRole("spinbutton", { name: "Gauge (in)", description: /Enter the gauge/ });
  await expect(box).toHaveAttribute("aria-invalid", "true");
  await expect(box).toHaveCSS("border-top-color", "rgb(179, 49, 31)");
  const fine = page.getByLabel("Sales order");
  await expect(fine).not.toHaveCSS("border-top-color", "rgb(179, 49, 31)");
});
