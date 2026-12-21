# Tables area report (Dec 20)

Folders: src/primitives/{table,pagination}, src/patterns/{data-table,toolbar,list}. Tests 94/94 pass (these folders plus src/catalog). The class lint is clean. `tsc --noEmit` shows 0 errors in the whole kit. Screenshots were taken light and dark at 1280px and at 390px (phone), with the funnel box, Filters panel, Columns menu and BulkBar opened. The vite server on 5195 is stopped.

No new top-level pieces. The new parts live in existing files and reach the root through the batch barrels: FilterPanel, FilterChips, ColumnFilterButton and ColumnsMenu in data-table; FiltersButton and ExportButton in toolbar; RowCount in list; TableTotalCell, TableTotalLabel, TableGroupRow and TableCellNote in table. So `_erp-tables.ts` and `entries.erp-tables.ts` stay empty (comment added). Manifest rows changed: table, pagination, toolbar, data-table, list (list is now named "List, ListRow & RowCount").

## 1. Decisions

- tables-list-table-surface: DataTable defaults to `variant="list"`: a white sheet `rounded-lg bg-surface-card`, the column names on a light gray band, 13px gray names. `inCard` drops the sheet and the band. Files: primitives/table/table.tsx, patterns/data-table/data-table.tsx.
- tables-list-row-density: list rows have 14px words, py-3.5 (about 48px), px-3 with first:pl-5 last:pr-5. `density="compact"` is py-2 and is never switched on automatically. Choosing when two lists share a screen is the page's job. Files: table.tsx, data-table.tsx.
- tables-list-toolbar: in the bar above the list, Filters then search sit on the left; extra actions, Export to Excel and Columns sit on the right; the filters that are on show as chips underneath. File: patterns/toolbar/toolbar.tsx (Toolbar, new FiltersButton and ExportButton), drawn by DataTable.
- tables-column-sort: a ChevronUp or ChevronDown (size-3.5) shows on the sorted column only, after the name. Other columns show no arrow. File: data-table.tsx.
- tables-column-filter-funnel: **standardized: the funnel is always RIGHT of the column name** (after the sort arrow), on right-aligned number columns too (the name and funnel group sit right-aligned; the order is never reversed). It is faint until you point at the header; when on, it is solid orange (`text-link`). Its box: "Filter · Customer", orange Select all / Invert (gray when there is nothing to do, as in the ERP), tick boxes, Clear filter. Files: data-table/filters.tsx, data-table.tsx.
- tables-filter-side-panel: `FilterPanel` is a white card at the left of the list (`md:w-60`, sticky), one section per filterable column, each with a gray name and "× clear", value counts, "Show all N" past 8. It edits the same state as the funnels and chips. `filterPanelExtra` adds a page's own sections. File: filters.tsx.
- tables-filter-chips (merged into badges/filter-chip): FilterChip is the gray pill `rounded-full border border-line bg-surface-2 py-1 pl-2.5 pr-1.5 text-xs text-fg-2`, with the column name `font-medium text-fg` and the × in `text-fg-3`. "Clear all" shows when 2 or more are on. File: toolbar.tsx. FilterChip draws the pill itself with the same classes as Badge `onRemove`; it does not reuse Badge, so the old FilterChip props (`onClick` while not applied, `size="floor"`) keep working.
- tables-columns-menu-saved-layout: `ColumnsMenu` ("Customize columns": tick to show, up and down arrows on hover to move, "Reset table to defaults"). Column edges can be dragged wider on list tables. `storageKey` saves order, shown columns, widths, sort and filters in localStorage under `ls-table:<key>`. `defaultHidden` in a column's meta sets the starting columns. `ColumnVisibilityMenu` still works (marked deprecated). File: data-table.tsx.
- tables-phone-card-rows: on list tables below 768px, `cards="auto"` turns each row into a card: the first column in semibold, the second under it, the rest as 2-across label/value pairs, an arrow when the card opens, a tick box when rows can be picked. The Columns button hides while cards show. File: data-table.tsx.
- tables-list-row-selection: `col.select()` adds a tick-box column at the left. The header box picks the rows shown; shift-click picks a range. `selectionBlockedReason` shows a faded box that says why when you point at it. Ticked rows use `bg-accent-soft` (the House rules color question still decides this). File: data-table.tsx.
- tables-expandable-rows: `renderExpanded` adds an arrow in its own narrow column at the left (after the tick boxes), turning 90 degrees when open; the opened part sits on a pale band under the row. File: data-table.tsx.
- tables-hand-built-table: `Table` defaults to `variant="inline"`: 12px gray column names, thin lines, flush inside its card, no box. `boxed` is for pickers in a pop-up; `list` matches DataTable. File: primitives/table/table.tsx.
- tables-totals-row: `TableTotalCell` (a light gray band, a 2px line above) and `TableTotalLabel` (small gray "Total"). DataTable adds a totals row from `total: true` columns, summed over the rows that match the filters. Files: table.tsx, data-table.tsx.
- tables-table-group-row: `TableGroupRow`: small gray semibold words (`text-2xs`), no band. DataTable `groupBy` uses it. Files: table.tsx, data-table.tsx.
- tables-long-list-handling: DataTable now loads more as you scroll by default: 100 rows at a time on list tables (`rowsPerLoad`), more when the end comes within 200px, or server pages through `loadMore`. Under the list, `RowCount` shows "100 of 240 rows" with a Load more button. `pagination` and `Pagination` still work (Pagination restyled: range in 12px gray, white outline previous/next, `size="floor"`). Files: data-table.tsx, list/list.tsx, pagination/pagination.tsx.
- tables-empty-row (merged into frame/empty-state): not changed here beyond the words. DataTable's empty and error states use the page area's EmptyState and ErrorState; "No rows match" comes with a Clear filters button when the list is narrowed.
- tables-loading-rows (merged into frame/loading-state): placeholder rows come from Skeleton (page area). DataTable shows 3 placeholder rows under the list while more load.
- tables-sticky-header: list tables scroll in their own box (default `maxHeight` `calc(100vh - 8rem)`), so the gray band of column names stays at the top. `maxHeight="none"` lets the page scroll, and then the names do not stay at the top. File: data-table.tsx.
- tables-excel-export: `ExportButton`: small white "Export to Excel" with a download icon and a spinner while it works. DataTable `onExport` gets `{columns, rows, values}`: the columns you see, the filtered rows, and plain export values (`meta.exportValue`). Writing the .xlsx file is the app's job. Which lists offer it is not a kit choice. Files: toolbar.tsx, data-table.tsx.
- tables-row-picker: click the row. Rows with `onClick` get a pointer and a faint orange tint when pointed at (`TableRow interactive`; `onRowClick` in DataTable). The boxed variant is for pickers in a pop-up. Files: table.tsx, data-table.tsx.
- tables-row-list: `List` draws thin lines between rows and no box. `ListRow` is borderless with a 16px gray icon, a 14px title and a 12px gray meta line. New props: `titleHref` (only the title is an orange link) and `layout="inline"`. File: list/list.tsx.
- tables-attention-rows: not a new piece; it is ListRow with a small dot as `leading`, a title with its count, a gray meta line and `href` (which brings the arrow). Example added in list.entry.tsx. Putting it on a page is the page area's job.
- tables-cell-record-link (merged into actions/record-link): `col.record({href, onOpen})` renders the actions area's `RecordLink`. table.entry uses RecordLink as well.
- tables-cell-two-line: `TableCellNote` (12px gray second line, with "use as sparingly as possible" in its JSDoc). File: table.tsx.
- tables-cell-empty-value (merged into frame/empty-value): DataTable and the `col.*` presets render `<EmptyValue/>` for null, undefined and "". In hand-built tables, use `<EmptyValue/>` in the cell.
- tables-cell-number: the `numeric` prop on TableHead and TableCell and `meta.numeric` mean right-aligned and `tabular-nums`. `col.number` / `col.money` / `col.weight` set it.
- tables-cell-units: `col.number({unit})` puts the unit after every value (a space before a word, none before a mark such as `"`). `col.weight` writes "24,180 lbs". Boxes you type into carry the unit in the column name, e.g. "Weight (lbs)" (see the editable-lines example).
- tables-cell-money (merged into frame/number-format): `col.money` uses `formatMoney` (`whole` option). Not restyled here.
- tables-cell-weight (merged into frame/e-weight-unit): `col.weight` uses `formatWeight`.
- tables-cell-date (merged into frame/date-format): `col.date` uses `formatDate` (a plain YYYY-MM-DD is read at local midnight). `relative` shows the full date and time on hover.
- tables-cell-status (merged into badges/status-row): `col.status` renders StatusBadge, which now writes plain words (status area).
- tables-cell-action: a button in a row is `Button variant="outline" size="sm"` (white, thin outline) or `IconButton variant="remove"` for delete. Example in table.entry.tsx. No new API.
- tables-cell-editable: lines you type in keep their boxes open (SimpleSelect / Input `size="sm"`, numbers `align="right"`). Example in table.entry.tsx. The dotted-underline fix-in-place for saved figures is InlineEdit (fields area).
- fields-unit-display (merged into tables/cell-units): same as tables-cell-units.
- floor-floor-table (merged into tables/hand-built-table): `Table size="floor"` and `DataTable size="floor"` mean 16px words, roomier rows, and 48 to 56px controls in the toolbar. Example "Floor table" in table.entry.tsx.
- actions-bulk-action-bar (asked of me by the lead): `BulkBar` is now the picked white card: `sticky bottom-4 rounded-lg border border-line bg-surface-card shadow-ls-3`. What is ticked is on the left (`label`, default "3 selected"), then a ghost Clear, then the buttons on the right (white outline, then one black primary, size sm). The props are unchanged. In AppShell the phone tab bar sits below the scrolling page, so `bottom-4` already clears it. DataTable shows it through `renderBulkBar`. File: toolbar.tsx.

## 2. Contract lines for KIT.md

- A list of records is a `DataTable` with columns declared through `col.*`, never a hand-built table. Inside a white card, pass `inCard`.
- Tables inside a page (lines, reports, pickers) are `Table` (default `inline`). A picker in a pop-up uses `variant="boxed"`, and a click on a row picks it.
- The bar above a list: Filters, then search, on the left; other actions, Export to Excel, then Columns on the right; the filters that are on show as gray pills with an × underneath. DataTable draws it; build it with `Toolbar` only around something that is not a DataTable.
- Sort arrow: only on the sorted column, after the name. Filter funnel: always right of the column name, on number columns too.
- Lists load more as you scroll; "X of Y rows" (`RowCount`) sits under every list with Load more while there are more. Numbered pages (`Pagination`) only where a page asks for them.
- List tables scroll in their own box so the column names stay at the top; `maxHeight="none"` gives that up.
- Every number in a table carries its unit (`col.weight`, `col.number({unit})`), right-aligned in tabular figures. Boxes you type into put the unit in the column name: "Weight (lbs)".
- An empty cell is `<EmptyValue/>`, a record number is `RecordLink`, and a status is `StatusBadge` (plain words).
- A second line in a cell (`TableCellNote`, 12px gray) only when the row cannot be read without it.
- A totals row is `TableTotalCell`/`TableTotalLabel` (gray band, small gray "Total"); group rows are `TableGroupRow` (small gray words).
- A button in a row is a white outline `sm` Button; delete is `IconButton variant="remove"`.
- Rows that open more use an arrow in its own column at the left (`renderExpanded`); tick boxes come first.
- Ticked rows bring up `BulkBar` at the bottom of the screen: what is ticked on the left, buttons on the right.
- Lists without columns are `List`/`ListRow`: thin lines between rows, no box; when the row is a file to open, the title is the orange link (`titleHref`).
- On phones list tables turn into cards by themselves (`cards="auto"`); pass `cards="never"` only for tables that must stay tables.

## 3. Unsettled

- Line color: the ERP's list uses neutral lines (ink at 10% under the names, 6% between rows: lighter and grayer). The kit uses the contract's beige `border-line` for both. If he wants the lighter ERP lines, that is a foundations token (for example a soft line); I did not add opacity modifiers.
- The sticky column names need the list's own scroll box. On by default for `variant="list"` (`calc(100vh - 8rem)`). A page that wants the whole page to scroll loses the sticky names unless the page shell makes the table's parent the scroller.
- FilterChip copies Badge's remove-pill classes rather than wrapping Badge, to keep its old props. If Badge's pill changes, FilterChip has to follow by hand.
- Ticked-row color is `bg-accent-soft` until the House rules question on the color that marks something chosen settles it (the ERP today uses pale orange).
- `rowsPerLoad` 100 and the 200px trigger distance are my defaults (the ERP shows 100 at a time); a server list must pass `loadMore`.
- Button `size="floor"` is now 56px (actions area), so floor toolbars are 56px; the brief named 48px for `size="floor"` controls. Inputs stay at 48px.
- The KIT.md row for "List & ListRow" still has the old text (I did not edit KIT.md). The manifest now says "List, ListRow & RowCount".
- Which lists get Export to Excel, and narrowing the rows automatically on the work order demand page, are app choices, not kit changes.
