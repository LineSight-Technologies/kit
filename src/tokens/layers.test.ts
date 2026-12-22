import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * The layer order (Dec 21): anything that floats out of a control (menus, dropdown lists, pickers, small
 * panels) sits above the side panel and the pop-up it is often opened from; error messages above an open
 * menu; tooltips above everything.
 */
// Vitest runs from the package root.
const css = readFileSync(resolve(process.cwd(), "src/tokens/tokens.css"), "utf8");
const layer = (name: string) => {
  const m = css.match(new RegExp(`--ls-z-${name}:\\s*(\\d+)`));
  if (!m) throw new Error(`--ls-z-${name} is missing from tokens.css`);
  return Number(m[1]);
};

describe("layer tokens", () => {
  it("run sticky < sheet < dialog < dropdown < toast < tooltip", () => {
    const order = ["sticky", "sheet", "dialog", "dropdown", "toast", "tooltip"].map(layer);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(new Set(order).size).toBe(order.length);
  });

  it("a menu, dropdown or picker opened in a pop-up or side panel is above it", () => {
    expect(layer("dropdown")).toBeGreaterThan(layer("dialog"));
    expect(layer("dropdown")).toBeGreaterThan(layer("sheet"));
    expect(layer("toast")).toBeGreaterThan(layer("dropdown"));
    expect(layer("tooltip")).toBeGreaterThan(layer("toast"));
  });
});
