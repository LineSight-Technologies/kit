# Actions slice: report

Checks: vitest on my 13 primitive folders, record-dialog and catalog all pass (152 tests). The class lint is clean apart from 4 opacity-modifier warnings (`bg-ember/40`, `bg-ember/30`, `bg-ember-deep/25`, `decoration-link/40`); these are the ERP values. tsc is clean. I screenshot every changed entry in light and dark and opened every menu, pop-up, toast and panel.

## 1. Decisions (one line each)

### Buttons, links and menus
- **actions-shared-button (a, five kinds)**: `primitives/button/button.tsx`. primary = black (`bg-accent`), outline = white with a border, ghost = no box, danger = red, and a new `warn` variant (amber). `secondary` maps to outline and `link` maps to the text-link look; both are marked deprecated in JSDoc. Words are semibold, corners 6px, the button presses down 1px.
- **actions-button-height (a, 32/36/44/56)**:
  - `button.tsx`. sm = `h-control-sm`, md = `h-control`, lg = `h-11` (44px), new `floor` = `h-control-floor-lg` (56px, 16px words, 20px icons).
  - sm and md grow to 36 and 44px under `lg`, so a finger can hit them.
- **actions-button-color-override (merge)**: not a kit change. Hand-painted buttons move to the five kinds in the ERP.
- **actions-raw-button (no pick)**: not a kit change. This is engineering cleanup in the ERP.
- **actions-icon-button (a)**: `primitives/icon-button/icon-button.tsx`.
  - Default is now a 32px ghost square with a 16px gray icon that turns beige when pointed at. The default size changed from md to sm.
  - New `remove` variant: the trash can, which turns red only when pointed at.
  - New `floor` size: 44px square, 20px icon.
- **actions-close-x (decided)**: the corner X is drawn in `dialog/dialog.tsx` (Dialog) and `sheet/sheet.tsx` (Sheet): 16px at 70%, darkening when pointed at. Floor pop-ups use a 44px bordered square. Small X's on filters and files belong to their own pieces.
- **actions-copy-button (b)**: new `primitives/copy-button/` (`CopyButton`). A 36px white bordered square; the icon turns into a check for 2 s and there is no pop-up. Floor size is 48px.
- **actions-add-row-button (a)**: no new piece. It is `<Button size="sm" variant="outline" leadingIcon={<Plus/>}>`, shown in the button entry.
- **actions-new-record-button (a)**: no new piece. It is a black md Button with a plus, shown in the button entry. Where it sits is the page agent's PageHeader.
- **actions-remove-row-button (a)**: `IconButton variant="remove"`.
- **actions-dismiss-button (a)**: Cancel and Close are outline Buttons in every entry. ConfirmDialog's Cancel is now outline.
- **actions-destructive-action (a, plain)**:
  - `DropdownMenuItem destructive` is drawn like every other line. `data-destructive` is kept for tests.
  - Before the confirm step, the action is an outline button. Red appears only on the confirm's yes button.
- **actions-record-link (a)**: new `primitives/link/` `RecordLink`.
  - Orange, always underlined with `decoration-link/40`.
  - `onOpen` runs on a plain click; ctrl/cmd click follows `href`.
- **actions-text-link (a)**: `TextLink` in the same file: orange words, underlined only when pointed at.
- **actions-open-full-page (decided)**: in the `RecordDialog` header. "Open full page" uses the TextLink look, and a separate new-tab icon link sits beside it.
- **actions-external-link (a)**: `ExternalLink`: TextLink look plus a 14px arrow-out icon and `target=_blank`. `mailto:` and `tel:` links open in place with no icon.
- **actions-menu-trigger (c, three dots on both)**: `ActionMenu variant="line"` (default: gray dots, 32px, no box) and `variant="record"` (36px white bordered square). New `size="floor"` (44px trigger).
- **actions-menu-item (a)**:
  - `dropdown-menu.tsx`: new `menuRowClass` with 13px semibold-medium words, 16px gray icons and a beige highlight.
  - New `locked` prop: a lock replaces the icon, the line fades, `title` holds the reason, selecting does nothing, and a tap writes the reason under the line.
  - Content takes `size="floor"` for 48px rows.
  - `menuItemClass` is unchanged because AppShell uses it.
- **actions-paperwork-buttons (merge)**: not mine. It belongs to fields (file upload, dictation).
- **actions-export-button (decided)**: no new piece. It is an outline sm Button with a Download icon, shown in the button entry. The table's built-in Export belongs to the tables agent.
- **actions-voice-ask-button (merge)**: not mine (frame and nav search).
- **actions-page-action-placement (a)**: not a kit change in my area. Page buttons by the title belong to PageHeader (page agent); list buttons above the table belong to Toolbar/DataTable (tables agent).
- **actions-bulk-action-bar (a, white card at the bottom)**: not changed. `BulkBar` lives in `patterns/toolbar/toolbar.tsx` (page/tables area, still the dark floating bar), so it needs to be restyled there as a white sticky card with a shadow: what is ticked on the left, buttons on the right.
- **actions-dialog-footer-layout (merge)**: see overlays-popup-footer.
- **actions-dialog-main-action (merge)**: see overlays-confirm-color. A pop-up's main button is the black Button.
- **actions-busy-state (c, spinner + "Saving…")**:
  - `button.tsx`: new `loadingText` prop. A spinner takes the icon slot, the words change, and the button stays at full colour (`disabled:opacity-100`).
  - The same applies to IconButton.
  - ConfirmDialog has a new `pendingLabel` prop ("Voiding…").
- **actions-disabled-look (decided)**: `disabled:opacity-40` on every button kind. "Still needed" sits beside Save through the `DialogFooter start` slot, using the fields agent's `StillNeeded`.
- **actions-keyboard-hint (merge)**: not mine (kbd, status agent). Tooltip and menu shortcuts use the default Kbd.

### Pop-ups, notices and messages
- **overlays-popup-width (four)**: `dialog.tsx` sizes are sm 448, md 512 (default), lg 768 and a new xl 1024.
- **overlays-popup-scroll (pinned)**:
  - `DialogContent` is a flex column capped at `100dvh-2rem`. `DialogBody` is the only part that scrolls.
  - A ResizeObserver sets `data-overflow` and adds `border-y border-line` only while there is something to scroll.
- **overlays-popup-footer (right)**: `DialogFooter` has no band: Cancel then the main button at the bottom right, stacked on a phone with the main button on top. A new `start` slot holds Delete, Back or "Still needed" at the far left.
- **overlays-popup-title (display)**: `DialogTitle` uses the heading font at 18px semibold (`text-lg`), or `text-2xl` on floor screens. New `DialogDescription` (14px gray).
- **overlays-popup-close (decided)**:
  - X, Escape and `DialogClose` close at once, or ask first when `dirty`.
  - An outside click never closes a pop-up; `closeOnOutsideClick` opts in for viewers.
- **overlays-unsaved-prompt (save)**:
  - New exported `UnsavedChangesDialog` with the ERP words: "Save your changes?", red-word "Discard changes", outline "Keep editing", and a black Save named by `saveLabel`.
  - `DialogContent dirty onSave saveLabel` wires it in. Focus lands on Keep editing.
- **overlays-confirm-step (popup)**: `confirm-dialog.tsx` is now an ordinary sm pop-up with a blurred page, the corner X back, an outline Cancel and no footer band. New `floor` prop.
- **overlays-confirm-color (by-job)**: `tone: "danger" (default) | "warn" (new, amber) | "accent" (black)`.
- **overlays-popover (compact)**:
  - `popover.tsx`: white card, `p-3`, 13px words, `shadow-ls-2`, 8px corners.
  - New `variant="list"` (`p-1`) and `collisionPadding` 8.
- **overlays-hover-help (bubble)**: `tooltip.tsx`: white bubble, thin border, 14px words, `shadow-ls-2`. The black lock bubble for locked controls is the status agent's `Locked`, built on this Tooltip.
- **overlays-record-popup (decided)**: new `patterns/record-dialog/` (`RecordDialog`, `RecordDialogFacts`).
  - 768px pop-up: small gray kind, the number as the title, status words, "Open full page" plus the new-tab icon, an `actions` slot (`ActionMenu variant="record"`), one gray line, `onBack`, and facts four across.
- **overlays-side-panel (decided)**:
  - `sheet.tsx`: the JSDoc and manifest say Lincoln chat and scheduling only. The title and X match the pop-up's, corners are `rounded-t-lg`, and the footer has no band.
  - The entry now shows Lincoln chat instead of the record peek.
- **overlays-fullscreen (decided)**: not a kit change. Scanner sheets and builder lists are app layouts; the one stretched pop-up takes `size="xl"`.
- **overlays-ask-palette (decided)**: `command-menu.tsx`.
  - Lightly dimmed page (`bg-ember-deep/25 backdrop-blur-[2px]`), window at 9vh, 720px wide, `max-h-[70vh]`, 8px corners, full screen on phones.
  - 56px input with 16px words, an X in the input row, and a beige highlight.
- **overlays-spotlight (decided)**: not built. The pulsing orange glow on a linked button is ERP behaviour (`shadow-ls-flame` exists if someone builds it).
- **overlays-print-status (decided)**: not built. Progress on a print button uses `Button loading loadingText="Printing 4 of 6…"`; the floating print card stays in the ERP.
- **overlays-toast (decided, errors only)**: `toast.tsx`.
  - `notify.success`, `info`, `warning` and `loading` are deprecated no-ops that return `""`.
  - `notify.promise` shows only the error.
  - The error box is solid red (`bg-danger text-fg-inverse`, `p-6 pr-8`, 420px, no icon) with an X and an optional action.
  - `visibleToasts={1}`. Position is top-center on phones and bottom-right otherwise.
- **overlays-notice-box (plain)**: new `primitives/notice/` `Notice`.
  - Pale box, thin border of the same tone, words only. Tones are neutral, warn, danger and success.
  - `size="floor"` uses 16px words. Optional `action` slot.
- **overlays-notice-line (decided)**: `NoticeLine` (amber line with a triangle, `size="floor"`). The red "27/30" counter belongs to the fields agent's Textarea.
- **overlays-inline-result (green)**: `ResultLine`: green with a check and `role=status`. `failed` gives a red line with no icon and `role=alert`.
- **overlays-page-message (decided)**: not mine (EmptyState/ErrorState, page agent).

### Merged into my area from other families
- **frame-sticky-bar (merge into bulk bar)**: see actions-bulk-action-bar. BulkBar is not in my folders.
- **tables-cell-record-link (merge)**: `RecordLink`. DataTable cells should use it (tables agent).
- **floor-floor-dialog-buttons (merge)**: confirm colours by job; ConfirmDialog `floor` gives 56px buttons.
- **floor-floor-inline-buttons (merge)**: Button `size="floor"` = 56px.
- **floor-floor-banners (merge)**: `Notice size="floor"`.
- **floor-floor-dialog (merge)**: `DialogContent floor` keeps the same widths, uses a 24px title (the pick says 20px, see section 3) and a 44px X; buttons are `size="floor"`.
- **floor-scan-big-button (merge)**: Button `size="floor" fullWidth`.
- **floor-scan-icon-button (merge)**: IconButton `size="floor"` (44px).
- **floor-scan-banner (merge)**: `Notice size="floor"`, with tones gray, green, amber and red.
- **floor-scan-text-link (merge)**: `TextLink`.

## 2. Rules KIT.md must now state for my area
- One black Button per screen. Every other action is `outline`. `ghost` is for quiet actions. `danger` (red) and `warn` (amber) are only the yes button of a confirm. `secondary` and `link` are deprecated.
- Button heights: sm 32 (tables, cards, "+ Add line"), md 36 (pages, pop-ups), lg 44 (builder/dock footers), floor 56 (floor screens and the scanner). Floor icon buttons are 44px.
- Busy: `loading` plus `loadingText="Saving…"`, which keeps the button at full colour. A button that cannot be pressed fades to 40%; a Save waiting on fields gets `StillNeeded` beside it.
- Icon-only controls are `IconButton` (32px ghost). The trash can on a line is `variant="remove"`. Copying is `CopyButton`. Menus are `ActionMenu`: `variant="record"` beside a record's buttons, `variant="line"` on every line.
- Destructive menu lines are plain and go last. A line your role can't use stays, with `locked="You don't have access to: …"`.
- Every record number is a `RecordLink` that opens `RecordDialog`. Words that navigate are `TextLink`; leaving the app is `ExternalLink`. Never a Button styled as a link.
- Pop-ups use Dialog sizes sm 448 / md 512 / lg 768 / xl 1024. Cancel and the main button sit bottom right; Delete, Back or StillNeeded go in `DialogFooter start`.
- Pass `dirty` when anything is typed, plus `onSave` and `saveLabel`. Clicking the dimmed page never closes a pop-up.
- Confirm = ConfirmDialog (the same pop-up, X included). Its title names the thing, one sentence gives the consequence, and the yes button names the action, coloured by `tone`.
- Sheet is only for Lincoln chat and scheduling. Forms are Dialogs; records are RecordDialog.
- No success, info or warning toasts. `notify.error` only. Show results on the page with `ResultLine`; messages on a page or in a pop-up are `Notice` (red stop, amber may go past, gray info, green passed check).
- Popover is compact (13px, 12px padding, 240–320px). Tooltip is the white 14px bubble and is never the only home for essential information.

## 3. Not settled / flags
- **Floor pop-up title**: the pick says 20px, but the type scale has no 20px. I used `text-2xl` (24px). The record pop-up number is 20px in the ERP; I used the 18px pop-up title (the closest size, and the same as every pop-up title).
- **Notice words**: the pick draws dark shades of each tone (red-800 / amber-800). The kit has no such text token, and `text-warn` on `bg-warn-soft` is about 3:1, so warn, danger and success boxes use `text-fg` words. If foundations adds `-strong` text tones, switch to them. `NoticeLine` uses `text-warn` on the page, which is also about 3:1.
- **BulkBar** (`patterns/toolbar`) still needs the picked white bottom card. That file is in the page/tables area, so I did not edit it.
- **New names**: `TextLink` (not `Link`, which would clash with router Links), `RecordDialog`, `Notice`, `NoticeLine`, `ResultLine`, `CopyButton`, `UnsavedChangesDialog`, `DialogDescription`. The manifest name of `dropdown-menu` is now "DropdownMenu & ActionMenu".
- **IconButton default size** changed from md (36px) to sm (32px), per the pick. Callers that relied on 36px should pass `size="md"`.
- **Sheet overlay**: Sheet still blurs and dims the page like a pop-up. Whether the Lincoln chat panel should dim the page was not asked.
- **Docked scheduling panel**: the resizable panel the scheduling screens use (drag the edge; rises from the bottom on phones) is not in the kit.
- **Not built**: the spotlight glow and the floating print card stay in the ERP.
- **Failures outside my folders**: the full suite shows 4 failures in `patterns/app-shell` and `patterns/data-table`. Those agents are mid-change: the app-shell test now expects a new active-row look, and the data-table test finds two "Columns" buttons. `menuItemClass` is unchanged.
- **cn.ts**: foundations has fixed the tailwind-merge font-size gap, so `text-label` no longer drops beside a text colour.
- **Formatting**: I ran `npx prettier --write` once on `toast.entry.tsx`. Prettier is not a kit dependency, so npx fetched it into its own cache; nothing was added to the project. That file is formatted at 80 columns.
