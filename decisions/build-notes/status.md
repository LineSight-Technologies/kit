# Status, tags and badges: report

Kit paths are under `kit/src/`. The new pieces are exported from `primitives/_erp-status.ts`, and their catalog entries are listed in `catalog/entries.erp-status.ts`. Manifest rows were changed or added with Edit only: badge, avatar, separator, skeleton, spinner and kbd changed; status-words, tag, count, step-number, locked and suggested-value added at the end of Primitives.

## 1. Decisions

- **badges-status-row** (with tables-cell-status). `StatusBadge` now renders plain words at the row's own size. Neutral statuses are gray (`text-fg-2`), may-approve ones amber, hard stops red, and green only for passed checks. No pill and no dot. The old `variant` / `shape` / `size` / `dot` props are still accepted and ignored, marked deprecated. The default status map was retoned: open, planned, in production, paid, shipped, canceled and similar are gray. File: `primitives/badge/badge.tsx`.
- **badges-status-header** (b, a Status field with the other facts). New `StatusText`. Inside a record's Status field, `muted={false}` makes plain statuses take the field value's color, while amber and red keep theirs. The page agent puts it as the first field of the top group. File: `badge.tsx`.
- **badges-status-inline**. Not a kit piece. Inside a sentence a status is a lowercase word: `getStatus(s).label.toLowerCase()`, shown in the badge entry.
- **badges-status-option**. Labels now default to sentence case ("In production") through the new `sentenceCaseStatus`, so filters and drop-downs show the same words as the lists. A British `cancelled` reads "Canceled". `titleCaseStatus` is kept. File: `badge.tsx`.
- **badges-flag-urgent** (a, with floor-floor-job-flags). New `HotTag`: filled red, flame, "HOT", sizes `sm` and `floor`. The other act-now flags are `<StatusText tone="danger" icon>` / `tone="warn"` / plain words. Files: `primitives/tag/tag.tsx`, `badge.tsx`.
- **badges-flag-fact** (a). New `TollTag`: the small plum tag (`bg-toll-soft text-toll ring-toll-line`). Other facts are words in a Notes column through `FactList` (dots between facts), with amber `StatusText` for credit hold and not pulled. Files: `tag.tsx`, `primitives/status-words/status-words.tsx`.
- **badges-category-chip** (a). Not a kit piece. Plain words in a Kind column; the badge entry says Badge never shows a kind.
- **badges-spec-chip** (a, with x-check-result). New `CheckResult`: pass is a green tick, warn an amber triangle, fail a red ×, each with words. File: `status-words.tsx`.
- **badges-unit-chip**. Not a kit piece. A small amber word under the amount ("minimum"), shown as an example in the status-words entry.
- **badges-ref-marker**. New `RefMarker`: "· Ref 533" in gray after LineSight's own number. File: `status-words.tsx`.
- **badges-filter-chip** (a, with tables-filter-chips and x-attached-chip). Badge's soft neutral is now the gray pill: `rounded-full border border-line bg-surface-2 text-fg-2`. New `onRemove` / `removeLabel` props add the ×. `FilterChip` in `patterns/toolbar` belongs to the tables agent and should copy this look (see section 3). File: `badge.tsx`.
- **badges-count-bubble** (a, with frame-tab-count). New `Count`: brackets "(12)" with commas. `waiting` shows an orange number (`bg-attention`) capped at 99+, and `corner` pins it to the bell. Tabs already draw their count the same way (the page agent's `TabsTrigger count/attention`). File: `primitives/count/count.tsx`.
- **badges-overflow-chip**. New `ShowAllButton`: "Show all 14" / "Show fewer", with aria-expanded. File: `count.tsx`.
- **badges-progress-text** (b). New `ProgressText`: "2 of 5 coils", green when complete, amber when short, gray when the total is 0. File: `status-words.tsx`.
- **badges-row-count**. Not mine. The "12 of 40 rows" line belongs to DataTable and List (tables agent). A section title's "Certificates (3)" uses `Count` or plain words, owned by PageSection (page agent).
- **badges-dot** (a). Not a kit piece in my folders. No dot: on a stat tile only the number turns amber. This needs a value tone on the page agent's StatTile.
- **badges-icon-status** (a). New `StateIcon`: Check / AlertTriangle / Ban, one per color. `StatusText icon` uses it. A late date has no icon. File: `status-words.tsx`.
- **badges-new-marker**. Not a kit piece. Plain words, "New" / "Already on file", shown as an example in the status-words entry.
- **badges-kbd** (with actions-keyboard-hint). The Kbd look is now `rounded-md`, `bg-surface-2`, `text-2xs`, `text-fg-3`. New `KbdShortcut` and `formatShortcut` write "⌘K" on a Mac and "Ctrl K" on Windows; the platform is detected after mount. File: `primitives/kbd/kbd.tsx`.
- **badges-presence-marker** (a). New `PresenceText`: "Sam has this open · 4 min" in amber with a people icon, and "you" in gray for your own. His note says the whole feature will be redesigned, so this is a stopgap. File: `status-words.tsx`.
- **badges-step-number** (a). New `StepNumber`: a 24px circle, `bg-accent text-accent-fg`, display font. File: `primitives/step-number/step-number.tsx`.
- **badges-delta-chip** (c). New `DeltaChip`: amber when more, light blue when less (`bg-info-soft text-info` on a lint-ignore line), gray when equal; "+$120.00 (+3.2%)" with a true minus sign. Flagged in section 3. File: `tag.tsx`.
- **badges-locked-marker** (with frame-access-denied and floor-scan-locked). New `Locked`:
  - On the desk, the control is disabled and inert. The wrapper can take focus, and pointing at it or focusing it shows a small black corner lock plus a tooltip, "You don't have access to: …".
  - `size="floor"` puts the control in a disabled fieldset and writes the lock and the reason on a line under it.
  - The full-page "no access" message is under Pop-ups, not mine.
  - File: `primitives/locked/locked.tsx`.
- **badges-x-quantity-chip**. Not a kit piece. Gray words through `FactList` ("3 coils · 3 setups"), shown in the status-words entry.
- **badges-x-suggestion-chip** (c). New `SuggestedValue`: "Suggested $0.5200 — contract" in 12px gray words with an orange underlined "Use". File: `primitives/suggested-value/suggested-value.tsx`.
- **Loading pieces** (frame-loading-state applied to my folders):
  - Skeleton bars are now `bg-surface-2` with no shimmer under reduced motion, and text and row bars are h-4.
  - `SkeletonTile` matches the new stat tile: a line at the left and no box.
  - `Spinner` gets a `floor` size (size-5).
  - Files: `primitives/skeleton/skeleton.tsx`, `primitives/spinner/spinner.tsx`.
- **Badge** stays for HOT, TOLL and filters. It gets `shape="pill"|"tag"` and a `floor` size, and its outline is built from the TONES list, so `toll` is covered. File: `badge.tsx`.
- **Avatar**. The fallback is never colored by name: neutral beige by default, and `variant="ink"` gives the black circle for the profile menu. `avatarToneFor` is deprecated. File: `primitives/avatar/avatar.tsx`.
- **Separator**. New `variant="strong"`: a 2px near-black line above totals (frame-divider). File: `primitives/separator/separator.tsx`.

## 2. KIT.md contract lines

- A status is words, never a pill: `<StatusBadge status>` in rows, cells and cards; `<StatusText status muted={false}>` as a record's Status field (the first field of the top group); a lowercase word inside a sentence.
- Status colors: gray by default; amber (`warn`) when someone may approve or go past it; red (`danger`) for a hard stop; green (`success`) only for a passed check. `info` and `accent` render gray. Register new statuses with `registerStatus`, never inline. Labels are sentence case.
- The only chips are `HotTag` (red, act now), `TollTag` (plum, a toll job) and `DeltaChip` (a money difference). Every other flag, kind, fact, quantity or "new" marker is words: `FactList`, `StatusText`, or a Kind / Notes column.
- A check result is `CheckResult`: a tick, triangle or × with words. A state icon is `StateIcon`: one icon per color. A late date has no icon; only the date turns amber.
- Counts are brackets in the label's own words: `Open <Count count={12}/>`. Only things waiting for you (the bell, To approve) use `<Count waiting>`, orange and capped at 99+.
- A list cut short ends in `ShowAllButton` ("Show all 14"), never "+3" or "and 3 more".
- Progress is `ProgressText` ("2 of 5 coils"), never a bar: green when complete, amber when short.
- Another number for the same thing is `RefMarker` ("· Ref 533"), in gray after LineSight's number.
- A suggested value is `SuggestedValue` under the box: gray words and an orange Use. Never a pill.
- A control the role can't use is wrapped in `Locked`, never hidden. On the desk, the reason shows when you point at it. On floor and scanner screens use `size="floor"`, which writes the reason under the control.
- Badge is for filters and attached records: the gray pill with `onRemove` / `removeLabel`. Use `shape="tag"` rarely. Badge never shows a status.
- Avatars are never colored by name: neutral by default, and `variant="ink"` for the signed-in person's menu button.
- Black circles with white words (StepNumber, ink Avatar, the Locked corner lock) use `bg-accent text-accent-fg`. Never `bg-fg text-fg-inverse`: fg-inverse means words on the night panel and stays light in dark mode.
- Kbd: `<KbdShortcut keys="mod+k"/>` for any shortcut that has a modifier key. A hint explaining a key under a box is gray words, not a Kbd.
- Loading content uses Skeleton shaped like what is coming. A Spinner appears only inside a busy button.
- `Separator variant="strong"` only where a printed form has a heavy line (above totals).

## 3. Unsettled

- **DeltaChip blue.** He picked "light blue when less", but the color rules leave blue with no meaning, and lint bans info classes. I built it as picked, on a `lint-classes-ignore` line, and flag it. If blue goes, "less" becomes `toneSoft.warn`, like "more" (the recommended answer), or gray.
- **FilterChip** (`patterns/toolbar`, tables agent) should take the picked gray pill. The pill is `rounded-full border border-line bg-surface-2 py-1 pl-2.5 pr-1.5 text-xs text-fg-2`. Inside it, the column name is `font-medium text-fg` and the × is `text-fg-3`. Badge with `onRemove` already draws it.
- **StatTile value tone** (page agent): this is how badges-dot is done, by turning only the number amber. My folders have no tile.
- **PageHeader / PropertyList** (page agent): a status after the title becomes `StatusText` as the first field. A status beside a title now renders as gray words wherever StatusBadge was used.
- **Retoned defaults change existing pages.** cancelled/canceled, draft, completed and paid used to be colored and are now gray. overdue and late are now amber; they were red. Apps that relied on the old colors must `registerStatus` overrides.
- **Icon sizes below the contract's size-3.5**: the HOT flame (size-3) and the desk corner lock glyph (size-2.5), both copied from the ERP.
- **AvatarStack "+N"** is left as it is. badges-overflow-chip says "+3" should become words, but a stack of faces has no list to open. This needs his call.
- **Presence**: his note says "who else has this open" will be redesigned as a whole. PresenceText is a stopgap.
- **Resolved:** `cn()` used to drop `text-label` / `text-title-wide` as colors. Foundations has now added the font-size group in `lib/cn.ts`.
- **Checks:** all 13 of my test files pass (140 tests). lint-classes and eslint are clean on my folders. tsc shows no errors in my files; the one remaining error is in `primitives/dropdown-menu/dropdown-menu.entry.tsx`, another area's file. I screenshotted every changed entry in light and dark. Dark mode made the ink pieces unreadable, and that is fixed.
