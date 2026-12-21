# Foundations: report


## 1. Decisions

| Decision | What the kit does now (file) |
|---|---|
| colors-red-amber (decided) | `warn` (amber) = you may go past it; `danger` (red) = a hard stop. The meanings are written in `src/lib/tone.ts` and on the Colors page. |
| colors-green | `success` means only a passed check or a match. Stated in `tone.ts`, the manifest row and the Colors page. Finished statuses read as plain words (left to the status pieces). |
| colors-blue | `info` has no meaning now. In `tone.ts`, info renders like neutral (`text-fg-2`, neutral soft, `bg-paper-6` dot) and is marked deprecated. The tokens stay. The lint bans `bg/text/border/ring-info*` and `tone="info"` / `tone: "info"`. |
| colors-plum | New `toll` tone: tokens `--ls-toll` #613B5B (ERP violet-700), plus `-soft` (violet-50), `-line` (violet-200) and `-solid`. Utilities: `text-toll`, `bg-toll-soft`, `border-toll-line`, `bg-toll`. Added to `TONES` and to every tone map. |
| colors-hot | `danger` is the one exception to "red = hard stop". `bg-danger` reads `--ls-danger-solid`, which stays #B3311F in dark (as ERP solid fills do), so a filled HOT tag keeps white words. The Colors page shows a HOT tag with a flame icon. |
| colors-late | Only the date turns `text-warn`. Shown on the Colors "In use" example; the components belong to the tables and status areas. |
| colors-paused | Amber words (`toneText.warn`). Shown in the tone code sample. |
| colors-orange | New tokens: `text-link` / `hover:text-link-hover`, `ring-focus` / `border-focus`, `bg-attention` / `text-attention-fg`. All are flame; in dark they use the ERP's dark flame. `caret-color` is now orange (`base.css`). |
| frame-color-family (nopick) | One name per job in `tokens.css`, built in three layers: palette, semantic, the rest. Legacy names (`ls-*`, `kpi-*`, `steel-grey`, shadcn HSL) stay as aliases. |
| frame-area-tint | New tokens `--ls-area-{overview,sales,production,materials,logistics,finance,system}`. Utilities: `bg-area-<name>` (the menu dot) and `bg-area-<name>-band`. The lint bans `bg-paint-*` in kit code. |
| frame-a-header-area-tint | `bg-area-<name>-band` = `color-mix(... 13%, transparent)`: one strength for every area. Defined in the preset and in v4. |
| frame-hex-color (nopick) | Already banned by the lint (raw hex in a class). Nothing more to do. |
| frame-muted-text-color | `fg-2` = ink-3 #555 (dark #B9B3AC). `fg-3` = ink-4 #737373 (dark #9E978F). `ink-5` corrected to the ERP's #737373 (it was #828282). |
| frame-font-size | Exactly eight sizes plus a title size: `text-2xs` 11, `xs` 12, `label` 13, `sm` 14, `base` 16, `lg` 18, `2xl` 24, `3xl` 28, and `text-title-wide` 38. Each has a line height (tokens, preset `fontSize`, v4 `--text-*`). The lint bans `text-md`, `text-xl`, `text-4xl`–`9xl` and `text-[Npx]`. |
| frame-font-weight | The lint bans `font-bold`, `font-extrabold`, `font-black`, `font-light`, `font-extralight` and `font-thin`. The Typography page shows the three weights and their jobs. |
| frame-numeric-font | `base.css` already gives tables and `[data-numeric]` tabular-nums; comment added. The Typography page has a numbers table. |
| frame-radius | `--ls-radius-lg` is 8px (was 10). `xl` is an 8px alias. The lint bans `rounded(-side)-xl`. Shape page updated. |
| frame-shadow | `--ls-shadow-1/2/3` use the ERP values, with darker values under dark. |
| frame-border (nopick) | `line` = paper-4 beige. `line-strong` = the ERP text-box outline (ink at 15% on the card: #DDDDDD, dark #403D3C). New `line-hover` (ink at 25%). Each tone also has a `-line`. |
| frame-icon-size | 14/16/20/24px (`size-3.5/4/5/6`, stock Tailwind). Shown on the Shape page. |
| frame-e-icon-stroke (decided) | Nothing to build: Lucide's default 2px. Noted on the Shape page. |
| frame-icon-color (nopick) | An icon takes the color of the words beside it. Noted on the Shape page; nothing to build. |
| frame-number-format | New `src/lib/format.ts` with `formatMoney(n, { whole })`, `formatUnitPrice(n, "lb" or "cwt")`, `formatNumber`, `formatPercent` (one decimal) and `EMPTY`, with tests in `format.test.ts`. New Formats foundations page. |
| frame-date-format | `formatDate` → "Dec 22, 2026". `formatDateTime` → "Dec 22, 6:02 AM" (no year; nbsp so it never wraps inside the date or the time, as in the ERP). Also `formatTime`, all with an optional `timeZone`. `lib/date.ts` now re-exports them. Behavior change: DataTable and Timeline datetimes lose the year. |
| frame-unit-format | `formatSpec({gauge,width,length,product,grade,finish})` → `0.0598 × 48" HDG`. Also `formatWidth` (as entered, straight mark) and `formatGauge` (`0.0598"`). |
| frame-e-weight-unit | `formatWeight` → "12,345 lbs". |
| frame-empty-value | New `EmptyValue` (a dash in `text-fg-3`, sr-only "No value") and `OrEmpty` in `src/primitives/empty-value/`, with test and entry. Exported from `_erp-foundations.ts`; manifest row at the end of Primitives. |
| rule-kit-home | Not a kit change: it is the reason for this work (a PR to the kit, then ERP pages move onto it). |
| rule-chosen-color | `accent` = ink: black in light, warm paper in dark. `accent-fg` = paper, `accent-hover` = ink-2. `accent-soft` is new: ink at 6% (#F1EEED / dark #312F2D). Native `accent-color` follows. `::selection` moved to flame-6, so selection does not turn gray. |
| rule-floor | New tokens `h-control-floor` 48px and `h-control-floor-lg` 56px. In v3 they are in `spacing`, so `h-`, `w-`, `size-` and `min-h-` match v4. Shown on the Spacing page. The `size="floor"` variants belong to each control's owner. |
| rule-dark | Dark palette in `tokens.css` under `@media screen { html.dark, .dark, [data-theme="dark"] }`; `.ls-light` / `.light` inside dark goes back to light. Semantic tokens are declared again at every theme boundary, so a `.dark` subtree flips too. Shadows and shadcn HSL vars flip as well. The lint bans `dark:` in kit code. Every foundations page was checked in both themes. |
| tables-cell-empty-value (merge) | Same as frame-empty-value: `EmptyValue`. |
| tables-cell-money (merge) | Same as frame-number-format: `formatMoney` and `formatUnitPrice`. |
| tables-cell-weight (merge) | Same as frame-e-weight-unit: `formatWeight`. |
| tables-cell-date (merge) | Same as frame-date-format: `formatDate` and `formatDateTime`. |

Other files I changed:
- `tailwind.preset.ts` and `theme.v4.css` mirror each other name for name. I checked every contract class by compiling it with v4.
- `scripts/lint-classes.mjs` now also accepts single files and has a `LINE_RULES` list for props.
- `max-w-page` is now 1680px, the ERP main width (it was 1280). `max-w-record` 1024px is new.
- `tone.ts` has a new `toneBorder` map. `toneSolid.neutral` is now `bg-surface-inverse` (it was `bg-ink`, which is invisible in dark).

## 2. Contract lines for KIT.md

- Colors are semantic tokens only. `surface` is the page, `surface-card` the white card, `surface-2/3` beige, `line` the hairline, `line-strong` the text-box outline.
- Text has three levels: `fg` (read first), `fg-2` (words you still read, statuses), `fg-3` (labels, headings, hints, times, the empty dash).
- Chosen = black: `bg-accent text-accent-fg` for the main button and anything picked. `accent-soft` for a chosen row.
- Orange has three jobs only: `text-link` (links), `ring-focus`/`border-focus` (the box you type in), `bg-attention text-attention-fg` (counts waiting for you).
- Tones:
  - `success` = a passed check or a match only.
  - `warn` = may go past or override.
  - `danger` = hard stop, plus HOT.
  - `toll` = the TOLL tag only.
  - `info` has no meaning and must not be used.
  - Statuses are plain `neutral` words.
- `bg-<tone>` is the solid fill and keeps its light color in dark. `text-<tone>` lightens in dark. Use `bg-<tone>-soft` with `border-<tone>-line` for tinted boxes.
- Area color only as `bg-area-<name>-band` (the header band, 13%) and `bg-area-<name>` (the menu dot).
- Type: `text-2xs|xs|label|sm|base|lg|2xl|3xl` (+ `text-title-wide`); no other size. Weights `font-normal|medium|semibold`; never bold. Numbers `tabular-nums`.
- Corners: `rounded-sm` tags/checkboxes, `rounded-md` buttons/text boxes, `rounded-lg` every box/pop-up/menu/header band, `rounded-full` counts/dots. Never `rounded-xl`.
- Depth: `shadow-ls-1` boxes/buttons, `shadow-ls-2` menus/popovers, `shadow-ls-3` pop-ups.
- Icons: `size-3.5|4|5|6`, Lucide at its default stroke, in the color of the words beside them.
- Control heights: `h-control-sm` 32 (tables), `h-control` 36 (desk), `h-control-lg` 40, `h-control-floor` 48, `h-control-floor-lg` 56.
- Widths: `max-w-page` 1680 (lists run full width), `max-w-record` 1024 (record and form pages, centered).
- Every value is written through `lib/format`. A missing value is `<EmptyValue/>` (or `EMPTY` in plain strings).
- Dark mode works only through tokens (`html.dark` / `.dark`); no `dark:` variants in kit code.
- Old KIT.md rules this replaces: "radius xl for sheets and dialogs" and "page content maxes at 1280px".

## 3. Not settled / for other areas

- **Adding `toll` to `Tone` breaks the type check of `badge.entry.tsx` (status area).** Its tone-label map needs a `toll` key, and `badge.tsx`'s `toneOutline` map will too, if it still lists tones.
- **`detail-panel.test.tsx` asserts `.bg-info` on an info Timeline dot.** Info now renders as a neutral dot (`bg-paper-6`). The page or tables owner should update the test.
- The `tone: "info"` example in `detail-panel.entry.tsx` and the `tone="info"` uses in `badge.entry.tsx` now fail the lint. That is intended.
- Other lint failures that predate this work, left to their owners:
  - `rounded-xl` in dialog, sheet, command-menu and form.entry.
  - `text-[10px]`/`text-[11px]` in avatar and badge.
  - `text-xl` in tabs.entry.
- **Focus look is open.** The ERP's input focus is `border-flame/60` plus a 3px `ring-flame/15`. I did not add a "focus-soft" token; the fields area may want one, or can use `ring-focus/15`, which the lint only warns on.
- `line-strong` changed from #C2C2C2 to the ERP's ink-15% #DDDDDD. Checkbox outlines using it may look lighter; the checkbox owner should check theirs.
- The catalog has no light/dark toggle (Catalog.tsx is not mine). I checked dark by adding `class="dark"` to `<html>`.
- No packages needed.
