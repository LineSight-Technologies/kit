import assert from "node:assert/strict";
import test from "node:test";
import { lintText } from "./lint-classes.mjs";

test("CSS container queries do not exempt the Tailwind container utility", () => {
  const query = "lg:[@container(max-width:46rem)]:grid-cols-2";
  assert.deepEqual(lintText(`className="${query}"`), []);
  for (const value of ["container", "md:container", "@container", `${query} container`]) {
    const findings = lintText(`className="${value}"`);
    assert.equal(findings.length, 1);
    assert.equal(findings[0].match, "container");
    assert.equal(findings[0].warnOnly, false);
  }
});
