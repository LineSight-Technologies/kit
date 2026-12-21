# Page frame, navigation, sections, cards, tabs and record layouts: report

Checks: vitest on my 12 folders + catalog (128 tests), full suite 61 files / 630 tests, lint-classes clean, tsc clean.
Screenshots: every changed entry light and dark on port 5196, plus record edit mode and a 390px phone. No packages needed.

## 1. Decisions

### Page frame and navigation
- frame-page-header (one-row band): `PageHeader` draws one short row tinted with the area color (`bg-area-<area>-band`, 8px corners): title, then status/badges, then buttons pushed right. New props `area` (7 areas) and `variant` "band" | "plain". Files: patterns/page/page.tsx. Title is 24px because there is no 22px size.
- frame-record-header (decided, redesign coming): only what is decided is built: path + number large, actions right, an optional gray `meta` line. The dense header gets its own design later. File: patterns/page/page.tsx.
- frame-back-link: `back` shows small gray "← Back" above the band. It never shows the list name. `back.label` is now only the aria-label. File: patterns/page/page.tsx.
- frame-a-page-path: new `path` prop on PageHeader. Each list name is a gray link with a light slash, the same size as the title and on the same line, hidden below 640px. File: patterns/page/page.tsx.
- frame-page-width: `Page width="record"` gives a centered 1024px column (`max-w-record`). "default" is 1680px and "full" runs the full width, for lists. File: patterns/page/page.tsx.
- frame-sticky-bar (merge, actions): not built here. The bottom bar for a form is `FormActions sticky` (see forms below), and bars for selected rows belong to actions.
- frame-sidebar-nav (decided): `Sidebar` is 208px beige (`w-sidebar`) and folds to a 56px strip (`w-rail`). New pieces: `SidebarGroup area` (colored dot), the current page bold on `bg-accent-soft`, `SidebarCollapseButton` at the bottom, and `SidebarItem attention` (orange count). File: patterns/app-shell/app-shell.tsx.
- frame-top-bar (decided): new `TopBar` is 64px with one search at the left and actions at the right (e.g. "New order from email", bell, profile). It goes into `AppShell topBar`. File: patterns/app-shell/app-shell.tsx.
- frame-mobile-nav (decided): new `MobileTopBar` (white, back/menu, section name with area mark, actions), `MobileTabBar` + `MobileTab` (four tabs, then More opens the menu drawer), and a beige drawer with 44px rows. Desk chrome starts at 1024px and the tab bar shows below 768px. File: patterns/app-shell/app-shell.tsx.
- frame-nav-search: there is one search box. `TopBarSearch` ("Search or ask Lincoln", ⌘K) has a `variant="icon"` for the phone bar, and `Sidebar onSearch` adds a search icon to the folded strip. The menu has no "Find a page" box. File: patterns/app-shell/app-shell.tsx.
- frame-notification-bell (decided): new `NotificationBell`: a 36px circle on desk and a 44px square with `size="phone"`. The count uses `Count corner`. File: patterns/app-shell/app-shell.tsx.
- frame-profile-menu (decided): new `ProfileButton` (36px black circle with initials) and `ProfileMenu` (name/email header, items passed in). File: patterns/app-shell/app-shell.tsx.
- frame-chat-panel: new `ChatColumn` opens beside the page (380px, 440px from xl). It is full screen on a phone. `SidebarChatItem` ("Chat" menu row) toggles it. AppShell gets `chat`, `chatOpen`, `defaultChatOpen` and `onChatOpenChange`. File: patterns/app-shell/app-shell.tsx.
- frame-b-help-button (decided, placement to be redesigned): new `HelpButton` is a 44px round life buoy fixed at the bottom right. On phones it sits above the tab bar (`max-md:bottom-20`). It goes into AppShell `help`. File: patterns/app-shell/app-shell.tsx.
- actions-voice-ask-button (merge, nav-search): covered by `TopBarSearch`, `ChatColumn` and `HelpButton` above.

### Sections, cards, tabs and record layouts
- frame-record-layout (decided): new `RecordFields` is the one white card with a title, an Edit button, and an edit mode with "Still needed: …" / Cancel / Save at the heading. New `PropertyGroup` is a named group: name at the left, fields four across. The other cards and History go below. File: patterns/detail-panel/detail-panel.tsx.
- frame-key-value (decided): `Property` is a 13px gray label over its value, with `EmptyValue` dash when empty. `PropertyList columns` now goes up to 4, and 2 across in pop-ups. Floor screens use the same piece. File: patterns/detail-panel/detail-panel.tsx.
- frame-card (warning = whole card pale amber): `PageSection variant="card" tone="warn" | "danger"` gives an amber outline, pale fill and dark amber words. File: patterns/page/page.tsx.
- frame-card-title (merge, heading): a card title is the 16px heading in `PageSection` card and in `Heading level="card"`.
- frame-c-card-header (decided): the card header row is the title at the left and one action at the right, then an 8px gap (`gap-2`). Files: patterns/page/page.tsx, patterns/fold-section.
- frame-bordered-box: `PageSection variant="box"` has 8px corners, a beige outline, no fill, and a 13px gray label. File: patterns/page/page.tsx.
- frame-section-no-box: `PageSection variant="plain"` puts a thin beige line above the 18px heading. File: patterns/page/page.tsx.
- frame-heading (four sizes): new `Heading level="page" | "section" | "card" | "group"` (24/18/16/13px gray semibold). Files: patterns/heading/*.
- frame-eyebrow-label: `Heading level="group"` is 13px gray semibold with no capitals. The same style names `PropertyGroup` and `FormSection`. Files: patterns/heading, detail-panel, form.
- frame-divider: no kit change from me. The thin line is `border-line` and the heavier line above totals is `Separator variant="strong"` (primitives area).
- frame-fold-section: new `FoldSection`: a white card whose header has an arrow, an 18px title and a gray summary that stays when folded. Its buttons show only while open. Files: patterns/fold-section/*.
- frame-collapsed-preview (decided): new `ShowMore` cuts text to 3 lines (`lines` 2–6) with small orange "Show more"/"Show less", shown only when the text is longer. Files: patterns/show-more/*.
- frame-split-pane (decided): new `SplitPane` ports Plan Runs: drag handle, double-click or Enter for half each, arrow keys, `storageKey` to remember the split. It stacks below 768px. Files: patterns/split-pane/*.
- frame-tabs (decided): `TabsList` underline is now 14px gray, and the chosen tab is semibold black with a 2px line under it. New `size="floor"`. The old `variant="pill"` is deprecated and now draws the joined segmented strip. Files: primitives/tabs/*.
- frame-tab-count (merge, count bubble): `TabsTrigger count` renders `Count` as "(12)". New `attention` turns only the number orange. File: primitives/tabs/tabs.tsx.
- frame-stat-tile: `StatTile` is a 13px gray label over a big number with a thin left line and no box. It never has a line of text underneath: `unit` sits beside the number, and the deprecated `delta` is shown beside it too. New props `tone` (only the number turns amber/red), `pressed` and `size="floor"`. Loading uses shimmer bars. File: patterns/stat/stat.tsx.
- frame-c-book-summary (merge, stat-tile): `StatRow` is one row that scrolls sideways on phones and a grid from 640px. File: patterns/stat/stat.tsx.
- frame-c-record-book (merge, page-header): a list page is `Page width="full"` + `PageHeader` band. That is an example in the page entry, not a separate piece.
- frame-c-attention-list (decided): not a kit change. It is a page composition (white card + list rows + status dots). No new piece.
- frame-c-margin-panel (decided, kept): not a kit change. It is a page composition inside a white card.
- frame-c-attachments-panel (decided, kept): not a kit change. It is the ERP's own pop-up.
- frame-c-history-panel (decided): a `PageSection` card with `Timeline`, titled "History" with `Count`. The red override pill becoming amber words belongs to the status area. Example in patterns/detail-panel/detail-panel.entry.tsx.
- frame-c-recipients-card (decided): not a kit change beyond using the standard card (`PageSection variant="card"`).
- frame-c-whats-new-card (decided, kept): not a kit change. It is a Dialog composition.
- frame-empty-state: `EmptyState` is plain gray words. New `hint` line, `size="inline"` for one gray line inside a section, and the icon is deprecated and drawn without its frame. File: patterns/empty-state/empty-state.tsx.
- frame-loading-state: not mine. Shimmer bars are `Skeleton` (primitives). `StatTile loading` uses it.
- frame-error-page: `ErrorState` says "This could not load" in red words with a Try again button. `size="inline"` gives one red line in a section. The `error` text is never shown. File: patterns/empty-state/empty-state.tsx.
- frame-access-denied (merge, locked marker): not built here. It is the status area's `Locked` and the full-page message from the pop-ups/messages area.
- tables-empty-row (merge, empty-state): the table uses `EmptyState`. No table change from me.
- tables-loading-rows (merge, loading-state): `Skeleton` (not mine).
- floor-floor-stat-tile (merge, stat-tile): `StatTile size="floor"`.
- floor-floor-cards (merge, card): the floor uses the same white card (`PageSection card`, `EntityCard` on `bg-surface-card`). The paused/chosen colors belong to other areas.
- floor-scan-fact (merge, key-value): `PropertyList columns={2}`. A floor-sized label/value is not built yet, so floor screens use the default size for now.
- floor-scan-loading (merge, loading-state): `Skeleton` (not mine).
- Also changed: `EntityCard` on `bg-surface-card` with a 16px title and made-up names; `FormSection` as a named group; `FormRow columns={4}`; `FormActions stillNeeded`/`size`/sticky floating white card (Cancel is outline).

Barrels: patterns/_erp-page.ts (Heading, FoldSection, ShowMore, SplitPane) and catalog/entries.erp-page.ts. New exports on existing pieces flow through the batch barrels. Manifest rows updated: tabs, app-shell, page, detail-panel, form, stat, entity-card, empty-state. Added: heading, fold-section, show-more, split-pane.

## 2. Rules KIT.md must now state

- Every page title is `PageHeader`: one short row tinted with its `area` color, buttons pushed right. Do not hand-build title bars.
- The way back is `back` and always reads "← Back", never the list name.
- A record's title starts with its list path: `path={[{label:"Sales Orders", href}]}`. It is hidden on phones.
- Record and form pages use `Page width="record"` (1024px centered). Lists use `width="full"`.
- Record facts use `RecordFields` + `PropertyGroup`: group name at the left, four across, edited in place, Still needed / Cancel / Save at the heading. The record's own status is the first field (`StatusText muted={false}`), not a badge beside the title.
- A card that holds a warning is `PageSection variant="card" tone="warn"`: the whole card turns amber. Red (`tone="danger"`) is only for a hard stop.
- A section without a card is `PageSection variant="plain"` (thin line above). A box inside a card is `variant="box"`.
- There are four heading sizes (`Heading`): page 24, section 18, card 16, group 13 gray semibold. No capitals on labels.
- Forms are `FormSection` named groups. Save goes in `FormActions sticky` with `stillNeeded`, and the primary button stays off until nothing is missing.
- A headline number is `StatTile`: label over number, thin left line. Never put a line of text under the number. Only the number takes a tone.
- Tabs are the underline row. Counts are in brackets via `count`. An orange number (`attention`) only where records wait for you. Views inside a card are `Segmented`, not tabs.
- Empty is plain gray words (`EmptyState`). Failed is red words + Try again (`ErrorState`), with no technical error text. Loading is `Skeleton`.
- The shell is a 208px menu folding to 56px, a 64px `TopBar` with one search box, a bell and a profile circle. `ChatColumn` is the only side panel besides scheduling. Phones get `MobileTopBar` + `MobileTabBar` + drawer, all 44px targets. Desk chrome starts at 1024px and the tab bar shows below 768px.
- Long free text uses `ShowMore`. Two lists worked together use `SplitPane`.

## 3. Unsettled

- Record header: a separate design was asked for. Only the decided parts are built.
- Help button placement: he will redesign it. It sits bottom right for now and moves above the tab bar on phones. Its active state is black accent; the ERP uses orange.
- The band title is 24px (22px is not one of the eight sizes).
- The back link sits above the band so the band stays one row. The record `meta` line sits under the band.
- Breakpoints moved to match the ERP: desk chrome at 1024px (was 768px).
- The warn-card words use `color-mix(... var(--ls-warn) 55%, var(--ls-fg))`. It is a candidate for a `warn-fg` token.
- Chat column resizing from the ERP is not ported.
- Full-page no-access is left to `Locked` + the page message piece.
- Floor-sized label/value pairs are not built.
- No packages needed.
