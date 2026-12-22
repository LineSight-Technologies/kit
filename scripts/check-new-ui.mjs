#!/usr/bin/env node
/**
 * Compare JSX constructs, not changed lines. A label edit, prettier pass or a
 * renamed page must not turn an old control into a migration requirement.
 * Run in the consumer with its installed TypeScript. No source is executed.
 */
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const require = createRequire(import.meta.url);
const ts = require(require.resolve("typescript", { paths: [process.cwd(), fileURLToPath(new URL(".", import.meta.url))] }));

const tags = new Map([
  ["button", "Button or IconButton"],
  ["table", "Table for lines or DataTable inside RecordList (toolbarActions and rowActions) for searchable records"],
  ["textarea", "Textarea"],
  ["select", "Select or Combobox"],
  ["dialog", "Dialog or ConfirmDialog"],
  ["h1", "PageHeader or the header slot in RecordList, RecordDetail or RecordForm"],
]);
const inputTypes = new Map([
  ["checkbox", "Checkbox"], ["radio", "RadioGroup"], ["range", "Slider"],
  ["file", "FileButton"], ["password", "PasswordInput"],
  ["button", "Button"], ["submit", "Button"], ["reset", "Button"],
]);
const roles = new Map([
  ["dialog", "Dialog"], ["alertdialog", "ConfirmDialog"], ["button", "Button"],
  ["switch", "Switch"], ["checkbox", "Checkbox"], ["tablist", "Tabs"],
]);
const stock = /\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:[1-9]00|50|950)\b|\[#[0-9a-f]{3,8}\]/i;
const legacy = /(?:^|\/)components\/ui(?:\/|\.[jt]sx?$|$)|^@radix-ui\/react-(?:alert-dialog|avatar|checkbox|dialog|dropdown-menu|label|popover|radio-group|select|separator|switch|tabs|toast|tooltip)$/;

function literal(node) {
  if (node && ts.isJsxExpression(node)) node = node.expression;
  return node && ts.isStringLiteralLike(node) ? node.text : "";
}

function inspect(file, text) {
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const imports = new Set();
  for (const item of src.statements) {
    if (!ts.isImportDeclaration(item)) continue;
    const spec = literal(item.moduleSpecifier);
    const path = spec.startsWith(".") ? resolve(dirname(file), spec).split(sep).join("/") : spec;
    if (!legacy.test(path)) continue;
    const clause = item.importClause;
    if (!clause || clause.isTypeOnly) continue;
    if (clause.name) imports.add(clause.name.text);
    const bindings = clause.namedBindings;
    if (bindings && ts.isNamespaceImport(bindings)) imports.add(bindings.name.text);
    if (bindings && ts.isNamedImports(bindings)) {
      for (const binding of bindings.elements) if (!binding.isTypeOnly) imports.add(binding.name.text);
    }
  }

  const elements = [];
  function visit(node, owner) {
    if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isVariableDeclaration(node)) &&
        node.name && ts.isIdentifier(node.name) && /^[A-Z]/.test(node.name.text)) {
      owner = node.name.text;
    }

    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(src);
      const attrs = new Map();
      for (const prop of node.attributes.properties) {
        if (ts.isJsxAttribute(prop)) attrs.set(prop.name.getText(src), prop.initializer);
      }
      const attr = (key) => literal(attrs.get(key));
      const classes = attr("className");
      const type = attr("type").toLowerCase();
      const role = attr("role");
      const native = /^[a-z]/.test(tag);
      const oldImport = imports.has(tag.split(".")[0]);
      let kind = tag;
      let use = tags.get(tag);
      if (tag === "input" && type === "hidden") return;
      if (tag === "input") {
        use = inputTypes.get(type) ?? "Input";
      } else if (oldImport) {
        kind = "legacy:" + tag;
        use = "the matching component from @linesight/kit instead of the legacy or underlying primitive";
      } else if (!use && native && roles.has(role)) {
        kind = "role:" + role;
        use = roles.get(role);
      } else if (!use && native && /\bfixed\b/.test(classes) && /\binset-0\b/.test(classes)) {
        kind = "overlay";
        use = "Dialog or Sheet for an overlay";
      }

      // Retain plain elements to recognize an existing container whose classes change.
      if (!use && stock.test(classes)) use = "the kit's semantic color tokens";
      const { line, character } = src.getLineAndCharacterOfPosition(node.getStart(src));
      const element = ts.isJsxOpeningElement(node) ? node.parent : node;
      elements.push({
        owner, kind, tag, use, line: line + 1, column: character + 1,
        identity: ["key", "id", "name", "data-testid", "onClick", "aria-label"]
          .map((key) => attrs.get(key)?.getText(src)).find(Boolean),
        opening: node.getText(src).replace(/\s+/g, " "),
        // Avoid copying a whole page for every wrapper.
        whole: element.end - element.pos <= 1024 ? element.getText(src).replace(/\s+/g, " ") : undefined,
      });
    }
    ts.forEachChild(node, (child) => visit(child, owner));
  }
  visit(src, "");
  return elements;
}

// A zero-length side of a Git hunk points to the preceding line. Keep
// exact line correspondences outside hunks, including after pure deletions.
function retainedLines(patch, after) {
  const lines = new Map();
  if (!patch) return lines;
  let previous = 1;
  let current = 1;
  function keepThrough(last) {
    while (current <= last) lines.set(current++, previous++);
  }
  const headers = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm;
  for (const [, from, removed = "1", to, added = "1"] of patch.matchAll(headers)) {
    keepThrough(Number(to) - (added === "0" ? 0 : 1));
    previous = Number(from) + Math.max(1, Number(removed));
    current = Number(to) + Math.max(1, Number(added));
  }
  keepThrough(after.split("\n").length);
  return lines;
}

// Reserve existing JSX locations before matching edits and moves. A new card
// can have the same opening as an old sibling, and old controls can stay in
// place while their owner changes. Each occurrence may be matched only once.
export function additions(file, before, after, patch = "") {
  const old = inspect(file, before);
  const next = inspect(file, after);
  const used = new Set();
  if (patch) {
    const retained = retainedLines(patch, after);
    const positions = new Map(old.map((e) => [e.line + ":" + e.column, e]));
    for (const e of next) {
      const original = positions.get(retained.get(e.line) + ":" + e.column);
      if (original && original.kind === e.kind) {
        used.add(original);
        used.add(e);
      }
    }
  }
  for (const key of [
    (e) => [e.owner, e.kind, e.whole ?? e.opening],
    (e) => [e.owner, e.kind, e.opening],
    (e) => e.identity && [e.owner, e.kind, e.identity, "identity"],
    (e) => [e.owner, e.kind],
    (e) => e.whole && [e.kind, e.whole], // a moved or renamed component
  ]) {
    const available = new Map();
    for (const e of old) {
      if (used.has(e)) continue;
      const id = JSON.stringify(key(e));
      if (!id) continue;
      if (!available.has(id)) available.set(id, []);
      available.get(id).push(e);
    }
    for (const e of next) {
      if (used.has(e)) continue;
      const previous = available.get(JSON.stringify(key(e)))?.pop();
      if (previous) {
        used.add(previous);
        used.add(e);
      }
    }
  }
  return next.filter((e) => !used.has(e) && e.use);
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 32 * 1024 * 1024 });
}

function commit(ref) {
  return git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}").trim();
}

function comparison({ base, head }) {
  if (head && !base) throw new Error("--head requires --base");
  if (base) return [commit(base), head && commit(head)];
  const { GITHUB_ACTIONS, GITHUB_EVENT_NAME, GITHUB_EVENT_PATH, GITHUB_SHA } = process.env;
  if (GITHUB_ACTIONS !== "true") return [commit("HEAD"), undefined];
  // Scheduled and manually dispatched full suites have no proposed UI change.
  if (["schedule", "workflow_dispatch"].includes(GITHUB_EVENT_NAME)) return null;
  if (!["push", "pull_request"].includes(GITHUB_EVENT_NAME)) {
    throw new Error("Set --base explicitly outside push or pull_request runs.");
  }
  const event = JSON.parse(readFileSync(GITHUB_EVENT_PATH, "utf8"));
  // The Actions checkout on a PR is the tested merge. Comparing its first
  // parent to that tree isolates the PR even when the target branch moves.
  const sha = GITHUB_EVENT_NAME === "pull_request" ? event.pull_request.base.sha : event.before;
  if (!/^[0-9a-f]{40}$/.test(sha) || /^0+$/.test(sha)) {
    throw new Error("No prior commit to compare. Supply a known --base instead of scanning the whole app.");
  }
  const checked = commit("HEAD");
  if (checked !== GITHUB_SHA) throw new Error("Expected the GitHub Actions checkout. Set --base and --head for a different range.");
  try {
    commit(sha);
  } catch {
    // Default actions/checkout is shallow. Fetch exactly the event's base.
    git("fetch", "--no-tags", "--depth=1", "origin", sha);
  }
  return [commit(sha), checked];
}

function source(file, roots) {
  return roots.some((root) => file.startsWith(root)) &&
    /\.(?:[cm]?js|jsx|tsx)$/i.test(file) &&
    !/(?:^|\/)(?:node_modules|dist|build|coverage|tests?|__tests__|__mocks__|fixtures|__fixtures__|__generated__|generated|e2e|storybook|stories|packages\/kit)\//i.test(file) &&
    !/\.(?:test|spec|stories|story|fixture|generated|mock|cy)\./i.test(file);
}

function changes(base, head) {
  const range = head ? [base, head] : [base];
  const fields = git("diff", "--name-status", "-z", "--find-renames", "--diff-filter=AMRT", ...range, "--").split("\0");
  const files = [];
  for (let i = 0; fields[i];) {
    const status = fields[i++];
    const old = status.startsWith("R") ? fields[i++] : undefined;
    const file = fields[i++];
    files.push([status === "A" ? undefined : old ?? file, file]);
  }
  if (!head) {
    for (const name of git("ls-files", "--others", "--exclude-standard", "-z").split("\0")) {
      if (name) files.push([undefined, name]);
    }
  }
  return files;
}

function escapeMessage(s) {
  return s.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");
}

function main() {
  const { values, positionals } = parseArgs({
    options: { base: { type: "string" }, head: { type: "string" }, warn: { type: "boolean" } },
    allowPositionals: true,
  });
  const repo = git("rev-parse", "--show-toplevel").trim();
  const roots = (positionals.length ? positionals : ["."]).map((p) => {
    const root = relative(repo, resolve(p)).split(sep).join("/");
    if (root === ".." || root.startsWith("../")) throw new Error("Source paths must be inside the checkout.");
    return root && root + "/";
  });
  process.chdir(repo);
  const revisions = comparison(values);
  if (!revisions) {
    console.log("New UI check skipped. This run has no change range. Supply --base to review a specific range.");
    return;
  }
  const [base, head] = revisions;
  let count = 0;
  let scanned = 0;
  for (const [old, file] of changes(base, head)) {
    if (!source(file, roots)) continue;
    if (!head && !lstatSync(file).isFile()) continue;
    const before = old && source(old, roots) ? git("show", base + ":" + old) : "";
    const after = head ? git("show", head + ":" + file) : readFileSync(file, "utf8");
    if (before === after) continue;
    scanned++;
    const patch = before && after
      ? git("--literal-pathspecs", "diff", "--no-ext-diff", "--no-textconv", "--no-color", "--find-renames",
        "--unified=0", "--inter-hunk-context=0", base, ...(head ? [head] : []), "--", ...new Set([old, file]))
      : "";
    for (const { line, column, tag, use } of additions(file, before, after, patch)) {
      const message = "New <" + tag + ">. Use " + use + ". See the design kit catalog and KIT.md.";
      if (process.env.GITHUB_ACTIONS === "true") {
        const path = escapeMessage(file).replaceAll(":", "%3A").replaceAll(",", "%2C");
        console.log("::" + (values.warn ? "warning" : "error") + " file=" + path + ",line=" + line +
          ",col=" + column + ",title=New UI::" + escapeMessage(message));
      } else {
        console.error(file + ":" + line + ":" + column + " " + message);
      }
      count++;
    }
  }
  const range = base.slice(0, 8) + " to " + (head?.slice(0, 8) ?? "working tree");
  console.log("New UI check (" + range + ") scanned " + scanned + " changed source file" +
    (scanned === 1 ? "" : "s") + " and found " + count + " new use" + (count === 1 ? "" : "s") + " of custom UI.");
  if (count && !values.warn) process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error("New UI check could not compare revisions. " + error.message);
    process.exitCode = 2;
  }
}
