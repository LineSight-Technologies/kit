import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * A Next.js server page registers its own statuses at import and draws StatusBadge on the server (Carbon's
 * account and ticket pages). That only works while status.tsx is not "use client" and calls no hook: a
 * function exported from a client file cannot be called on the server, and a client StatusText would read
 * the browser's status map, which never saw the server's registrations.
 */
// Vitest runs from the package root.
const src = readFileSync(resolve(process.cwd(), "src/primitives/badge/status.tsx"), "utf8");

describe("status.tsx stays usable from a server page", () => {
  it("is not marked use client", () => {
    expect(src).not.toMatch(/^\s*["']use client["']/);
  });

  it("calls no hook", () => {
    expect(src).not.toMatch(/\buse[A-Z]\w*\(/);
  });
});
