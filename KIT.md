# LineSight Kit — the contract

Read this before building or changing any screen in a LineSight app (platform, ERP, catalog, Carbon).
The kit is the design. A screen is assembled from it, not designed next to it.

Import from `@linesight/kit` (vendored at `packages/kit/`). Live catalog: `npm run dev` inside `packages/kit`,
or Carbon → Design.

## Before you build a screen

1. Name what the screen is in the decision table below. Every LineSight screen is one of those rows.
2. Open the catalog entries for the components in that row and copy their composition example.
3. Fill it with the real data. Change only props, `className`, and slot content.
4. If a prop or variant you need does not exist, **extend the kit** (see below). Never fork a component into
   the app, never hand-roll a table, card, modal, header or badge, never add a one-off colour.
5. Run the [new UI check](#checking-new-ui) and the app's lint. Use the suggested component or its supported options before proposing an extension.

## Decision table

The picks behind every row are recorded in [`decisions/DECISIONS.md`](decisions/DECISIONS.md) (Dec 20, 2026).

| You need | Use |
|---|---|
| An agent review | Start in [Layouts](#layouts). Use Option review for choices, Document review for records and Plan review for production or scheduling. Add Related Decisions for linked reviews. |
| A list of records | `RecordList` with page actions, optional summary and views, and one `DataTable` that owns its toolbar and row actions |
| One record | `RecordDetail` with header, `RecordFields` of `PropertyGroup`s, optional related facts, lines and activity |
| A record's own status | `StatusText muted={false}` as the first field of the top group |
| Peek at a record without leaving the list | `RecordLink` → `RecordDialog` (with "Open full page"). Never a side panel |
| Create or edit | Use `RecordForm` with `FormSection` groups and `FormActions` for a full page. Keep inline edits in their group and short forms in a `Dialog`. |
| Confirm something destructive or irreversible | `ConfirmDialog` (or `useConfirm()`): the same pop-up, red yes for delete/void/cancel, amber to go past a warning |
| Show what an action did | `ResultLine` beside the button. Never a success toast |
| A message on a page or in a pop-up | `Notice` (box) or `NoticeLine` (one line): red stop, amber may go past, gray info, green passed check |
| A few numbers at the top | `StatRow` of up to four `StatTile`s (label over number; nothing under the number) |
| A status in a row, cell or card | `StatusBadge` (plain words). The only chips: `HotTag`, `TollTag`, `DeltaChip` |
| Whether something fits or passed | `CheckResult` (tick, triangle or × with words) |
| A compact list (recents, results, related) | `List` of `ListRow` (thin lines between rows, no box) |
| Nothing to show / something failed | `EmptyState` (plain gray words) / `ErrorState` (red words + Try again) |
| Row or overflow actions | `ActionMenu` (three dots: `variant="record"` and `variant="line"`) |
| Lincoln chat | `ChatColumn` inside `AppShell` |
| Temporary scheduling panels | `Sheet` |
| App-wide navigation and actions | `CommandMenu` (⌘K), mounted once in `AppShell` |
| The frame around everything | `AppShell` (208px menu folding to 56px, `TopBar` with one search box, bell, profile); one per app |
| A floor or scanner screen | The same pieces with `size="floor"` (48px, 16px text, 20px icons) or `floor-lg` (56px) |

## Layouts

For lists, record details and forms, start with `RecordList`, `RecordDetail` and `RecordForm`.
Import them from `@linesight/kit/record-list`, `@linesight/kit/record-detail` and `@linesight/kit/record-form`, respectively.
Pass the title, path and actions in `header`. These layouts use the comfortable `PageHeader` band
with a 38px display title, 28px vertical padding and 40px to the next group. On phones the
title is 28px, the padding is 20px and the first group follows after 32px. Actions wrap
below the title. Leave the space between the header and the next group to the layout.

For space-sensitive work such as a production schedule, use `header={{ title, density: "compact" }}`.
When the router supplies a header element, use `<PageHeader density="comfortable" … />` for full pages.
Standalone headers default to compact. Plain headers inside dialogs stay compact.

Choose the layout by the decision the reviewer needs to make. Open the live examples in Layouts.
Import from `@linesight/kit/option-review`, `@linesight/kit/document-review`, `@linesight/kit/plan-review` or `@linesight/kit/related-decisions`.

- For a quote, use `DocumentReview` with `variant="quote"`. Supply `QuoteHeading` with `QuoteRequest`,
  the column labels and keyed lines. Put the editor, issue and expandable evidence on their line.
  Use `QuoteComparison` in the evidence slot with a cost section and a history section.
  Preserve both before and after approval, even when no sales match. Supply the production
  owner's full setup drawing and allocations when opening a cut plan from a quote.
  Pass recipients, the formatted total and permitted actions to `QuoteSummary`. Omit the suggested
  column for a sent quote. Keep internal cost evidence out of the customer reply.
  Try **Document review → Quoting** for an example with purchasing, production and scheduling.
- For orders and bills, start at **Document review**. Use `DocumentReview` with `order` for facts,
  checks and editable lines, or `bill` for coding, comparison, actions and a persistent original.
  Use `DocumentActions` for commands and an optional total. Pass formatted values and mismatch
  flags into `DocumentComparison`. Leave calculations, validation and permissions with the owner.
- Open bills read-only. Put the edit control in `action`. In `coding`, show the labeled
  transaction fields, allocations, line amounts and totals on first paint, then swap in the editor
  on request. Use compact `DocumentFacts` for short identifiers and compact `DocumentComparison`
  for longer sets of checks. Show every proposed value in the first viewport for ordinary bills.
  Keep multiple charges aligned and visible. Reserve `details` for supporting evidence.
- Put missing assignments directly in `issues` beside the warning. Keep record links with their
  labels and changes in labeled fields. Keep validation and Cancel with Save. Cancel must discard
  pending edits. Confirm with the record, aligned current and proposed amounts, and the actual
  action and destination. Avoid loose metadata, instructional subtitles and preview narration.
- Wrap the explanation in `<ReviewIssueLabel severity="warning" inline>…</ReviewIssueLabel>`
  for a boxed amber concern or use `severity="error"` for a red blocking error.
  Use `role="alert"` for new errors. Omit children for the original label inside an existing
  notice, without nesting boxes. Supply a localized `label` and `count` for grouped issues.
  Keep ordinary status and matched reviews neutral.
- For **Plan review**, use `PlanReview` with `schedule` for timing, a constraint, the board,
  change feedback and one action area. Supply dates and machine lines to `ScheduleBoard`.
  Use `ScheduleRun` to mark proposed, moved, late or protected placements. The owner keeps
  scheduling, drag handling and approval. Use `production` to repeat the same `PlanToolbar`
  above and below `ProductionDetails`. Pass the actual material and setup views to `ProductionRun`.
- For linked reviews use **Related Decisions**. Put a single `DecisionWorkspace` inside `ReviewPage`.
  For an order with correspondence pass `sourceLayout="order"` and `source` to `ReviewBody`.
  Supply mounted owners, `RelatedDecisionRail` and the existing return action. On narrow screens
  place a return control above the active review. Omit the rail when there are no items or evidence.
  The host controls eligibility, focus when switching owners, pending work and navigation.
- For a choice between supplier offers or carrier quotes, start at **Option review**.

- Put `ReviewPage` around the host heading and feedback once. A direct route and a related
  decision share the same `ReviewBody` and owner editor. The host mounts its existing sidebar.
- Pass the requirement or compact `OptionSummary`, any notices, `OptionList` and optional
  follow-up to `OptionReview`. Add a list command with `action` and the existing next step with `footer`.
- Choose `single` for one selectable lot, `managed` for a plan with row editors, or `table` for a
  roster. Use `OptionTableRow` with an accessible control. `OptionTableCell` places the response,
  estimate, validity and amount. Use `OptionMobileLabel` where a collapsed header would lose meaning.
- The owner supplies authoritative values, recommendation, selection, permissions and all handlers.
  Keep confirmation and stale-data checks in the owner. Never issue a business action on inspection.
- Extend the layout with a named variant, catalog example and behavior test when a case is missing.
  Before adding a layout, compare every page with the same structure. Separate shared regions
  from optional content and actions. Preserve each workflow. Show how the existing pages map
  to the shared layout and register it in `src/catalog/manifest.ts` and `src/catalog/entries.layouts.ts` under Layouts.

## Checking new UI

Run `node packages/kit/scripts/check-new-ui.mjs src` from the consumer root with TypeScript installed.
Replace `src` with the app's source directories. The local default checks tracked changes and new
untracked files against HEAD. Use `--base <commit> --head <commit>` to reproduce a reviewed range.
In GitHub Actions the check compares the tested merge to its target commit, or a push to its previous tip.

The check looks for added JSX controls, tables, page titles, dialog layers, literal off-palette classes
and uses of frozen UI imports. It points to the file, line and kit option. An existing screen can gain
new UI. Editing a label, handler or layout around existing controls leaves those controls alone.
Tests, stories, generated files and vendored kit sources are excluded. In the kit, the check runs on
layouts, the catalog and the playground. Primitive implementations can use native elements.

Use the existing component's options first. For example, put a table command in `toolbarActions`,
use `rowActions` or `col.actions` for each row, and pass line content through `renderExpanded`.
If an option is missing, compare the other screens that need it and discuss any new primitive before
building it. Check custom wrappers, dynamically computed classes and workflow differences in review.
The automated check cannot infer the right layout from arbitrary code.

## Rules

- **Status:** a status is plain words, never a pill. Gray by default; amber (`warn`) when someone may approve or
  go past it; red (`danger`) for a hard stop; green (`success`) only for a passed check or a match. Register
  statuses with `registerStatus`, sentence case. The only chips are `HotTag` (red), `TollTag` (plum) and
  `DeltaChip`; every other flag, kind or quantity is words. Counts are brackets in the label's own words
  (`Open (12)`); only what waits for you is an orange `Count waiting`. No progress bars: `ProgressText`.
- **Colour:** semantic tokens only. **Chosen = black** (`accent`): the main button, a ticked box, a chosen tab or
  segment. **Orange** has three jobs: links (`text-link`), the box you type in (`ring-focus`), counts waiting for
  you (`bg-attention`). **Blue means nothing** (`info` renders gray). Area colour only on the header band (13%)
  and the menu dot. Never stock Tailwind hues, hex in a class, `white`/`black`, or `dark:`.
- **Type:** eight sizes only (`text-2xs|xs|label|sm|base|lg|2xl|3xl`, plus `text-title-wide` for a wide page
  title). Three weights (`normal|medium|semibold`), never bold. Body, rows, values and form labels are
  `text-sm`; column headings and a record's fact labels `text-label text-fg-3`. Numbers are `tabular-nums` in
  the normal font. Page titles are the only display-font element.
- **Formats:** every number, amount, weight, date and steel size goes through `lib/format` (commas; cents on
  records, whole dollars on dashboards; percents with one decimal; "Dec 22, 2026", a date with a time drops the
  year; `0.0598 × 48" HDG`, gauge first with no mark; "lbs"). An empty value is `<EmptyValue/>`, a gray dash.
- **Shape and depth:** `rounded-sm` 4 (tags, checkboxes) · `rounded-md` 6 (buttons, text boxes) · `rounded-lg` 8
  (every box, pop-up, menu, header band) · `rounded-full`. Never `rounded-xl`. `shadow-ls-1` boxes and buttons,
  `shadow-ls-2` menus, `shadow-ls-3` pop-ups. Lines are 1px `border-line`.
- **Text around controls:** a gray 12px `hint` under a field is allowed when needed; a red 12px `error` replaces
  it. Second lines under values are used sparingly. No eyebrows, kickers or decorative counts. Required fields
  get a red star, a red outline when empty after a Save try, and `StillNeeded` beside Save.
- **Inline corrections:** Pass `validate` and `validationMessage` to `InlineEdit` to keep an invalid draft
  visible after Enter or a click outside the field. Escape cancels the edit and leaves a pop-up around it open. Without a message, rejection restores the saved value.
- **Buttons:** one black `Button` per screen; every other action is `outline`; `ghost` for quiet ones; `danger`
  and `warn` only as the yes button of a confirm. Heights sm 32 · md 36 · lg 44 · floor 56. Busy is a spinner
  with "Saving…". Disabled fades to 40%.
- **Overlays:** `Dialog` sizes sm 448 · md 512 · lg 768 · xl 1024; title and buttons stay, the middle scrolls;
  Cancel then the main button, bottom right. A record number opens `RecordDialog`. Closing returns focus to
  the opener. If a menu item disappears on open, pass `returnFocus` with a ref to the menu button.
  Use `ChatColumn` in `AppShell` for Lincoln and `Sheet` for temporary scheduling panels.
  `Popover` is compact (13px). `Tooltip` is a small white bubble and never the only home for something
  essential. Toasts are for errors only (`notify.error`). Layers, bottom to top: sticky bars, side panels,
  pop-ups, then anything that floats out of a control (menus, dropdown lists, pickers, popovers), so one
  opened inside a pop-up is above it; error messages above those, tooltips on top.
- **Containers:** a card is `rounded-lg border border-line bg-surface-card shadow-ls-1`, never nested. A warning
  card turns pale amber as a whole (`tone="warn"`). A section without a card has a thin line above it.
- **Icons:** lucide only, default stroke; `size-3.5` beside small text, `size-4` standard, `size-5` floor,
  `size-6` scanner and empty states. No emoji.
- **Motion:** 150–200 ms feedback, 320 ms entrances, `ease-ls-out`. Nothing animates on page load.
- **Copy:** buttons name the action ("Delete coil", not "OK"). Errors name the problem and the fix. The way back
  always reads "← Back".
- **Words in another language:** every word the kit draws by itself (Back, Try again, Export to Excel, "3
  selected", the names a screen reader hears) comes from `useKitLabels()`. Wrap the app once in
  `<KitLabelsProvider labels={…}>`; anything left out stays English. A word next to a number is a function
  (`selected: (n) => …`) so the number goes where the language puts it. A prop that takes words still wins.
  New kit words go in `src/lib/labels.tsx`, never as a string in a component.
- **States:** every list, table and panel ships loading (`Skeleton`), empty and error states. Every control has
  hover, focus-visible, disabled and invalid.
- **Dark mode:** every piece works in it, through the tokens only.

## Customising a component (in order of preference)

1. **Props and variants** — `variant`, `size`, `tone`, slots (`actions`, `leading`, `trailing`).
2. **`className`** — merged last with `cn()`, so Tailwind overrides win without `!important`.
3. **Composition** — wrap or combine kit components; patterns are built from primitives, so can you.
4. **Extend the kit** — see next section. Forking the file into the app is never an option.

## Extending the kit

Edit `packages/kit/src/...` in place while you build the screen, then push it upstream:

```bash
node packages/kit/scripts/sync.mjs push      # opens a PR on LineSight-Technologies/kit
# after it merges:
node packages/kit/scripts/sync.mjs pull      # updates KIT_VERSION; CI's `check` passes again
```

Check existing props, slots, variants and compositions first. If none fits, compare the callers
and choose the smallest reusable extension. Use `col.actions` for per-row actions and
`toolbarActions` for a table-wide command. Keep existing defaults. Discuss a new primitive
before building it, including why composition or an extension cannot cover the interaction.
Every addition needs a catalog example and tests. Register new components in the manifest and
export them from `src/index.ts`. Keep `node scripts/lint-classes.mjs` clean for Tailwind v3 and v4.

`sync.mjs check` runs in every consumer's CI and fails if `packages/kit` differs from the pinned upstream
commit, so a local-only edit cannot ship.

## Tokens at a glance

| Need | Class |
|---|---|
| Page / white card / beige panels | `bg-surface` / `bg-surface-card` / `bg-surface-2`, `bg-surface-3` |
| Lines | `border-line` (text-box outline: `border-line-strong`) |
| Text: read / still read / labels and hints | `text-fg` / `text-fg-2` / `text-fg-3` |
| Chosen and the main button (black) | `bg-accent text-accent-fg`, `bg-accent-hover`, `bg-accent-soft` |
| Orange: links / focus / waiting counts | `text-link` / `ring-focus`, `border-focus` / `bg-attention text-attention-fg` |
| Status | `text-success|warn|danger|toll`, `bg-*-soft` + `border-*-line` (use `StatusBadge`, `Notice`, `CheckResult` where possible) |
| Area | `bg-area-<name>-band` (header band, 13%) · `bg-area-<name>` (menu dot) |
| Type | `text-2xs` 11 · `text-xs` 12 · `text-label` 13 · `text-sm` 14 · `text-base` 16 · `text-lg` 18 · `text-2xl` 24 · `text-3xl` 28 · `text-title-wide` 38 |
| Radius | `rounded-sm` 4 · `rounded-md` 6 · `rounded-lg` 8 · `rounded-full` |
| Shadow | `shadow-ls-1` boxes · `shadow-ls-2` menus · `shadow-ls-3` pop-ups |
| Control heights | `h-control-sm` 32 · `h-control` 36 · `h-control-lg` 40 · `h-control-floor` 48 · `h-control-floor-lg` 56 |
| Widths | `max-w-page` 1680 (lists) · `max-w-record` 1024 (records and forms) · `w-sidebar` 208 · `w-rail` 56 |
| Motion | `animate-ls-fade-in|scale-in|slide-in-right|slide-in-up`, `duration-150|200|300`, `ease-ls-out` |
| Layers | `z-sticky` 10 · `z-sheet` 50 · `z-dialog` 60 · `z-dropdown` 70 (menus, dropdowns, pickers: above a pop-up) · `z-toast` 80 · `z-tooltip` 90 |

Raw values live in `src/tokens/tokens.css`. Tailwind v3 apps use `src/tokens/tailwind.preset.ts`; Tailwind v4
apps import `src/tokens/theme.v4.css`. Both import `tokens.css` and `base.css`.

## Catalog

<!-- catalog:start -->

### Foundations

| Component | Use it for | When |
|---|---|---|
| Colors | One name per color, each with one job: black for chosen, orange for links, focus and waiting counts, status tones that mean one thing each; light and dark. | Use semantic names (surface, line, fg, accent, link, focus, attention, status tones) in app code. Statuses are plain muted words; color only for what must jump out (HOT red, TOLL plum). Green only for a passed check or a match. Amber may be passed, red is a hard stop. Blue means nothing. |
| Typography | Eight sizes (11 12 13 14 16 18 24 28px), three weights, tabular numbers; Lexend only for page titles. | Body, list rows, record values and fields are text-sm (14px); column headings and a record's gray fact labels text-label (13px); form field labels text-sm (14px, 12px over the boxes in a table row); floor screens text-base (16px). Regular for text, medium for values and tab names, semibold for titles, buttons, totals and tags. Never bold. |
| Shape & depth | Four corners (4px, 6px, 8px, round), three shadows, four icon sizes. | rounded-sm for tags and checkboxes, rounded-md for buttons and text boxes, rounded-lg for every box, pop-up, menu and header band, rounded-full for counts and dots. Shadow 1 under boxes and buttons, 2 under menus, 3 under pop-ups. |
| Motion | Two easings, three durations, named keyframes. | Motion conveys state change only. 150–200ms for feedback, 320ms for entrances. Never orchestrate page loads. |
| Spacing & layout | Control heights from 32px (in tables) to 56px (floor), the 1680px page and the 1024px record column, z-index layers. | Desk controls are h-control (36px); every control has a floor size (48px, 16px text, 20px icons) and big floor step buttons are 56px. Lists run the full page width; record and form pages sit in the centered max-w-record column. |
| Formats | How money, numbers, percents, weights, dates and steel specs are written, and the empty dash. | Always through lib/format: cents on records, whole dollars on dashboards; "Dec 22, 2026" with the year, "Dec 22, 6:02 AM" without; 0.0598 × 48" HDG. A missing value is the gray dash (EmptyValue). |
| Words | Every word the kit draws by itself (Back, Try again, Export to Excel, "3 selected", the names a screen reader hears), in English unless a KitLabelsProvider gives another language. | Wrap the app once in KitLabelsProvider with its words in the person's language; anything left out stays English. A word next to a number is a function, so the number goes where the language puts it. A prop that takes words still wins. |

### Primitives

| Component | Use it for | When |
|---|---|---|
| Button | Black main button, white bordered button for everything else, no-box ghost, and red and amber yes buttons; semibold words; four heights: 32 / 36 / 44px on the desk and 56px on floor screens and the scanner; a spinner and "Saving…" while working; 40% when it cannot be pressed. | One black button per screen (Save, New sales order); every other action is outline (Cancel, Print, Export, "+ Add line" at sm). 36px on pages and pop-ups, 32px in tables and cards, 44px in builder footers. Red only as the yes button that deletes, voids or cancels; amber only to go past a warning; before the confirm those actions are outline or a menu line. Words that go somewhere are a TextLink, not a button. |
| IconButton | A 16px gray icon in a 32px square with no border (beige when pointed at); outline beside a record's buttons; `remove` is the trash can that turns red only when pointed at; 44px square on floor screens. | Tools on a line or a bar, the trash can on a line (variant="remove"), the X. Always pass `label`. Copying text is CopyButton; a menu is ActionMenu. |
| Input | The white text box with a thin gray outline and an orange outline while typing; three heights (32px in table rows, 36px on pages, 48px on floor screens); numbers right-aligned in rows; the search box is an Input with a magnifier. | Inside a Field. size="sm" in table rows, the default on pages and pop-ups, size="floor" on floor screens. Dates use type="date". Toolbars use SearchInput (built on Input). Multi-line: Textarea. |
| PasswordInput | The white text box for a password, with a gray eye at its right end that shows or hides what was typed. | Every password, PIN and secret key a person types. The eye is skipped by Tab. Where someone sets a new one, pass autoComplete="new-password". |
| Textarea | The notes box: same white box as Input, 80px tall and growing; 160px for an e-mail message; an optional character count that appears near the limit. | Notes, instructions, messages. Inside a Field. Pair with DictationButton where people speak their notes. |
| Select | A dropdown for a short fixed list: white box with a chevron; the open list puts a check at the left of the chosen line; floor size opens 48px lines. | Up to about 7 known options (item form, unit, terms). More than 7, or a list of records: Combobox. |
| Combobox | The search picker: opens a list with a search line once there are more than 7 choices, a gray second line per option (address, item), group headings (areas), an "+ Add …" last line; multi-select shows tick boxes. | Customers, vendors, parts, grades, racks, carriers, ship-tos. Search ignores punctuation ("rm" finds R.M.). Steel pickers are ERP compositions on top of this; the kit holds no steel data. |
| Checkbox | A 16px tick box (32px on floor screens) with a near-black outline that turns solid black when ticked; with `hint` it is the on/off setting (label plus a gray line). | Independent choices, row selection, and every on/off setting that a Save button follows. Rows of tick boxes replace toggle chips. |
| Switch | On/off that takes effect at once; black when on. | Only where the change applies immediately with no Save (a preference). If a Save button follows, use Checkbox with a hint. |
| RadioGroup | Black round radios, and option cards (white card, black ring when picked) with a title and a gray sentence under it. | 2–5 choices that should all be visible. Cards when each choice needs a sentence (what happens to the load, how to cancel). Short labels side by side: Segmented. Otherwise Select. |
| Field & Label | Label above the box (14px medium; 12px in rows; 16px on floor screens), a red star after required labels, a gray 12px hint, red words and a red outline for an error; `missing` marks an empty required box red; StillNeeded lists them beside Save; FieldNote is the pale amber question under a box. | Wrap every form control. Required: red star; while empty after a Save attempt, `missing` plus StillNeeded next to Save. Hints sparingly, one short sentence. Errors replace the hint. |
| StatusBadge, StatusText & Badge | A status as plain words (gray; amber when someone may approve or go past it; red for a hard stop; green for a passed check) through one shared status map; Badge is the gray pill for a filter that is on or an attached record. | Every status in a row, line, card or cell is StatusBadge; a record's own Status field is StatusText. Register new statuses in the map, not inline. Badge never shows a status, a kind or a quantity: those are words. |
| Avatar | Person or company mark with initials fallback and stack; neutral beige, or ink for the signed-in person. | People, owners, assignees. Companies use the square variant. Never colored by name: green, amber and red carry meaning. |
| Tooltip | The hover help bubble: a white bubble with a thin border and 14px words, after a short delay. | Icon-only controls, cut-off text, a short explanation of a column or a number. Never the only place essential information lives; floor screens cannot point, so write it on the screen there. |
| Popover | Compact panel next to a button: white card, 12px padding, 13px words, 240–320px wide; `list` for rows to pick from. | Warnings behind a count, column ticks, a small filter, notes. Not for confirmations (ConfirmDialog), forms (Dialog) or a record (RecordDialog). |
| DropdownMenu & ActionMenu | Menus: 13px lines with 16px gray icons on a white card; ActionMenu is three dots, gray with no box on each line and white bordered beside the record's buttons; a locked line shows a lock and the reason; floor size has 48px lines. | Three dots on the record and on every line. Delete, Void and Cancel go last, drawn like the other lines (the confirm step warns). A line your role can't use stays, with `locked` and the reason. |
| Dialog | The pop-up: page dimmed and blurred behind, four widths (448 / 512 / 768 / 1024px), heading-font title, X in the corner, title and buttons stay while the middle scrolls, Cancel and the main button bottom right; asks "Save your changes?" before typed work is lost. | Create and edit forms, and every focused task. sm for a short question, md for an ordinary form, lg for a wide form, xl for a table inside. Pass `dirty` once anything is typed. A click on the dimmed page never closes it. Record numbers open RecordDialog. |
| ConfirmDialog | "Are you sure?" as an ordinary 448px pop-up (blurred page, X in the corner) whose yes button is coloured by its job: red to delete, void or cancel, amber to go past a warning, black otherwise. | Before anything that cannot be undone, and before going past a warning. The title names the thing ("Void INV-3?"), one sentence names the consequence, the yes button names the action, and says "Voiding…" while it works. |
| Sheet | Side panel (right by default) with a pop-up style title and X, a scrolling body and a footer; sizes sm/md/lg/xl. | Use for temporary scheduling panels. Lincoln uses AppShell and ChatColumn. A record number opens RecordDialog; create and edit forms are a Dialog. |
| Tabs | The underline row: 14px gray words, the chosen tab semibold and black with a 2px line under it; counts in brackets ("Open (12)"), an orange number only on a tab whose records wait for you. | Sections of one record or one page. Not for navigation between pages. Views inside a card use Segmented (the old pill tabs now draw that strip). |
| Separator | The thin beige line, horizontal or vertical, optional centered label; strong is the 2px near-black line above totals. | Between groups in menus and toolbars. Strong only where a printed form has a heavy line (above totals). Use gap or a PageSection before reaching for it. |
| Skeleton | Light beige bars with a soft shimmer, and prebuilt shapes (text lines, row, tile). | The one way to show that content is loading: lists, tables, record pages, the scanner. Match the shape of the content that will appear. Never a spinner or a Loading line for content. |
| Spinner | Indeterminate activity indicator, sm/md/lg/floor. | Inside a busy button, beside its words ("Saving…"). Loading content uses Skeleton. |
| Kbd | A small gray key; KbdShortcut writes ⌘K on a Mac and Ctrl K on Windows. | The top-bar search, menus, tooltips, the command menu. A hint that explains a key under a box is gray words, not a Kbd. |
| Toast | Errors only: a solid red box at the bottom right (top on phones), one at a time, with an X and an optional Retry. | An action failed and the page cannot show it where you pressed. No success, info or warning pop-ups: notify.success and friends do nothing; show the result on the page (ResultLine, Notice). |
| CommandMenu | The search and ask window: near the top over a lightly dimmed page, 720px wide, full screen on a phone, a 56px search line, groups, shortcuts and recent items. | App-wide search, navigation and actions. One per app, mounted in the shell. |
| Table | Table pieces in three looks: inline (12px gray column names, thin lines, flush with the card), list (the main list's white sheet and gray band) and boxed (a picker in a pop-up); totals on a light gray band with a small gray "Total", group rows in small gray words, a 12px gray second line. | Tables inside a page: lines on a record, reports, pickers. A unit with every number, numbers right-aligned. Lists of records use DataTable. |
| Pagination | Numbered pages: the range in 12px gray, a page-size select, small white previous and next buttons. | Only where a page asks for numbered pages. Lists load more as you scroll by default (DataTable). |
| EmptyValue | The gray long dash a field or table cell shows when it has no value. | Every blank value in a field, record value or table cell. Never a blank, a 0 standing in for nothing, or a word like None. |
| Status words | CheckResult (tick, triangle or × with words), StateIcon (one icon per color), ProgressText ("2 of 5 coils"), FactList (facts with dots between), RefMarker ("· Ref 533"), PresenceText. | Any state, check, tally or fact on a record. Words first; color only when it means something (amber: you may go past it, red: hard stop, green: passed). Never a chip. |
| HotTag, TollTag & DeltaChip | The only chips left: the red HOT tag, the plum TOLL tag, and the pale chip for a money difference. | HotTag beside a job's number; TollTag after the customer on toll steel; DeltaChip where an amount differs from what it should be. Every other flag, kind or status is words. |
| Count & ShowAllButton | How many, in brackets ("Open (12)"), or an orange number for what waits for you; "Show all 14" for a list cut short. | Counts on tabs, buttons and section titles are brackets. Orange only for the bell and To approve. A cut-short list always says how many and opens them. |
| StepNumber | A step number in a black circle with a white number. | Numbered steps of a form (work order builder) and the stops of a load. |
| Locked | A control your role can't use: faded, with a lock and "You don't have access to: …"; floor size writes the reason under it. | Wrap every control the signed-in role may not use, instead of hiding it. Desk: the reason shows when you point at it. Floor and scanner: size="floor". |
| SuggestedValue | A suggested value under a box, in gray words, with an orange Use. | Under a price or other box when LineSight has a value to offer (contract price, last order). Never a pill. |
| Segmented | A one-line strip of 2–4 short choices in a bordered white box; the chosen one is solid black. | Two to four short, mutually exclusive choices that change what the form asks next (rate per load / per 100 lbs / per pound). Floor screens use size="floor" (48px) in place of switches and quick chips. |
| Stepper | The beige pill with minus, a count ("× 4") and plus. | A small whole count changed one at a time: cuts of a width, copies, labels. Typed amounts use Input. |
| DayStepper | Stepping through days: a back arrow, the date box, a forward arrow and Today, all white; 48px tall on floor screens. | Every report or schedule that moves a day at a time (a truck schedule, production by day). Pass the plant's today, not the browser's. A date in a form is an Input type="date". |
| Slider | A thin beige track with an orange knob, the same on every device. | Rarely: a value picked by feel within a range (target margin). Show the number beside it. Exact amounts use Input. |
| InlineEdit | A saved value with a dotted underline; a click turns it into a small box; Enter keeps, Esc puts it back. | Correcting one saved figure where it is shown (a price on an invoice line, a weight). Whole groups are edited in place with the group's Edit button instead. |
| FileButton | The white "Upload a file" button that opens the file picker. | Attaching paperwork (bills, certs, packing lists). Beside it the ERP puts the black Scan paperwork button and a gray line naming the scanner. |
| DictationButton | A small round mic beside a text box that turns orange while it records. | Next to notes and request boxes where people speak instead of type. The speech service lives in the app. |
| RecordLink, TextLink & ExternalLink | Orange words: a record number is always underlined (a faint line), other links underline when pointed at, and a link that leaves the app carries a small new-tab icon. | Every record number anywhere (SO 10234, WO-07006, M410074) is a RecordLink that opens its RecordDialog; ctrl or cmd click opens the full page. Words that take you somewhere are a TextLink; files, outside pages and e-mail addresses are an ExternalLink. |
| CopyButton | A 36px white bordered square with a copy icon beside a field; the icon turns into a check for two seconds. | Share links, keys and numbers someone pastes elsewhere. The check on the button is the only confirmation: no pop-up. Duplicating a line is a different job with its own words. |
| Notice, NoticeLine & ResultLine | A pale box with a thin border and words only (gray, amber, red; green for a passed check); one amber line with a triangle; the green line with a check that says what an action did, red when it failed. | Notice for a message on a page or in a pop-up (red: a hard stop, amber: you may go past it, gray: information); floor size writes 16px words. NoticeLine right where a warning applies. ResultLine beside the button after an action whose result is not on the screen, since there are no success pop-ups. |

### Patterns

| Component | Use it for | When |
|---|---|---|
| AppShell & Sidebar | The beige menu column (208px, folds to a 56px strip of icons) with pages grouped by area and the area's dot, the 64px top bar with one search box, the bell and the profile circle, Lincoln's chat column beside the page, the help button; on phones a white top bar, four tabs and More, and a menu drawer. | The one layout per app. The current page is bold on a light gray tint. Chat is the only side panel besides scheduling. The help button stays bottom right until its place is redesigned. |
| Page, PageHeader & PageSection | The page frame (lists full width, records and forms in a centered 1024px column), the one-row page-title band tinted with the area's color, "Back" in small gray words above it, the list path before a record's number, and sections: a thin line above, the white card, the pale amber warning card, the beige outlined box. | Every screen starts with Page + PageHeader. Sections without a box get a thin line above; a card holds one titled block with one button at its right. The record header is being redesigned: only title, status, actions and one gray line are built. |
| Toolbar | The bar above a list: Filters and search on the left, Export to Excel and Columns on the right, the filters that are on as gray pills with an ×; plus the white BulkBar at the bottom while rows are ticked. | Above every list. DataTable draws it for you; build one yourself only around something that is not a DataTable. |
| DataTable | The shared list: a white sheet, 13px gray column names on a band that stays at the top, 48px rows, the sort arrow on the sorted column only, a funnel right of the column name, the Filters panel, Columns with a remembered layout, Export to Excel, tick boxes, rows that open with an arrow, totals, more rows as you scroll, cards on a phone. | Any list of records. Columns are declared with col.* (record, weight, money, number with a unit, date, status), not rendered by hand. Empty cells show the gray dash. |
| RecordFields, PropertyGroup, PropertyList & Timeline | The sales order layout: one white card with the record's fields in named groups (the name at the left, fields four across, 13px gray label over the value, the gray dash when empty), edited in place with "Still needed", Cancel and Save at its heading; then the record's other cards and its history. | Every record page, in one column. The record's own status is the first field of the top group. Two across in a pop-up or narrow card. |
| FormSection, FormRow & FormActions | Form layout in named groups like a record page (the name at the left, fields up to four across), with Save in a white card floating at the bottom and "Still needed: …" beside it. | Every create/edit form. Actions are Cancel + one primary; the primary waits until nothing is still needed. Destructive actions go in the header menu, not the footer. |
| StatTile & StatRow | A gray label over a big number, a thin line at the left, no box; only the number takes a color; rows of up to four that swipe sideways on a phone. | Top of a list or dashboard (the book summary), and filter tiles above a list. Never small text under the number: a second figure is a second tile. Max four. |
| List, ListRow & RowCount | Rows without columns: thin lines between them and no box, a 16px gray icon, a 14px title (orange when it is the link), a 12px gray line under it; and the gray "12 of 40 rows" line with Load more under a list. | Documents, notes, related records, what needs attention: anything without columns. Rows with columns are a DataTable or a Table. |
| EntityCard | White card for a record where the image or avatar matters; 16px title, gray line, badges, actions. | Grids of people, companies, or anything visual. If the grid has no imagery, use DataTable. |
| EmptyState & ErrorState | Empty: plain gray words (centered in a list, one line in a section). Did not load: red words and Try again; the technical text is not shown. | Every list, table and panel has both. A list that did not load is a hard stop, so it is red; an empty one is gray. |
| RecordDialog | A record opened from its number: a 768px pop-up with the kind in small gray, the number as the title, its status, "Open full page" with a new-tab icon, the three-dot menu, one gray line, then the key facts four across. | The only way a record number opens (Dec 4 rule): from a table cell, a page, Lincoln or another pop-up (with Back). Replaces the record side panel. The full page stays one click away. |
| RecordChain | The records one record belongs to, in order, with arrows between: order → shipment → invoice → reject → credit memo; small boxes with a gray name over the number, the one you are on in black, a dashed gray box for a step with no record yet. | Near the top of a record that sits in a chain (a reject, a vendor reject, a credit memo). Each step that exists is a link to its record. Not a progress bar and not a stepper for a form. |
| Heading | The four heading sizes: page title 24px, section 18px, card 16px, and the 13px gray semibold group name that is also the small label above a block (no capitals). | Every heading outside PageHeader, PageSection and RecordFields, which draw their own. A full-screen message uses the section size, a pop-up's heading the card size. |
| FoldSection | A white card whose header folds it: an arrow, the 18px title and a gray summary; buttons at the right while open. | Long record pages where some cards are read less often (lines, shipments). The summary says what is inside while folded. |
| FoldRow | One small fold inside a card or a pop-up: a gray arrow at the left that turns down when open, 14px words and gray words that stay while folded; a white outlined box, the row alone, or the amber box. | A block inside a card that most people skip (a customer's spec, material details, a forecast). A whole card that folds is a FoldSection. Closed, its fields stay in the form, and find-in-page opens it. |
| ShowMore | Long text cut to three lines with small orange "Show more" words under it, shown only when the text is longer. | Notes, terms and other free text on a record or in a card. |
| SplitPane | Two lists side by side with a grip between them: drag to give one more room, double-click for half each, arrow keys too; remembers the split. | Two lists worked together on one screen (Plan Runs). Stacks below 768px. |

### Layouts

| Component | Use it for | When |
|---|---|---|
| Option review | Review requirements and choose among offers. Supports selection, managed lots and a table with row actions. | Use for a choice between options, such as supplier offers or freight rates. Keep the requirements, alternatives and next action together. These examples use sample records and make no changes. |
| Document review | Price a quote, check a sales order against an email or compare a bill with the original invoice. | Use for a record with editable details, line items and a source. The examples use sample data. Edits stay on this page. |
| Plan review | Check a production plan or see how a scheduling change affects other work orders. | Use when a reviewer checks a proposed plan before saving it. Try a rush order or open the work order confirmation. The samples make no changes to production. |
| Related Decisions | Open a linked review without losing the selected lot or edits to the order. | Use one sidebar for the active review. Try a different lot, open Sales order, then return to the purchase. This example uses sample data. |
| Record list | Records, filters and actions from the whole page down to individual lines. | Start with one table. Add measures, tabs and selection where the workflow requires them. Try selecting lines from different vendors. Receiving and export only open sample previews. |
| Record detail | Record identity, grouped facts, linked lines and history. | Use for one record with its existing actions. Try editing terms or opening a linked order. Changes stay in this example. |
| Create and edit | A record editor with grouped fields, optional lines and a single save path. | Use for a new or existing record. Enter a name and code. The first save fails on purpose so you can retry with your entries intact. No vendor is created outside the example. |

<!-- catalog:end -->
