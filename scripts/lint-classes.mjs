#!/usr/bin/env node
/**
 * Tailwind v3 ↔ v4 compatibility lint for kit components.
 * Kit source is compiled by each consumer's own Tailwind (v3 in the platform/ERP/catalog, v4 in Carbon),
 * so every class must mean the same thing in both. This bans the ones that do not, plus the design rules
 * the kit exists to enforce (no stock hues, no raw hex, no progress bars).
 *
 * Usage: node scripts/lint-classes.mjs [dir-or-file...]   (default: src)
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const RULES = [
  // v3/v4 divergence
  { re: /(?<![\w-])shadow(?:-(?:sm|md|lg|xl|2xl|inner|none))?(?![\w-])/g, msg: "bare shadow scale differs between v3 and v4 — use shadow-ls-1|2|3|flame" },
  { re: /(?<![\w-])rounded(?:-(?:[tblr]|[tb][lr]|[se]|ss|se|es|ee))?(?![\w-])/g, msg: "bare `rounded` differs between v3 and v4 — give a size: rounded-sm|md|lg|xl|full" },
  { re: /(?<![\w-])rounded(?:-(?:[tblr]|[tb][lr]|[se]|ss|se|es|ee))?-(?:none|xs|2xl|3xl|4xl)(?![\w-])/g, msg: "un-themed radius — use rounded-sm|md|lg|full" },
  { re: /(?<![\w-])(?:space|divide)-[xy](?:-[\w.]+)?(?![\w-])/g, msg: "space-*/divide-* selectors changed in v4 — use gap and explicit borders" },
  { re: /(?<![\w-])(?:bg|text|border|ring|placeholder)-opacity-\d+/g, msg: "*-opacity-* utilities were removed in v4" },
  { re: /(?<![\w-])flex-(?:shrink|grow)(?:-\d+)?(?![\w-])/g, msg: "use shrink-*/grow-*" },
  { re: /(?<![\w-])ring(?![\w-])/g, msg: "bare `ring` width differs (3px v3, 1px v4) — use ring-1|2 with an explicit colour" },
  { re: /(?<![\w-])(?:blur|drop-shadow|backdrop-blur)(?:-(?:sm|md|lg|xl|2xl|3xl))?(?![\w-])/g, msg: "blur/drop-shadow scale renamed in v4 — use an arbitrary value, e.g. blur-[4px]" },
  { re: /(?<![\w-])(?:inset-shadow|text-shadow|inset-ring)-/g, msg: "v4-only utility" },
  // [@container(...)] is a CSS query in both versions, unlike the container utility.
  { re: /(?<![\w-])(?<!\[@)container(?![\w-])/g, msg: "`container` differs — use max-w-page mx-auto" },
  { re: /(?<![\w-])!(?=[a-z])/g, msg: "important modifier position changed in v4 — restructure instead" },
  { re: /(?<![\w-])\*\*?:/g, msg: "`*:`/`**:` variants are v4-only" },
  { re: /(?<![\w-])(?:first|last|odd|even):(?:[a-z-]+):/g, msg: "stacked variants apply in the opposite order in v4" },
  { re: /theme\(/g, msg: "theme() is not available in v4 — use var(--ls-*)" },
  { re: /\[--[\w-]+\]/g, msg: "`[--var]` shorthand changed in v4 — write [var(--x)]" },
  { re: /(?<![\w-])animate-(?:in|out|spin|ping|pulse|bounce)(?![\w-])/g, msg: "plugin/default animations — use animate-ls-*" },
  { re: /(?<![\w-])(?:fade|zoom|slide)-(?:in|out)-/g, msg: "tailwindcss-animate classes — use animate-ls-*" },
  { re: /(?<![\w-])(?:bg|text|border|ring|from|to|via|fill|stroke|outline|decoration|accent|caret|shadow)-(?:surface|line|fg|accent|link|focus|attention|success|warn|danger|info|toll|neutral|area|ink|paper|flame|ember)(?:-[\w]+)?\/\d+/g, msg: "prefer the -soft tint over an opacity modifier on a token colour", warnOnly: true },
  { re: /(?<![\w-])(?:sm|md|lg|xl|2xl):hover:/g, msg: "responsive+hover stacking reads differently in v4 — split the classes" },
  { re: /(?<![\w-])duration-[123](?![\w-])/g, msg: "duration-1|2|3 only exist in the v3 preset — use duration-150|200|300" },
  // design rules
  { re: /(?<![\w-])(?:bg|text|border|ring|from|to|via|fill|stroke|outline|decoration|divide|placeholder|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}(?![\w-])/g, msg: "stock Tailwind hue — use a semantic token (surface/line/fg/accent/status)" },
  { re: /(?<![\w-])(?:bg|text|border|ring|from|to|via|fill|stroke|outline|shadow)-\[#[0-9a-fA-F]{3,8}\]/g, msg: "raw hex in a class — add a token" },
  { re: /(?<![\w-])(?:bg|text|border)-(?:white|black)(?![\w-])/g, msg: "white/black are not brand colours — use surface/fg/ink/paper" },
  { re: /<progress\b/g, msg: "progress bars are banned in LineSight UI" },
  { re: /role=["']progressbar["']/g, msg: "progress bars are banned in LineSight UI" },
  { re: /(?<![\w-])font-(?:serif|mono)(?![\w-])/g, msg: "no serif; monospace only for code/measurements via font-mono in app code, not kit chrome", warnOnly: true },
  // Dec 20 picks: the foundations contract
  { re: /(?<![\w-])font-(?:bold|extrabold|black|light|extralight|thin)(?![\w-])/g, msg: "three weights only: font-normal | font-medium | font-semibold" },
  { re: /(?<![\w-])rounded(?:-(?:[tblr]|[tb][lr]|[se]|ss|se|es|ee))?-xl(?![\w-])/g, msg: "rounded-xl is a legacy alias for 8px — write rounded-lg" },
  { re: /(?<![\w-])text-(?:md|xl|[4-9]xl)(?![\w-])/g, msg: "eight type sizes only: text-2xs|xs|label|sm|base|lg|2xl|3xl (and text-title-wide)" },
  { re: /(?<![\w-])text-\[\d[\d.]*(?:px|rem|em)\]/g, msg: "arbitrary type size — use one of the eight: text-2xs|xs|label|sm|base|lg|2xl|3xl" },
  { re: /(?<![\w-])(?:bg|text|border|ring|fill|stroke|outline|decoration)-info(?:-soft|-line)?(?![\w-])/g, msg: "blue (info) carries no meaning any more — plain words in text-fg-2, or a real tone" },
  { re: /(?<![\w-])(?:bg|text|border|ring)-paint-[a-z]+/g, msg: "area paint is bg-area-<name> (menu dot) or bg-area-<name>-band (header band) only" },
  { re: /(?<![\w-])dark:/g, msg: "no dark: variants in kit code — dark mode comes through the tokens" },
];

/** Rules read against the whole line, for props rather than class strings. */
export const LINE_RULES = [
  { re: /\btone\s*[=:]\s*\{?\s*["'`]info["'`]/g, msg: "the info tone carries no meaning any more — use neutral, or a real tone" },
];

/** Lint one file's text. Returns findings; `warnOnly` findings do not fail. */
export function lintText(text, file = "") {
  const findings = [];
  text.split("\n").forEach((line, i) => {
    if (/lint-classes-ignore/.test(line)) return;
    for (const rule of LINE_RULES) {
      rule.re.lastIndex = 0;
      const m = rule.re.exec(line);
      if (m) findings.push({ file, line: i + 1, match: m[0], msg: rule.msg, warnOnly: !!rule.warnOnly });
    }
    const strings = line.match(/(["'`])(?:(?!\1)[^\\]|\\.)*\1/g);
    if (!strings) return;
    for (const s of strings) {
      for (const rule of RULES) {
        rule.re.lastIndex = 0;
        const m = rule.re.exec(s);
        if (m) findings.push({ file, line: i + 1, match: m[0], msg: rule.msg, warnOnly: !!rule.warnOnly });
      }
    }
  });
  return findings;
}

const SKIP_DIRS = new Set(["node_modules", "dist", "__snapshots__"]);
const EXT = /\.(tsx|ts|css)$/;

function* walk(dir) {
  if (!statSync(dir).isDirectory()) {
    if (EXT.test(dir)) yield dir;
    return;
  }
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (EXT.test(name) && !/\.test\.tsx?$/.test(name)) yield p;
  }
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isCli) {
  const roots = process.argv.slice(2).length ? process.argv.slice(2) : ["src"];
  let errors = 0;
  let warnings = 0;
  for (const root of roots) {
    for (const file of walk(root)) {
      // tokens files legitimately contain hex and v4-only syntax; the manifest is prose
      if (/src[\\/]tokens[\\/]/.test(file) || /manifest\.ts$/.test(file)) continue;
      for (const f of lintText(readFileSync(file, "utf8"), relative(process.cwd(), file))) {
        console.log(`${f.file}:${f.line}: ${f.warnOnly ? "warn" : "error"}: \`${f.match}\` — ${f.msg}`);
        if (f.warnOnly) warnings++;
        else errors++;
      }
    }
  }
  if (errors) {
    console.error(`\nlint-classes: ${errors} error(s), ${warnings} warning(s)`);
    process.exit(1);
  } else {
    console.log(`lint-classes: clean (${warnings} warning(s))`);
  }
}
