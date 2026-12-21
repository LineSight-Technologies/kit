# Fields: report


Checks: `npx vitest run` on my 14 folders and `src/catalog`: 15 files, 145 tests pass. `lint-classes` is clean, with 7 warnings (see section 3). eslint is clean. `tsc` shows no errors in my files. Three errors elsewhere (detail-panel, status-words, dropdown-menu entry) belong to other areas. In the full suite, 4 tests fail in app-shell and data-table; those failures are in the other areas' own classes, not mine. Screenshots were taken of every entry, light and dark, on port 5193, plus open lists, the inline edit box and the orange typing outline.

## 1. Decisions

| Decision | What the kit does now (file), or why it is not kit |
|---|---|
| fields-text-box (three) | `Input` sizes: `sm` 32px with 13px text (rows), `md` 36px with 16px text on phones and 14px on desktop (pages), `floor` 48px with 16px text, `floor-lg` 56px. `lg` is deprecated and renders as `md`. A Field with `size="floor"` makes the boxes, tick boxes, switches and strips inside it floor-sized (`useControlSize`). White box, gray outline (`border-line-strong`), hover `line-hover`, orange outline plus a 3px orange glow while typing (`src/primitives/input/input.tsx`). |
| fields-number-box-style (mixed) | `Input align="right"` for table rows; forms stay left. Numbers and dates get tabular numerals; the wheel never changes a focused number (`input.tsx`). |
| fields-search-box (icon) | No new piece: `Input leading={<Search/>}` at the three heights, with the icon sized 14/16/20px per box (`controlIconClasses`). `SearchInput` in toolbars is built on Input, so it inherits this look (toolbar belongs to the tables agent). |
| fields-multiline-text (two) | `Textarea size="notes"` (80px, default) and `size="message"` (160px), plus `floor`. New `limit` prop shows a count from 80% of the limit and turns red past it (`src/primitives/textarea/textarea.tsx`). |
| fields-short-list-dropdown (shared) | `Select`/`SimpleSelect` uses the Input look. In the open list the check sits at the left, the list goes up to 384px tall, and floor sizes open 48px lines. Group headings are 11px semibold gray (`src/primitives/select/select.tsx`). |
| fields-searchable-picker (inlist) | `Combobox`: the search line shows past 7 options (`searchAfter`). Search matches every word and ignores punctuation. New `hint` (gray second line), `display`, `group` (headings), `addOption` (last line). The check is 14px at the left. Words: "Choose…" and "Nothing matches". The list is at least 280px wide. Without a search line, the arrow keys still work (`src/primitives/combobox/combobox.tsx`). |
| fields-grade-pick (two) | ERP piece. Built from two `Combobox`es: product type, then grade with options filtered by the chosen type. No steel data in the kit. |
| fields-product-type-pick | ERP piece: `Combobox` of the company's product types. |
| fields-finish-pick | ERP piece: `Combobox` with "ANY" as the first option on order lines. |
| fields-gauge-entry | ERP piece: `Input type="number"` in a `Field` whose `error` says "Enter the gauge in inches, like 0.0598" (red = hard stop). The check itself is ERP logic. |
| fields-location-pick | ERP piece: `Combobox` with `group` = area, `display` = rack code in semibold, `hint` = rack kind, and Field `error` for an unknown rack. Floor size on Receiving, Packaging and Transfers. |
| fields-carrier-pick (merge) | ERP piece: `Combobox` with `addOption={{ label: "Add carrier…" }}`, which opens the ERP's add pop-up. |
| fields-ship-from-pick (merge) | ERP piece: `Combobox` with `addOption={{ label: "Add shipping place…" }}`. |
| fields-ship-to-pick | ERP piece: `Combobox` with `hint` = street and town, and `addOption={{ label: "Add ship-to…" }}`. The kit draws the plus, so leave it out of the label. |
| fields-customer-pick (merge) | `Combobox` (the searchable picker). Shown in the Combobox entry. |
| fields-vendor-pick (merge) | `Combobox`. Nothing more to do. |
| fields-part-pick (merge) | `Combobox`. The sales order's drop-under part box becomes it (ERP page work). |
| fields-reservation-pick | ERP composition (a row: held for, customer, order or part, why) built from `Combobox`, `SimpleSelect` and `Input`. Nothing in the kit. |
| fields-load-choice | ERP piece: `RadioCards columns={2}` with `description` on each card. |
| fields-unit-question | New `FieldNote` (pale amber, `role=status`, one `action` button), e.g. "Yes, per cwt" (`src/primitives/field/field.tsx`). |
| fields-item-form-pick (dropdown) | `SimpleSelect` with "Coil" and "Sheet bundle". Shown in the Select entry. |
| fields-unit-display (merge) | Follows the tables answer (unit in the label, "Weight (lbs)"). The entries use it; no kit change here. |
| fields-date-box | `Input type="date"` (and datetime-local, time, month) with the browser's calendar and tabular numerals. No new piece. |
| fields-day-navigator (merge) | Belongs to the floor area (Previous · date · Next · Today). Not built here. |
| fields-checkbox (two) | `Checkbox` is 16px, or 32px at `size="floor"`, with a near-black outline; ticked is solid `accent` (black) with a white tick. `sm` is deprecated and renders as 16px (`src/primitives/checkbox/checkbox.tsx`). |
| fields-radio (ink) | `RadioGroupItem`: gray ring that turns into a thick black border when picked (`border-[5px]`; 7px on floor) (`src/primitives/radio-group/radio-group.tsx`). |
| fields-option-card (ink) | `RadioCard`/`RadioCards`: white card with a beige hairline; picked = black border and 1px black ring on beige. New `description` (12px gray), `indicator` (round mark), `size="floor"` (`radio-group.tsx`). |
| fields-segmented (black) | New `Segmented` + `SegmentedItem`: a bordered white strip with dividers; the chosen part is black. Sizes 32/36/48/56px; `stretch` makes it full width (`src/primitives/segmented/`). |
| fields-switch (tick) | `Checkbox hint="…"`: the setting with a gray line under it. `Switch` stays for settings that apply at once; its JSDoc and manifest say so, and it gained a floor size (`src/primitives/switch/switch.tsx`). |
| fields-stepper (pill) | New `Stepper`: beige pill 36px tall, buttons 28×36, bold "× 4" in the middle; `canIncrement` for "no room left"; floor size (`src/primitives/stepper/`). |
| fields-toggle-chip (ticks) | No new piece: rows of `Checkbox` in a grid (shown in the Checkbox entry). |
| fields-slider | New `Slider` on the native range input: 6px beige track, 20px orange knob, the same on every device. No package needed (`src/primitives/slider/`). |
| fields-file-upload (buttons) | New `FileButton` ("Upload a file", white, Upload icon, `accept`, `multiple`, `capture`, `onFiles`) (`src/primitives/file-button/`). "Scan paperwork" drives the desk scanner, so it stays ERP: a primary sm `Button` with a ScanLine icon and the 12px "Scanner: …" line. |
| fields-dictation | New `DictationButton`: a round mic; recording = orange stop square; working = spinner. It keeps focus in the box (`src/primitives/dictation-button/`). The speech service stays in the app. |
| fields-field-label (three) | `Label`/`Field size`: 12px rows, 14px desk, 16px floor, medium near-black (`field.tsx`). See section 3 about 13px. |
| fields-required-mark (rule) | Three marks: a red star after the label (`required`); `missing` gives the box a red outline, a pale red fill and a red label; new `StillNeeded` writes "Still needed: A · B" in 12px red beside Save (`field.tsx`). The page agent's `FormActions` already uses `StillNeeded` through its `stillNeeded` prop. |
| fields-field-hint | New `FieldHint` and `Field hint`: 12px gray, linked to the box with aria, hidden while there is an error. The amber kind is `FieldNote` (`field.tsx`). |
| fields-field-error | `FieldError`: 12px red sentence with `role=alert`, and a red outline on the box (`aria-invalid`), for every kit control. |
| fields-form-layout | Page agent's form pattern (`src/patterns/form`). Contract lines are in section 2. No change from me. |
| fields-edit-mode | Page agent: groups edit in place; "Still needed", Cancel and Save changes sit at the section heading. Field gives it `missing` and `StillNeeded`. |
| fields-inline-edit (dotted) | New `InlineEdit`: the value with a dotted underline; a click opens a 32px right-aligned box with a prefix and a unit; Enter keeps the value, Esc puts it back; `validate` turns the box red and keeps the old value (`src/primitives/inline-edit/`). |
| fields-save-placement (floating) | Left to the page agent: its `FormActions` has the floating white card. Nothing built by me. |
| fields-multi-select | The column filter checklist (tables: FilterMenu) is the answer. In `Combobox multiple`, the open list now shows tick boxes and chips stay in the box. |
| actions-paperwork-buttons (merge) | Same as fields-file-upload and fields-dictation: `FileButton` and `DictationButton`. |
| floor-floor-two-way-switch (merge) | `Segmented size="floor"` (48px) or `floor-lg`. |
| floor-floor-quick-chips (merge) | `Segmented size="floor"`. "Same as last: B-7" is a white 48px `Button variant="outline" size="floor"` (actions area). |
| floor-floor-text-field (merge) | `Input` inside `Field size="floor"` (48px, 16px text). |
| floor-floor-select (merge) | `SimpleSelect size="floor"`/`"floor-lg"` (48/56px box, 48px lines). Long lists use `Combobox` at the floor size. |
| floor-scan-caption (merge) | `Label size="floor"` (16px). Captions over facts follow the page agent's facts answer. |

## 2. KIT.md contract lines (fields)

- Every form control sits in a `Field`. The label goes above the box: `text-sm` medium `text-fg`; `size="sm"` gives 12px for order line rows; `size="floor"` gives 16px and makes Input, Textarea, Select, Combobox, Checkbox, Switch and Segmented inside it floor-sized (Stepper and RadioCards take `size="floor"` themselves).
- Boxes: `Input`/`SimpleSelect`/`Combobox` default to 36px (`h-control`). Use `size="sm"` (32px, 13px text) inside table rows, and `floor` (48px, 16px text, 20px icons) or `floor-lg` (56px) on floor screens. Never 28, 40 or 44px.
- Boxes are white (`bg-surface-card`) with a gray outline (`border-line-strong`). While typing: an orange outline and a 3px orange glow. Error: red outline. Required and empty after a Save try: `missing` (red outline, pale red fill, red label).
- Numbers: `align="right"` in table rows, left on forms; the unit goes in the label ("Weight (lbs)") or inside the box as `trailing`.
- Search box: `Input leading={<Search/>}` (toolbars: `SearchInput`). Dates: `Input type="date"`.
- Notes: `Textarea` (80px); e-mail messages: `size="message"` (160px). Put a `DictationButton` beside it where people speak.
- Short fixed list (7 or fewer): `SimpleSelect`. Longer lists, or any list of records: `Combobox` (search line past 7, `hint` second line, `group` headings, `addOption` last line). The kit holds no steel data; grade, finish, location and ship-to are ERP compositions.
- Tick box: `Checkbox` (16px, 32px floor; ticked is solid black). An on/off setting followed by Save: `Checkbox` with `hint`. `Switch` only when the change applies at once. Several on/off choices in a form: tick boxes in a grid, never chips.
- Pick one: `RadioGroup` (black radios); with a sentence per choice, `RadioCards` with `description` (black border and ring when picked); 2 to 4 short choices that change the form, `Segmented` (chosen part black).
- Small counts: `Stepper` (beige pill, "× 4"). Value by feel: `Slider` (rare, with the number beside it).
- Required: red star (`required`), red box (`missing`), and `StillNeeded` beside Save. Never a "* Required" note at the top.
- Under a box: one gray 12px `hint` (sparingly), a red 12px `error` (it replaces the hint), or an amber `FieldNote` with one fix button when the value may stand.
- Correcting one saved figure where it is shown: `InlineEdit` (dotted underline). Whole groups are edited in place from the group's Edit.
- Paperwork: `FileButton` ("Upload a file") beside the ERP's black "Scan paperwork" button.
- Form layout (page agent): named groups, the group name on the left, four fields across (two on an upright tablet, one on a phone); pop-ups use two columns with labels above; Save sits in the floating white card at the bottom of create pages, with Still needed.

## 3. Unsettled

- Chosen line in dropdowns: the drawings fill it pale orange (`flame-6/60`). The house rule says chosen = black, so the kit uses `bg-accent-soft` (ink at 6%). Orange or soft black? Ferzam has not said.
- Field label size: the pick is 14px on desk boxes; the brief's type list calls 13px (`text-label`) the label size. I followed the pick (14px). Foundations' Typography manifest row still says "labels … text-label (13px)". One of the two should change.
- InlineEdit hover: the ERP uses `amber-50`. Amber means "you may go past", so the kit uses beige `surface-2`. Confirm.
- Opacity warnings, all warn-only: `ring-focus/15`, `ring-danger/15` (the ERP's `ring-flame/15` glow) and `bg-focus/10` (dictation recording, the ERP's `bg-flame/10`). There is no `focus-soft` token. If foundations adds one, swap it in.
- Dark mode: the native date-picker icon is dark on dark unless `color-scheme: dark` is set; that setting goes in base.css (foundations).
- Floor list rows use arbitrary child selectors (`[&_[role=option]]:py-3`) on SelectContent. They work in v3 and v4, but a size variant on SelectItem would be cleaner if wanted.
- `cn.ts` did not know the new sizes (fixed by the lead during this work). Without that fix, `text-label` and a text color in one `cn()` dropped one of them.
- No new npm packages were needed (Slider uses the native range input).
