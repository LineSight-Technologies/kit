# Component conventions (binding for every file under `src/`)

Read `docs/superpowers/specs/2026-10-16-design-kit-design.md` first for the why. This file is the how.

## Files

```
src/<layer>/<id>/<id>.tsx          component(s); named PascalCase exports; displayName set
src/<layer>/<id>/<id>.test.tsx     Vitest + Testing Library
src/<layer>/<id>/<id>.entry.tsx    catalog entry (examples + props)
```
`<layer>` is `primitives` or `patterns`; `<id>` is the manifest id (`src/catalog/manifest.ts`). One folder may
export several related components (e.g. `badge/` exports `Badge`, `StatusBadge`, `registerStatus`).

Do **not** edit `src/index.ts` or `src/catalog/entries.ts` directly (several agents work in parallel). Each
batch owns one barrel, named in its brief, e.g. `src/primitives/_batch-a.ts` and `src/catalog/entries.batch-a.ts`:

```ts
// src/primitives/_batch-a.ts
export * from "./button/button";
// src/catalog/entries.batch-a.ts
import { buttonEntry } from "../primitives/button/button.entry";
export const entries = [buttonEntry];
```

## Styling

- Tailwind classes only, from the compatible subset — run `node scripts/lint-classes.mjs` and keep it clean.
  Colours: `bg-surface|surface-card|surface-2|surface-3|surface-inverse`, `border-line|line-strong`,
  `text-fg|fg-2|fg-3|fg-disabled|fg-inverse`, `bg-accent|accent-hover|accent-soft text-accent-fg` (accent is
  black: the main button and anything chosen), `text-link`, `ring-focus|border-focus`, `bg-attention
  text-attention-fg` (orange: links, the box you type in, counts waiting for you), tones via `src/lib/tone.ts`
  (`success` passed check only · `warn` may go past · `danger` hard stop and HOT · `toll` TOLL only · `neutral`;
  `info` carries no meaning). Area colour only as `bg-area-<name>-band` and `bg-area-<name>`.
  Radius `rounded-sm|md|lg|full` (4 · 6 · 8 · round; never `rounded-xl`). Shadows `shadow-ls-1|2|3`.
  Type sizes `text-2xs|xs|label|sm|base|lg|2xl|3xl|title-wide` only; weights `font-normal|medium|semibold` (never bold).
  Motion `animate-ls-*`, `duration-150|200|300` (v4 has no duration theme, so numeric only), `ease-ls-out|inout`.
  Heights `h-control-sm|control|control-lg|control-floor|control-floor-lg` (32 · 36 · 40 · 48 · 56).
  Z `z-sticky|sheet|dialog|dropdown|toast|tooltip`, bottom to top. Never stock hues, never hex, never `white`/`black`, never `dark:`
  (dark mode comes from the tokens under `html.dark` / `.dark`).
- Focus: `outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface`.
- Disabled: fades to 40% (`disabled:pointer-events-none disabled:opacity-40`, or `data-[disabled]:` for Radix).
- Invalid: `aria-invalid:border-danger aria-invalid:focus-visible:ring-danger`.
- Transitions: `transition-colors duration-150` on interactive surfaces; entrances `animate-ls-scale-in` /
  `animate-ls-slide-in-right`; exits with the matching `-out`. Radix: `data-[state=open]:animate-ls-scale-in data-[state=closed]:animate-ls-scale-out`.
- `className` is merged **last** with `cn()` from `src/lib/cn.ts`. Export `xxxVariants` (cva) and `XxxProps`.
  A new token scale must also be added to `cn.ts`'s class groups, or tailwind-merge drops it.
- Icons: `lucide-react` at its default stroke; `size-3.5` beside small text, `size-4` standard, `size-5` floor
  buttons, `size-6` scanner buttons and above an empty list. An icon takes the colour of the words beside it.
- The class lint scans every string literal, including prose in entries. Avoid the bare words "ring", "shadow", "rounded", "container", "blur" in example titles and code comments inside strings.
- Type: body, rows, record values and form labels `text-sm`; column headings and a record's fact labels
  `text-label text-fg-3`; notes and dates `text-xs`; floor screens `text-base`; page titles are the only `font-display`.
- Numbers, money, weights, dates and steel specs go through `src/lib/format.ts`; an empty value is `<EmptyValue/>`.
- A word the kit draws by itself (a button's default words, an `aria-label`, the gray words around a count) is a
  key in `src/lib/labels.tsx`, read with `useKitLabels()` inside the component, never a string in the component.
  A word next to a number is a function of the number. A prop that takes words wins over the key.
- Statuses are plain words (`StatusBadge`, `StatusText`), never pills. The only chips are `HotTag`, `TollTag`
  and `DeltaChip`; a removable filter is the gray `Badge` pill. No progress bars.
- A gray 12px hint under a field is allowed when it is needed; second lines under values are used sparingly.
  No eyebrows, kickers or decorative counts.
- No success toasts (`notify.error` only); the page shows what an action did (`ResultLine`).
- A record number opens `RecordDialog` ("Open full page"). Pass `returnFocus` when the trigger disappears.
- Lincoln uses `ChatColumn` inside `AppShell`. Use `Sheet` for temporary scheduling panels.
- Floor screens use the desk pieces with `size="floor"` (48px, 16px text, 20px icons) or `floor-lg` (56px).
- Cards are `rounded-lg border border-line bg-surface-card shadow-ls-1`. Never nested.

## API

- `forwardRef` on every component that renders a DOM element (React 18 consumers).
- `asChild` via `@radix-ui/react-slot` on Button, Badge, ListRow, SidebarItem, EntityCard.
- Variants: `variant` and `size` props through `cva`; defaults in `defaultVariants`.
- Compound components for structured things: `Dialog`, `Dialog.Header`, … is **not** used; export flat names
  (`DialogHeader`) like shadcn so autocomplete and grep work.
- Controlled + uncontrolled where Radix offers both. Forms are controlled by the app (React Hook Form); kit
  components accept `value/onChange`, `name`, `id`, `aria-*` and forward the rest.
- Status strings map to tones through `registerStatus()` in `badge/`; patterns call `StatusBadge status="…"`.
- Patterns expose slots as props typed `ReactNode` (`actions`, `leading`, `trailing`, `footer`), never render-prop soup.
- Every component works in Next.js app router: files that use hooks/state start with `"use client";`.

## Tests (`<id>.test.tsx`)

- Renders with defaults; each variant applies its distinguishing class; `className` wins; ref forwards.
- Accessibility: role/name present; keyboard where relevant (Enter/Space/Escape/arrows).
- States: disabled, loading, invalid, empty where applicable.
- Run `npx vitest run src/<layer>/<id>` before handing back. All green.

## Entry (`<id>.entry.tsx`)

```tsx
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
const meta = MANIFEST.find((m) => m.id === "button")!;
export const buttonEntry: KitEntry = {
  ...meta,
  examples: [
    { title: "Variants", render: () => <div className="flex flex-wrap gap-2">…</div>, code: `<Button>Save</Button>` },
    { title: "Sizes", … }, { title: "Loading & disabled", … }, { title: "With icons", … },
  ],
  props: [{ name: "variant", type: "'primary' | …", default: "'primary'", description: "…" }],
};
```
Examples show every variant, every size, every state, and one realistic composition. Realistic copy from the
steel domain (coils, orders, slitters, customers, work orders) — no lorem ipsum, no real company names.

## Hand-back

Report: files created, components + variants, anything you deviated from in this doc and why, test count,
and the exact commands you ran with their last line of output. Do not commit; the orchestrator commits.
