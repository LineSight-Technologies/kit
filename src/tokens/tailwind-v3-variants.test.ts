import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { kitAria } from "./tailwind.preset";

/**
 * Kit classes compile under Tailwind v3 (the platform, the ERP) and v4 (Carbon, this catalog). v4 has an
 * `aria-<anything>:` variant for every ARIA attribute; v3 builds in only the ones below. A kit class using any
 * other one (`aria-invalid:border-danger`) generated no CSS in a v3 app until the preset declared it, and
 * nothing here could see that, because the catalog builds with v4.
 */
const V3_BUILT_IN = ["busy", "checked", "disabled", "expanded", "hidden", "pressed", "readonly", "required", "selected"];

function sources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) sources(p, out);
    else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

describe("Tailwind v3 preset", () => {
  it("declares every aria-* variant the kit uses that v3 does not build in", () => {
    const used = new Set<string>();
    for (const file of sources(resolve(process.cwd(), "src"))) {
      for (const m of readFileSync(file, "utf8").matchAll(/(?<![\w-])(?:group-|peer-)?aria-([a-z]+)(?:\/[\w-]+)?:/g)) used.add(m[1]!);
    }
    expect(used.has("invalid")).toBe(true);
    const missing = [...used].filter((name) => !V3_BUILT_IN.includes(name) && !(name in kitAria));
    expect(missing).toEqual([]);
  });

  it("aria-invalid matches the attribute the kit's controls set", () => {
    expect(kitAria.invalid).toBe('invalid="true"');
  });
});
