"use client";

import * as React from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnSizingState,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type Table as TanstackTable,
  type VisibilityState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronRight, ChevronUp, RotateCcw, Settings2 } from "lucide-react";
import { cn } from "../../lib/cn";
import { formatRelative, toDate } from "../../lib/date";
import { formatDate, formatDateTime, formatMoney, formatWeight, type DateInput } from "../../lib/format";
import { StatusBadge } from "../../primitives/badge/status";
import { Button } from "../../primitives/button/button";
import { Checkbox } from "../../primitives/checkbox/checkbox";
import { ActionMenu, type ActionMenuItem } from "../../primitives/dropdown-menu/dropdown-menu";
import { EmptyValue } from "../../primitives/empty-value/empty-value";
import { Input } from "../../primitives/input/input";
import { RecordLink } from "../../primitives/link/link";
import { Pagination } from "../../primitives/pagination/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "../../primitives/popover/popover";
import { Skeleton, SkeletonRow } from "../../primitives/skeleton/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableGroupRow,
  TableHead,
  TableHeader,
  TableRow,
  TableTotalCell,
  TableTotalLabel,
  type TableVariant,
} from "../../primitives/table/table";
import { Tooltip } from "../../primitives/tooltip/tooltip";
import { EmptyState, ErrorState } from "../empty-state/empty-state";
import { RowCount } from "../list/list";
import { ExportButton, FiltersButton, SearchInput, Toolbar } from "../toolbar/toolbar";
import {
  ACTIONS_ID,
  EXPAND_ID,
  SELECT_ID,
  UTILITY_IDS,
  columnId,
  columnLabel,
  columnValue,
  metaOf,
  orderColumns,
  type ColumnFilterKind,
  type DataTableColumn,
  type DataTableColumnMeta,
  type FilterOption,
} from "./columns";
import {
  ColumnFilterButton,
  FilterChips,
  FilterPanel,
  countActiveFilters,
  getFilterableColumns,
  isFilterActive,
  matchesFilter,
  type ColumnFilterValue,
  type ColumnFilters,
} from "./filters";
import { useKitLabels, type KitLabels } from "../../lib/labels";

export type { ColumnDef, Row, RowSelectionState, SortingState, VisibilityState, ColumnSizingState };
export { createColumnHelper };
export type { DataTableColumn, DataTableColumnMeta, ColumnFilterKind, FilterOption };
export {
  ColumnFilterButton,
  FilterChips,
  FilterEditor,
  FilterPanel,
  FilterPanelSection,
  applyFilters,
  filterSummary,
  isFilterActive,
  type ColumnFilterButtonProps,
  type ColumnFilterValue,
  type ColumnFilters,
  type FilterChipsProps,
  type FilterEditorProps,
  type FilterPanelProps,
  type FilterPanelSectionProps,
  type FilterableColumn,
} from "./filters";

const EMPTY_CELL = <EmptyValue />;

/* ------------------------------------------------------------------------------------------------ */
/* col — column presets                                                                              */
/* ------------------------------------------------------------------------------------------------ */

type Key<T> = Extract<keyof T, string>;
type Accessor<T, V> = Key<T> | ((row: T) => V);

export interface ColOptions {
  /** Required when the accessor is a function. Defaults to the key. */
  id?: string;
  /** Width in px. Unset columns share the remaining width. People can still widen a column by its edge. */
  size?: number;
  /** Default true. */
  sortable?: boolean;
  /** Default true; false keeps the column out of the Columns menu. */
  hideable?: boolean;
  /** Starts hidden; the person can turn it on in the Columns menu. */
  defaultHidden?: boolean;
  /** Classes for the body cells. */
  className?: string;
  /** Gives the column a funnel beside its name and a section in the Filters panel. */
  filter?: ColumnFilterKind;
  /** Values for a `select` filter. Omit to offer the values found in the rows. */
  filterOptions?: (string | FilterOption)[];
}

export interface NumberColOptions extends ColOptions {
  /** Fixed decimals, e.g. 4 for gauge. Defaults to the value's own precision (up to 3). */
  digits?: number;
  /** Full control over the text. Wins over `digits` and `unit`. */
  format?: (value: number) => string;
  /**
   * The unit written with every number (Dec 20 pick: a unit with every number in a table): "pcs" → "12 pcs",
   * '"' → '48"', "%" → "12%". A word gets a space before it; a mark does not.
   */
  unit?: string;
  /** Adds this column to the totals row: `true` sums it, or pass your own. */
  total?: boolean | ((rows: unknown[]) => React.ReactNode);
}

export interface MoneyColOptions extends ColOptions {
  /** Whole dollars (dashboards). Records keep cents. */
  whole?: boolean;
  /** Adds this column to the totals row: `true` sums it, or pass your own. */
  total?: boolean | ((rows: unknown[]) => React.ReactNode);
}

export interface WeightColOptions extends ColOptions {
  /** Adds this column to the totals row: `true` sums it, or pass your own. */
  total?: boolean | ((rows: unknown[]) => React.ReactNode);
}

export interface DateColOptions extends ColOptions {
  /** Show "3 days ago" with the date and time in a tooltip. */
  relative?: boolean;
  /** Reference time for `relative`; defaults to now. */
  now?: DateInput;
}

export interface RecordColOptions<T> extends ColOptions {
  /** The record's own page: the number is a link (middle-click opens a tab). */
  href?: (row: T) => string | undefined;
  /** Opens the record in a pop-up (the record pop-up, not a side panel). Used when there is no `href`. */
  onOpen?: (row: T) => void;
}

function define<T>(
  accessor: Accessor<T, unknown>,
  header: string,
  opts: ColOptions,
  rest: Partial<DataTableColumn<T>>,
  meta: DataTableColumnMeta,
): DataTableColumn<T> {
  const id = opts.id ?? (typeof accessor === "string" ? accessor : undefined);
  if (!id) throw new Error("col: pass `id` when the accessor is a function");
  const access = typeof accessor === "string" ? { accessorKey: accessor } : { accessorFn: accessor };
  return {
    id,
    ...access,
    header,
    size: opts.size,
    enableSorting: opts.sortable ?? true,
    enableHiding: opts.hideable ?? true,
    ...rest,
    meta: {
      ...meta,
      ...(opts.filter ? { filter: opts.filter } : {}),
      ...(opts.filterOptions ? { filterOptions: opts.filterOptions } : {}),
      ...(opts.defaultHidden ? { defaultHidden: true } : {}),
      className: cn(meta.className, opts.className),
    },
  } as DataTableColumn<T>;
}

function isBlank(v: unknown): boolean {
  return v === null || v === undefined || v === "";
}

function withUnit(text: string, unit: string | undefined): string {
  if (!unit) return text;
  return /^[A-Za-z]/.test(unit) ? `${text} ${unit}` : `${text}${unit}`;
}

function sumTotal<T>(def: () => DataTableColumn<T>, fmt: (n: number) => string) {
  return (rows: unknown[]) => {
    const column = def();
    let sum = 0;
    for (const r of rows) {
      const v = columnValue(column, r as T);
      if (typeof v === "number" && !Number.isNaN(v)) sum += v;
    }
    return fmt(sum);
  };
}

function totalOf<T>(
  total: boolean | ((rows: unknown[]) => React.ReactNode) | undefined,
  column: () => DataTableColumn<T>,
  fmt: (n: number) => string,
): DataTableColumnMeta["total"] {
  if (!total) return undefined;
  return typeof total === "function" ? total : sumTotal(column, fmt);
}

/**
 * Column presets. `col.text("customer", "Customer")`, `col.record("number", "Order", { href })`,
 * `col.weight("lbs", "Weight", { total: true })`, `col.money("amount", "Amount")`,
 * `col.number("pieces", "Pieces", { unit: "pcs" })`, `col.status("status", "Status")`,
 * `col.date("shipDate", "Ship date")`, `col.actions((row) => [...])`, `col.select()`.
 * An empty cell shows the gray dash (EmptyValue) in every preset.
 */
export const col = {
  text<T>(accessor: Accessor<T, unknown>, header: string, opts: ColOptions = {}): DataTableColumn<T> {
    return define<T>(
      accessor,
      header,
      opts,
      { cell: (ctx) => (isBlank(ctx.getValue()) ? EMPTY_CELL : String(ctx.getValue())) },
      { truncate: true },
    );
  },

  /** A record number (SO 10234, WO-07006) in orange, underlined: opens the record. */
  record<T>(accessor: Accessor<T, unknown>, header: string, opts: RecordColOptions<T> = {}): DataTableColumn<T> {
    const { href, onOpen, ...base } = opts;
    return define<T>(
      accessor,
      header,
      base,
      {
        cell: (ctx) => {
          const v = ctx.getValue();
          if (isBlank(v)) return EMPTY_CELL;
          const row = ctx.row.original;
          const url = href?.(row);
          if (!url && !onOpen) return <span className="text-link">{String(v)}</span>;
          return (
            <RecordLink href={url ?? "#"} onOpen={onOpen ? () => onOpen(row) : undefined}>
              {String(v)}
            </RecordLink>
          );
        },
      },
      {},
    );
  },

  number<T>(accessor: Accessor<T, number | null | undefined>, header: string, opts: NumberColOptions = {}): DataTableColumn<T> {
    const { digits, format, unit, total, ...base } = opts;
    const fmt =
      format ??
      ((n: number) =>
        withUnit(
          n.toLocaleString("en-US", digits == null ? { maximumFractionDigits: 3 } : { minimumFractionDigits: digits, maximumFractionDigits: digits }),
          unit,
        ));
    const column: DataTableColumn<T> = define<T>(
      accessor,
      header,
      base,
      {
        cell: (ctx) => {
          const v = ctx.getValue() as number | null | undefined;
          return v == null || Number.isNaN(v) ? EMPTY_CELL : fmt(v);
        },
      },
      { numeric: true, total: totalOf<T>(total, () => column, fmt) },
    );
    return column;
  },

  /** Dollars with cents ("$10,240.23"); `whole` drops the cents. Right-aligned. */
  money<T>(accessor: Accessor<T, number | null | undefined>, header: string, opts: MoneyColOptions = {}): DataTableColumn<T> {
    const { whole, total, ...base } = opts;
    const fmt = (n: number) => formatMoney(n, { whole });
    const column: DataTableColumn<T> = define<T>(
      accessor,
      header,
      base,
      {
        cell: (ctx) => {
          const v = ctx.getValue() as number | null | undefined;
          return v == null || Number.isNaN(v) ? EMPTY_CELL : fmt(v);
        },
      },
      { numeric: true, total: totalOf<T>(total, () => column, fmt) },
    );
    return column;
  },

  /** Pounds: "24,180 lbs". Right-aligned. */
  weight<T>(accessor: Accessor<T, number | null | undefined>, header: string, opts: WeightColOptions = {}): DataTableColumn<T> {
    const { total, ...base } = opts;
    const column: DataTableColumn<T> = define<T>(
      accessor,
      header,
      base,
      {
        cell: (ctx) => {
          const v = ctx.getValue() as number | null | undefined;
          return v == null || Number.isNaN(v) ? EMPTY_CELL : formatWeight(v);
        },
      },
      { numeric: true, total: totalOf<T>(total, () => column, formatWeight) },
    );
    return column;
  },

  /** A status as plain words (StatusBadge). */
  status<T>(accessor: Accessor<T, string | null | undefined>, header: string, opts: ColOptions = {}): DataTableColumn<T> {
    return define<T>(
      accessor,
      header,
      opts,
      {
        cell: (ctx) => {
          const v = ctx.getValue() as string | null | undefined;
          return isBlank(v) ? EMPTY_CELL : <StatusBadge status={String(v)} />;
        },
      },
      {},
    );
  },

  /** "Dec 22, 2026". `relative` shows "3 days ago" with the date and time in a tooltip. */
  date<T>(accessor: Accessor<T, DateInput | null | undefined>, header: string, opts: DateColOptions = {}): DataTableColumn<T> {
    const { relative = false, now, ...base } = opts;
    const read = typeof accessor === "string" ? (row: T) => row[accessor] as unknown as DateInput | null | undefined : accessor;
    return define<T>(
      (row: T) => {
        const raw = read(row);
        if (raw == null || raw === "") return null;
        // A plain business date ("2026-12-22") is that day everywhere: local midnight, not UTC.
        return typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T00:00:00`) : toDate(raw);
      },
      header,
      { ...base, id: base.id ?? (typeof accessor === "string" ? accessor : undefined) },
      {
        sortingFn: "datetime",
        cell: (ctx) => {
          const d = ctx.getValue() as Date | null;
          if (!d || Number.isNaN(d.getTime())) return EMPTY_CELL;
          const iso = d.toISOString();
          if (!relative) return <time dateTime={iso}>{formatDate(d)}</time>;
          return (
            <Tooltip content={formatDateTime(d)}>
              <time dateTime={iso} className="underline-offset-2 hover:underline">
                {formatRelative(d, now)}
              </time>
            </Tooltip>
          );
        },
      },
      { truncate: false },
    );
  },

  /** Appends a row-actions column: an `ActionMenu` built from `items(row)`. */
  actions<T>(items: (row: T) => ActionMenuItem[]): DataTableColumn<T> {
    return {
      id: ACTIONS_ID,
      header: () => <KitWord word="actions" className="sr-only" />,
      cell: ({ row }) => <RowActionMenu items={items(row.original)} />,
      size: 48,
      enableSorting: false,
      enableHiding: false,
      enableResizing: false,
      meta: { className: "w-12 py-0 text-right", headerClassName: "w-12" } satisfies DataTableColumnMeta,
    };
  },

  /**
   * The tick-box column. `DataTable` adds it for you when `enableRowSelection` is set. The header box picks
   * every row shown; shift-click picks a range; a row that cannot be picked shows a faded box.
   */
  select<T>(): DataTableColumn<T> {
    return {
      id: SELECT_ID,
      header: ({ table }) => {
        const m = tableMeta(table);
        const rows = (m?.shownRows ?? table.getRowModel().rows).filter((r) => r.getCanSelect());
        const all = rows.length > 0 && rows.every((r) => r.getIsSelected());
        const some = rows.some((r) => r.getIsSelected());
        return (
          <LabelledCheckbox
            word="selectAllRows"
            checked={all}
            indeterminate={some && !all}
            disabled={rows.length === 0}
            onCheckedChange={(v) => {
              const next = { ...table.getState().rowSelection };
              for (const r of rows) {
                if (v === true) next[r.id] = true;
                else delete next[r.id];
              }
              table.setRowSelection(next);
            }}
          />
        );
      },
      cell: ({ row, table }) => {
        const m = tableMeta(table);
        const reason = m?.blockedReason?.(row.original);
        const box = (
          <LabelledCheckbox
            word="selectRow"
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onClick={(e) => {
              if (m?.onCheckboxClick?.(row, e)) e.preventDefault();
            }}
            onCheckedChange={(v) => row.toggleSelected(v === true)}
          />
        );
        return reason ? (
          <span title={reason} className="inline-flex">
            {box}
          </span>
        ) : (
          box
        );
      },
      size: 40,
      enableSorting: false,
      enableHiding: false,
      enableResizing: false,
      meta: { className: "w-10 pr-0 align-middle", headerClassName: "w-10 pr-0" } satisfies DataTableColumnMeta,
    };
  },
};

/** What DataTable hands its own columns through TanStack's table meta. */
interface DataTableMetaInternal<T = unknown> {
  shownRows?: Row<T>[];
  blockedReason?: (row: T) => string | null | undefined;
  onCheckboxClick?: (row: Row<T>, e: React.MouseEvent) => boolean;
  expanded?: Record<string, boolean>;
  toggleExpanded?: (id: string) => void;
  canExpand?: (row: T) => boolean;
}

function tableMeta<T>(table: TanstackTable<T>): DataTableMetaInternal<T> | undefined {
  return table.options.meta as DataTableMetaInternal<T> | undefined;
}

type KitWordKey = { [K in keyof KitLabels]: KitLabels[K] extends string ? K : never }[keyof KitLabels];

/** One kit word in a span. Column headers and cells are plain functions, so the word is read in here. */
function KitWord({ word, className }: { word: KitWordKey; className?: string }) {
  const labels = useKitLabels();
  return <span className={className}>{labels[word]}</span>;
}

function LabelledCheckbox({ word, ...props }: { word: KitWordKey } & React.ComponentProps<typeof Checkbox>) {
  const labels = useKitLabels();
  return <Checkbox aria-label={labels[word]} {...props} />;
}

function RowActionMenu({ items }: { items: ActionMenuItem[] }) {
  const labels = useKitLabels();
  return <ActionMenu items={items} label={labels.rowActions} />;
}

function ExpandButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  const labels = useKitLabels();
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={open ? labels.hideDetails : labels.showDetails}
      onClick={onClick}
      className="inline-flex size-5 items-center justify-center rounded-sm text-fg-3 outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus"
    >
      <ChevronRight aria-hidden="true" className={cn("size-4 transition-transform duration-150", open && "rotate-90")} />
    </button>
  );
}

function expandColumn<T>(): DataTableColumn<T> {
  return {
    id: EXPAND_ID,
    header: () => <KitWord word="details" className="sr-only" />,
    cell: ({ row, table }) => {
      const m = tableMeta(table);
      if (m?.canExpand && !m.canExpand(row.original)) return null;
      const open = !!m?.expanded?.[row.id];
      return <ExpandButton open={open} onClick={() => m?.toggleExpanded?.(row.id)} />;
    },
    size: 36,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    meta: { className: "w-9 pl-2 pr-0", headerClassName: "w-9 pl-2 pr-0" } satisfies DataTableColumnMeta,
  };
}

/* ------------------------------------------------------------------------------------------------ */
/* State helpers                                                                                     */
/* ------------------------------------------------------------------------------------------------ */

/** Controlled when `value` is given, otherwise internal; TanStack updaters resolve against the latest value. */
function useControllable<S>(value: S | undefined, defaultValue: S | (() => S), onChange?: (next: S) => void): [S, OnChangeFn<S>] {
  const [internal, setInternal] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as S) : internal;
  const currentRef = React.useRef(current);
  currentRef.current = current;
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const set = React.useCallback<OnChangeFn<S>>(
    (updater) => {
      const next = typeof updater === "function" ? (updater as (old: S) => S)(currentRef.current) : updater;
      currentRef.current = next;
      if (!controlled) setInternal(next);
      onChangeRef.current?.(next);
    },
    [controlled],
  );
  return [current, set];
}

function useMediaQuery(query: string, enabled: boolean): boolean {
  const [matches, setMatches] = React.useState(() => enabled && typeof window !== "undefined" && !!window.matchMedia?.(query).matches);
  React.useEffect(() => {
    if (!enabled || typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia(query);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, [query, enabled]);
  return enabled && matches;
}

/** Calls `onHit` when the sentinel comes within 200px of view (of `root`, or the screen). */
function useSentinel<E extends Element>(enabled: boolean, onHit: () => void, root: React.RefObject<HTMLElement | null> | null, version: unknown) {
  const ref = React.useRef<E>(null);
  const hit = React.useRef(onHit);
  hit.current = onHit;
  React.useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && hit.current(), {
      root: root?.current ?? null,
      rootMargin: "200px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled, root, version]);
  return ref;
}

interface SavedLayout {
  order?: string[];
  visibility?: VisibilityState;
  sizing?: ColumnSizingState;
  sorting?: SortingState;
  filters?: ColumnFilters;
}

const storageName = (key: string) => `ls-table:${key}`;

function readLayout(key: string | undefined): SavedLayout {
  if (!key || typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(storageName(key));
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return parsed && typeof parsed === "object" ? (parsed as SavedLayout) : {};
  } catch {
    return {};
  }
}

function writeLayout(key: string, layout: SavedLayout) {
  try {
    window.localStorage.setItem(storageName(key), JSON.stringify(layout));
  } catch {
    // Storage full or blocked: the layout simply is not remembered.
  }
}

function clearLayout(key: string) {
  try {
    window.localStorage.removeItem(storageName(key));
  } catch {
    // Nothing to clear.
  }
}

const INTERACTIVE = "button, a:not([data-row-link]), input, select, textarea, label, [role=menuitem], [role=checkbox], [role=switch]";

function fromInteractive(e: React.SyntheticEvent): boolean {
  const target = e.target as HTMLElement | null;
  return !!target && target !== e.currentTarget && !!target.closest(INTERACTIVE);
}

function plainClick(e: React.MouseEvent): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/** A value as a spreadsheet cell. */
function exportCell(v: unknown): string | number | boolean | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "number" || typeof v === "boolean" || typeof v === "string") return v;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);
  return String(v);
}

/* ------------------------------------------------------------------------------------------------ */
/* DataTable                                                                                         */
/* ------------------------------------------------------------------------------------------------ */

export interface DataTablePagination {
  /** 1-based. */
  page: number;
  pageSize: number;
  /** Server-side total. Omit to page `data` on the client. */
  total?: number;
  onPageChange: (page: number) => void;
  /** When omitted the page-size select is not shown. */
  onPageSizeChange?: (pageSize: number) => void;
}

/** A list the server pages: rows already in `data`, more fetched as the person scrolls. */
export interface DataTableLoadMore {
  /** More rows exist past the ones in `data`. */
  hasMore: boolean;
  /** A page is being fetched: three placeholder rows show under the list. */
  loading?: boolean;
  /** Rows in all, for "200 of 4,512 rows". */
  total?: number;
  onLoadMore: () => void;
}

/** What `onExport` receives: the columns and rows the person sees, in their order. */
export interface DataTableExport<T> {
  columns: { id: string; label: string }[];
  /** Every row the filters and search leave in, sorted — not just the ones scrolled into view. */
  rows: T[];
  /** One array per row, in `columns` order: numbers stay numbers, dates are YYYY-MM-DD. */
  values: (string | number | boolean | null)[][];
}

export interface DataTableProps<T> extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  columns: DataTableColumn<T>[];
  data: T[];
  /** Stable ids keep selection correct across sorting and paging. Defaults to the row index. */
  getRowId?: (row: T, index: number) => string;
  /** Replaces the body with `skeletonRows` placeholder rows. */
  loading?: boolean;
  skeletonRows?: number;
  /** Any truthy value renders an ErrorState in the body. */
  error?: unknown;
  onRetry?: () => void;
  /** Body content when there are no rows. Defaults to an EmptyState. */
  empty?: React.ReactNode;

  /** `list` (default): the shared main list. `inline`: a table inside a page or card. `boxed`: a picker in a pop-up. */
  variant?: TableVariant;
  /** A list inside a white card: no sheet, no band. */
  inCard?: boolean;
  /** `floor`: floor screens — 16px rows and 48px toolbar controls. */
  size?: "desk" | "floor";

  sorting?: SortingState;
  defaultSorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  /** The server sorts: header clicks only report through `onSortingChange`. */
  manualSorting?: boolean;

  /** Shows the search box in the toolbar. Without `manualFiltering` it searches every column's value. */
  searchable?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  defaultSearchValue?: string;
  onSearchChange?: (value: string) => void;
  /** The text search looks in, per row. Defaults to every data column's value. */
  searchText?: (row: T) => string;

  /** Filters by column id (columns with `meta.filter`). Edited by the funnels, the Filters panel and the chips. */
  columnFilters?: ColumnFilters;
  defaultColumnFilters?: ColumnFilters;
  onColumnFiltersChange?: (filters: ColumnFilters) => void;
  /** The server searches and filters: the table only reports, and shows `data` as given. */
  manualFiltering?: boolean;
  /** The Filters panel at the left of the list. */
  filterPanelOpen?: boolean;
  defaultFilterPanelOpen?: boolean;
  onFilterPanelOpenChange?: (open: boolean) => void;
  /** Sections the page adds to the top of the Filters panel (filters it runs itself). */
  filterPanelExtra?: React.ReactNode;
  /** Chips for the page's own filters, before the column chips. */
  filterChipsExtra?: React.ReactNode;
  /** How many of the page's own filters are on, for "Filters (2)". */
  extraFilterCount?: number;
  /** "Clear all" also clears the page's own filters through this. */
  onClearAllFilters?: () => void;

  /** Adds "Export to Excel" to the toolbar, left of Columns. Gets the columns and rows the person sees. */
  onExport?: (data: DataTableExport<T>) => void | Promise<unknown>;
  /** The Columns button: tick to show, arrows to move, reset. Default true for `list`. */
  columnsMenu?: boolean;
  /** The page's own buttons, right side of the toolbar, before Export. */
  toolbarActions?: React.ReactNode;
  /** `false` hides the toolbar even when it has something to show. */
  toolbar?: boolean;
  /**
   * Remembers the person's layout in this browser under this name: column order, shown columns, widths,
   * sorting and filters. Controlled props still win.
   */
  storageKey?: string;
  columnOrder?: string[];
  onColumnOrderChange?: (order: string[]) => void;
  columnSizing?: ColumnSizingState;
  onColumnSizingChange?: (sizing: ColumnSizingState) => void;
  /** Drag a column's right edge to widen it. Default true for `list`. */
  enableColumnResizing?: boolean;

  /** Adds the tick-box column. A function decides per row. */
  enableRowSelection?: boolean | ((row: Row<T>) => boolean);
  /** Why a row cannot be ticked: its box is faded and pointing at it says this. */
  selectionBlockedReason?: (row: T) => string | null | undefined;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: (selection: RowSelectionState) => void;
  /** Convenience: the selected records whenever the selection changes. */
  onSelectionChange?: (rows: T[]) => void;
  /** The white card at the bottom while rows are ticked (pass a BulkBar). */
  renderBulkBar?: (count: number, clear: () => void) => React.ReactNode;

  /** Rows that open: an arrow in its own column at the left; the details show on a light band under the row. */
  renderExpanded?: (row: T) => React.ReactNode;
  /** Which rows have details. Default: all. */
  getRowCanExpand?: (row: T) => boolean;
  expanded?: Record<string, boolean>;
  defaultExpanded?: Record<string, boolean>;
  onExpandedChange?: (expanded: Record<string, boolean>) => void;

  /** Rows become focusable buttons: click or Enter. Clicks on controls inside the row are ignored. */
  onRowClick?: (row: T) => void;
  /** Wraps the first data cell in a link so middle-click and ⌘-click open the record in a new tab. */
  rowHref?: (row: T) => string | undefined;
  /** Shorthand for appending `col.actions(rowActions)`. */
  rowActions?: (row: T) => ActionMenuItem[];
  /** Small gray heading rows between groups of consecutive rows with the same key (sort by it first). */
  groupBy?: (row: T) => string;

  density?: "default" | "compact";
  /**
   * Column names stay at the top on their gray band while the rows scroll under them. Default true. They stick
   * inside the table's own scroll box, which `maxHeight` sets.
   */
  stickyHeader?: boolean;
  /**
   * Height of the scroll box, e.g. `480` or `"60vh"`. A `list` defaults to the screen height less 8rem, so
   * its column names stay in view on a long list; `"none"` lets the page scroll instead.
   */
  maxHeight?: number | string;
  /** First column stays visible on horizontal scroll, with a hairline once scrolled. */
  pinFirstColumn?: boolean;

  columnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (visibility: VisibilityState) => void;

  /** Numbered pages instead of loading as you scroll. */
  pagination?: DataTablePagination;
  /** Server-paged list that loads more as the person scrolls. */
  loadMore?: DataTableLoadMore;
  /** Rows shown at first and added each time the person nears the end. Default 100 for `list`, all otherwise. */
  rowsPerLoad?: number;
  /**
   * Phone cards: each row becomes a card (first column in bold, the second under it, the rest as small
   * label-and-value pairs). `auto` (default for `list`) switches below 768px.
   */
  cards?: "auto" | "always" | "never";
  /** Screen-reader caption. */
  caption?: string;
  /** Classes for the `<table>` itself; `className` goes on the outer frame. */
  tableClassName?: string;
}

const DEFAULT_LIST_MAX_HEIGHT = "calc(100vh - 8rem)";
const bandSoft = "bg-[color-mix(in_srgb,var(--ls-surface-2)_40%,var(--ls-surface-card))]";

function DataTableInner<T>(
  {
    columns,
    data,
    getRowId,
    loading = false,
    skeletonRows = 8,
    error,
    onRetry,
    empty,
    variant = "list",
    inCard = false,
    size = "desk",
    sorting: sortingProp,
    defaultSorting,
    onSortingChange,
    manualSorting = false,
    searchable = false,
    searchPlaceholder: searchPlaceholderProp,
    searchValue: searchProp,
    defaultSearchValue = "",
    onSearchChange,
    searchText,
    columnFilters: filtersProp,
    defaultColumnFilters,
    onColumnFiltersChange,
    manualFiltering = false,
    filterPanelOpen: panelProp,
    defaultFilterPanelOpen = false,
    onFilterPanelOpenChange,
    filterPanelExtra,
    filterChipsExtra,
    extraFilterCount = 0,
    onClearAllFilters,
    onExport,
    columnsMenu,
    toolbarActions,
    toolbar,
    storageKey,
    columnOrder: orderProp,
    onColumnOrderChange,
    columnSizing: sizingProp,
    onColumnSizingChange,
    enableColumnResizing,
    enableRowSelection = false,
    selectionBlockedReason,
    rowSelection: rowSelectionProp,
    onRowSelectionChange,
    onSelectionChange,
    renderBulkBar,
    renderExpanded,
    getRowCanExpand,
    expanded: expandedProp,
    defaultExpanded,
    onExpandedChange,
    onRowClick,
    rowHref,
    rowActions,
    groupBy,
    density = "default",
    stickyHeader = true,
    maxHeight,
    pinFirstColumn = false,
    columnVisibility: visibilityProp,
    onColumnVisibilityChange,
    pagination,
    loadMore,
    rowsPerLoad,
    cards,
    caption,
    className,
    tableClassName,
    style,
    ...props
  }: DataTableProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const labels = useKitLabels();
  const searchPlaceholder = searchPlaceholderProp ?? labels.search;
  const isList = variant === "list";
  const floor = size === "floor";

  /* ---- saved layout ---- */
  const saved = React.useMemo(() => readLayout(storageKey), [storageKey]);
  const filterable = React.useMemo(() => getFilterableColumns(columns), [columns]);
  const initialVisibility = React.useMemo<VisibilityState>(() => {
    const v: VisibilityState = {};
    for (const c of columns) if (metaOf(c).defaultHidden) v[columnId(c) ?? ""] = false;
    return v;
  }, [columns]);
  const savedFilters = React.useMemo<ColumnFilters | undefined>(() => {
    if (!saved.filters) return undefined;
    const ok: ColumnFilters = {};
    for (const [id, f] of Object.entries(saved.filters)) {
      const c = filterable.find((x) => x.id === id);
      if (c && f && f.kind === c.kind && isFilterActive(f)) ok[id] = f;
    }
    return ok;
  }, [saved, filterable]);

  const [sorting, setSorting] = useControllable<SortingState>(sortingProp, () => saved.sorting ?? defaultSorting ?? [], onSortingChange);
  const [rowSelection, setRowSelection] = useControllable<RowSelectionState>(rowSelectionProp, {}, onRowSelectionChange);
  const [columnVisibility, setColumnVisibility] = useControllable<VisibilityState>(
    visibilityProp,
    () => saved.visibility ?? initialVisibility,
    onColumnVisibilityChange,
  );
  const [columnOrder, setColumnOrder] = useControllable<string[]>(orderProp, () => saved.order ?? [], onColumnOrderChange);
  const [columnSizing, setColumnSizing] = useControllable<ColumnSizingState>(sizingProp, () => saved.sizing ?? {}, onColumnSizingChange);
  const [filters, setFilters] = useControllable<ColumnFilters>(filtersProp, () => savedFilters ?? defaultColumnFilters ?? {}, onColumnFiltersChange);
  const [search, setSearch] = useControllable<string>(searchProp, defaultSearchValue, onSearchChange);
  const [panelOpen, setPanelOpen] = useControllable<boolean>(panelProp, defaultFilterPanelOpen, onFilterPanelOpenChange);
  const [expanded, setExpanded] = useControllable<Record<string, boolean>>(expandedProp, defaultExpanded ?? {}, onExpandedChange);

  React.useEffect(() => {
    if (!storageKey) return;
    writeLayout(storageKey, { order: columnOrder, visibility: columnVisibility, sizing: columnSizing, sorting, filters });
  }, [storageKey, columnOrder, columnVisibility, columnSizing, sorting, filters]);

  /* ---- columns ---- */
  const dataColumns = React.useMemo(() => orderColumns(columns, columnOrder), [columns, columnOrder]);
  const allColumns = React.useMemo(() => {
    const cols: DataTableColumn<T>[] = [];
    const given = (id: string) => columns.find((c) => columnId(c) === id);
    if (enableRowSelection || given(SELECT_ID)) cols.push(given(SELECT_ID) ?? col.select<T>());
    if (renderExpanded) cols.push(given(EXPAND_ID) ?? expandColumn<T>());
    cols.push(...dataColumns);
    if (rowActions || given(ACTIONS_ID)) cols.push(given(ACTIONS_ID) ?? col.actions<T>(rowActions!));
    return cols;
  }, [columns, dataColumns, enableRowSelection, renderExpanded, rowActions]);

  /* ---- search + filters, as one TanStack global filter ---- */
  const textOf = React.useCallback(
    (row: T) =>
      searchText
        ? searchText(row)
        : dataColumns
            .map((c, i) => columnValue(c, row, i))
            .filter((v) => v != null && v !== "")
            .map((v) => (v instanceof Date ? formatDate(v) : String(v)))
            .join(" "),
    [dataColumns, searchText],
  );
  const activeFilters = React.useMemo(() => filterable.filter((c) => isFilterActive(filters[c.id])), [filterable, filters]);
  const terms = React.useMemo(() => search.trim().toLowerCase().split(/\s+/).filter(Boolean), [search]);
  const globalFilter = React.useMemo(() => {
    if (manualFiltering || (activeFilters.length === 0 && terms.length === 0)) return undefined;
    return {
      test: (row: T) => {
        for (const c of activeFilters) if (!matchesFilter(c.value(row), filters[c.id]!)) return false;
        if (terms.length) {
          const hay = textOf(row).toLowerCase();
          if (!terms.every((t) => hay.includes(t))) return false;
        }
        return true;
      },
    };
  }, [manualFiltering, activeFilters, terms, filters, textOf]);

  /* ---- paging ---- */
  const clientPaging = !!pagination && pagination.total == null;
  const paginationRef = React.useRef(pagination);
  paginationRef.current = pagination;
  const onPaginationChange = React.useCallback<OnChangeFn<PaginationState>>((updater) => {
    const p = paginationRef.current;
    if (!p) return;
    const prev: PaginationState = { pageIndex: p.page - 1, pageSize: p.pageSize };
    const next = typeof updater === "function" ? updater(prev) : updater;
    if (next.pageSize !== prev.pageSize) p.onPageSizeChange?.(next.pageSize);
    if (next.pageIndex !== prev.pageIndex) p.onPageChange(next.pageIndex + 1);
  }, []);

  const resizable = enableColumnResizing ?? isList;
  const blockedRef = React.useRef(selectionBlockedReason);
  blockedRef.current = selectionBlockedReason;
  const rowCanSelect = React.useMemo(() => {
    if (!enableRowSelection) return false;
    if (!selectionBlockedReason) return enableRowSelection;
    return (row: Row<T>) => (typeof enableRowSelection === "function" ? enableRowSelection(row) : true) && !blockedRef.current?.(row.original);
  }, [enableRowSelection, selectionBlockedReason]);

  const metaRef = React.useRef<DataTableMetaInternal<T>>({});

  const table = useReactTable<T>({
    data,
    columns: allColumns,
    getRowId,
    meta: metaRef.current,
    state: {
      sorting,
      rowSelection,
      columnVisibility,
      columnSizing,
      globalFilter,
      ...(clientPaging && pagination ? { pagination: { pageIndex: pagination.page - 1, pageSize: pagination.pageSize } } : {}),
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnSizingChange: setColumnSizing,
    onPaginationChange: clientPaging ? onPaginationChange : undefined,
    enableRowSelection: rowCanSelect,
    enableSorting: true,
    sortDescFirst: false,
    manualSorting,
    manualPagination: !clientPaging,
    manualFiltering,
    enableColumnResizing: resizable,
    columnResizeMode: "onChange",
    globalFilterFn: (row, _columnId, value: { test: (r: T) => boolean } | undefined) => !value || value.test(row.original),
    getColumnCanGlobalFilter: () => true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: manualFiltering ? undefined : getFilteredRowModel(),
    getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
    getPaginationRowModel: clientPaging ? getPaginationRowModel() : undefined,
  });

  // onSelectionChange(rows): fires after the selection changes, never on mount.
  const onSelectionChangeRef = React.useRef(onSelectionChange);
  onSelectionChangeRef.current = onSelectionChange;
  const mounted = React.useRef(false);
  React.useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    onSelectionChangeRef.current?.(table.getSelectedRowModel().rows.map((r) => r.original));
  }, [rowSelection, data, table]);

  /* ---- which rows show: pages, or load as you scroll ---- */
  const allRows = table.getRowModel().rows;
  const perLoad = rowsPerLoad ?? (isList ? 100 : Infinity);
  const clientReveal = !pagination && !loadMore && Number.isFinite(perLoad) && perLoad > 0;
  const [revealed, setRevealed] = React.useState(perLoad);
  React.useEffect(() => setRevealed(perLoad), [perLoad, globalFilter, sorting]);
  const rows = clientReveal ? allRows.slice(0, revealed) : allRows;
  const moreOnClient = clientReveal && allRows.length > revealed;
  const moreOnServer = !!loadMore?.hasMore;
  const loadingMore = !!loadMore?.loading;
  const loadNext = React.useCallback(() => {
    if (moreOnClient) setRevealed((n) => n + perLoad);
    else if (loadMore && loadMore.hasMore && !loadMore.loading) loadMore.onLoadMore();
  }, [moreOnClient, perLoad, loadMore]);

  /* ---- selection range + expand, handed to the utility columns ---- */
  const lastClicked = React.useRef<string | null>(null);
  const toggleExpanded = React.useCallback((id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] })), [setExpanded]);
  metaRef.current.shownRows = rows;
  metaRef.current.blockedReason = selectionBlockedReason;
  metaRef.current.expanded = expanded;
  metaRef.current.toggleExpanded = toggleExpanded;
  metaRef.current.canExpand = getRowCanExpand;
  metaRef.current.onCheckboxClick = (row, e) => {
    const shown = metaRef.current.shownRows ?? [];
    const prev = lastClicked.current;
    lastClicked.current = row.id;
    if (!e.shiftKey || prev == null || prev === row.id) return false;
    const a = shown.findIndex((r) => r.id === prev);
    const b = shown.findIndex((r) => r.id === row.id);
    if (a < 0 || b < 0) return false;
    const on = !row.getIsSelected();
    const next = { ...table.getState().rowSelection };
    for (const r of shown.slice(Math.min(a, b), Math.max(a, b) + 1)) {
      if (!r.getCanSelect()) continue;
      if (on) next[r.id] = true;
      else delete next[r.id];
    }
    table.setRowSelection(next);
    return true;
  };

  /* ---- layout ---- */
  const phone = useMediaQuery("(max-width: 767px)", (cards ?? (isList ? "auto" : "never")) === "auto");
  const cardMode = cards === "always" || (phone && cards !== "never");
  const boxHeight = maxHeight === "none" ? undefined : (maxHeight ?? (isList ? DEFAULT_LIST_MAX_HEIGHT : undefined));
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const sentinelRef = useSentinel<HTMLTableSectionElement>(!cardMode && (moreOnClient || moreOnServer) && !loading, loadNext, boxHeight ? scrollRef : null, `${rows.length}|${loadingMore}`);
  const cardSentinelRef = useSentinel<HTMLDivElement>(cardMode && (moreOnClient || moreOnServer) && !loading, loadNext, null, `${rows.length}|${loadingMore}`);

  const [scrolledX, setScrolledX] = React.useState(false);
  const onScrollCapture = React.useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const el = e.target as HTMLElement;
      if (!(el instanceof HTMLElement) || el.tagName !== "DIV") return;
      const next = el.scrollLeft > 0;
      if (next !== scrolledX) setScrolledX(next);
    },
    [scrolledX],
  );

  const visibleColumns = table.getVisibleLeafColumns();
  const colSpan = Math.max(1, visibleColumns.length);
  const firstDataIndex = Math.max(
    0,
    visibleColumns.findIndex((c) => !UTILITY_IDS.has(c.id)),
  );
  const selectedCount = table.getSelectedRowModel().rows.length;
  const total = pagination ? (pagination.total ?? data.length) : 0;
  const interactive = !!onRowClick;
  const filteredCount = countActiveFilters(filters) + extraFilterCount;
  const anyNarrowing = filteredCount > 0 || terms.length > 0;

  const clearAll = () => {
    setFilters({});
    setSearch("");
    onClearAllFilters?.();
  };

  const resetLayout = () => {
    setColumnOrder([]);
    setColumnVisibility(initialVisibility);
    setColumnSizing({});
    setSorting(defaultSorting ?? []);
    setFilters(defaultColumnFilters ?? {});
    if (storageKey) clearLayout(storageKey);
  };

  const exportNow = onExport
    ? () => {
        const cols = table
          .getVisibleLeafColumns()
          .filter((c) => !UTILITY_IDS.has(c.id))
          .map((c) => c.columnDef as DataTableColumn<T>);
        const sorted = table.getPrePaginationRowModel().rows.map((r) => r.original);
        return onExport({
          columns: cols.map((c) => ({ id: columnId(c) ?? "", label: columnLabel(c) })),
          rows: sorted,
          values: sorted.map((r, i) =>
            cols.map((c) => {
              const m = metaOf(c);
              return exportCell(m.exportValue ? m.exportValue(r) : columnValue(c, r, i));
            }),
          ),
        });
      }
    : undefined;

  // Cards have no columns to arrange, so the Columns button goes away while they show.
  const showColumnsMenu = (columnsMenu ?? isList) && !cardMode;
  const showFilters = filterable.length > 0 || !!filterPanelExtra;
  const showToolbar = toolbar !== false && (searchable || showFilters || !!onExport || showColumnsMenu || !!toolbarActions);
  const controlSize = floor ? "floor" : "sm";

  const totalsColumns = visibleColumns.filter((c) => metaOf(c.columnDef as DataTableColumn<T>).total);
  const totalRows = totalsColumns.length ? table.getPrePaginationRowModel().rows.map((r) => r.original) : [];

  const pinnedClass = (isHeader: boolean) =>
    cn("sticky left-0", isHeader ? "z-sticky" : "z-[1] bg-inherit", scrolledX && "border-r border-line");

  const setFilter = (id: string, f: ColumnFilterValue | null) => {
    const next = { ...filters };
    if (f && isFilterActive(f)) next[id] = f;
    else delete next[id];
    setFilters(next);
  };

  const rowSource = data;

  /* ---- body pieces ---- */
  const emptyBody = empty ?? (
    <EmptyState
      title={anyNarrowing && data.length > 0 ? labels.noRowsMatch : labels.noResults}
      size="sm"
      action={
        anyNarrowing && data.length > 0 ? (
          <Button variant="outline" size="sm" onClick={clearAll}>
            {labels.clearFilters}
          </Button>
        ) : undefined
      }
    />
  );

  const renderCell = (cell: ReturnType<Row<T>["getVisibleCells"]>[number], i: number, href: string | undefined) => {
    const meta = metaOf(cell.column.columnDef as DataTableColumn<T>);
    let content: React.ReactNode = flexRender(cell.column.columnDef.cell, cell.getContext());
    if (href && i === firstDataIndex) {
      content = (
        <a
          href={href}
          data-row-link=""
          tabIndex={interactive ? -1 : undefined}
          className="text-current outline-none after:absolute after:inset-0 after:content-['']"
          onClick={(e) => {
            // Plain left click: let the row handler navigate in-app. Modified clicks keep native behaviour.
            if (interactive && plainClick(e)) e.preventDefault();
          }}
        >
          {content}
        </a>
      );
    }
    return { meta, content };
  };

  const headerRow = table.getHeaderGroups().map((hg) => (
    <TableRow key={hg.id}>
      {hg.headers.map((header, i) => {
        const def = header.column.columnDef as DataTableColumn<T>;
        const meta = metaOf(def);
        const canSort = header.column.getCanSort();
        const sorted = header.column.getIsSorted();
        const width = columnSizing[header.column.id] ?? def.size;
        const label = header.isPlaceholder ? null : flexRender(def.header, header.getContext());
        const filterCol = filterable.find((f) => f.id === header.column.id);
        const utility = UTILITY_IDS.has(header.column.id);
        return (
          <TableHead
            key={header.id}
            numeric={meta.numeric}
            aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
            style={width != null ? { width } : undefined}
            className={cn(
              "group/th",
              stickyHeader ? "sticky top-0 z-sticky" : "relative",
              stickyHeader && variant === "inline" && boxHeight && "bg-surface-card",
              pinFirstColumn && i === 0 && pinnedClass(true),
              meta.headerClassName,
            )}
          >
            <div className={cn("flex min-w-0 items-center gap-1", meta.numeric && "justify-end")}>
              {canSort ? (
                <button
                  type="button"
                  onClick={header.column.getToggleSortingHandler()}
                  data-sorted={sorted || undefined}
                  className="-mx-1 inline-flex min-w-0 items-center gap-1 rounded-sm px-1 font-medium outline-none transition-colors duration-150 hover:text-fg-2 focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <span className="truncate">{label}</span>
                  {sorted === "asc" ? (
                    <ChevronUp aria-hidden="true" data-sort-arrow="" className="size-3.5 shrink-0" />
                  ) : sorted === "desc" ? (
                    <ChevronDown aria-hidden="true" data-sort-arrow="" className="size-3.5 shrink-0" />
                  ) : null}
                </button>
              ) : (
                label
              )}
              {filterCol ? (
                <ColumnFilterButton column={filterCol} rows={rowSource} value={filters[filterCol.id]} onChange={(f) => setFilter(filterCol.id, f)} />
              ) : null}
            </div>
            {resizable && !utility && header.column.getCanResize() ? (
              <div
                aria-hidden="true"
                data-resize-handle=""
                onMouseDown={header.getResizeHandler()}
                onTouchStart={header.getResizeHandler()}
                onDoubleClick={() => header.column.resetSize()}
                className={cn(
                  "absolute right-0 top-2 bottom-2 w-1.5 cursor-col-resize touch-none select-none bg-clip-content px-0.5 opacity-0 transition-opacity duration-150 group-hover/th:opacity-100",
                  header.column.getIsResizing() ? "bg-focus opacity-100" : "bg-line-strong",
                )}
              />
            ) : null}
          </TableHead>
        );
      })}
    </TableRow>
  ));

  let lastGroup: string | undefined;
  const bodyRows = rows.flatMap((row) => {
    const out: React.ReactNode[] = [];
    if (groupBy) {
      const key = groupBy(row.original);
      if (key !== lastGroup) out.push(<TableGroupRow key={`g:${key}:${row.id}`} colSpan={colSpan}>{key}</TableGroupRow>);
      lastGroup = key;
    }
    const href = rowHref ? rowHref(row.original) : undefined;
    const open = !!renderExpanded && !!expanded[row.id] && (!getRowCanExpand || getRowCanExpand(row.original));
    out.push(
      <TableRow
        key={row.id}
        data-state={row.getIsSelected() ? "selected" : undefined}
        data-expanded={open || undefined}
        interactive={interactive}
        tabIndex={interactive ? 0 : undefined}
        onClick={
          interactive
            ? (e) => {
                if (fromInteractive(e)) return;
                onRowClick?.(row.original);
              }
            : undefined
        }
        onKeyDown={
          interactive
            ? (e) => {
                if (e.key === "Enter" && e.target === e.currentTarget) {
                  e.preventDefault();
                  onRowClick?.(row.original);
                }
              }
            : undefined
        }
        className={cn("bg-surface-card", variant === "inline" && "bg-transparent", interactive && "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus")}
      >
        {row.getVisibleCells().map((cell, i) => {
          const { meta, content } = renderCell(cell, i, href);
          const raw = cell.getValue();
          const text = typeof raw === "string" || typeof raw === "number" ? String(raw) : undefined;
          const utility = UTILITY_IDS.has(cell.column.id);
          return (
            <TableCell
              key={cell.id}
              numeric={meta.numeric}
              onClick={utility ? (e) => e.stopPropagation() : undefined}
              onMouseEnter={
                meta.truncate && text
                  ? (e) => {
                      const el = e.currentTarget;
                      if (el.scrollWidth > el.clientWidth) el.title = text;
                      else el.removeAttribute("title");
                    }
                  : undefined
              }
              className={cn(
                meta.truncate && "max-w-xs truncate",
                href && i === firstDataIndex && "relative",
                open && "border-b-0",
                pinFirstColumn && i === 0 && pinnedClass(false),
                meta.className,
              )}
            >
              {content}
            </TableCell>
          );
        })}
      </TableRow>,
    );
    if (open) {
      out.push(
        <tr key={`x:${row.id}`} data-expanded-row="">
          <td colSpan={colSpan} className={cn("border-b border-line px-3 pb-3 pt-0", bandSoft)}>
            {renderExpanded!(row.original)}
          </td>
        </tr>,
      );
    }
    return out;
  });

  let totalLabelPlaced = false;
  const totalsRow = totalsColumns.length ? (
    <TableFooter>
      <TableRow>
        {visibleColumns.map((c) => {
          const m = metaOf(c.columnDef as DataTableColumn<T>);
          let content: React.ReactNode = null;
          if (m.total) content = m.total(totalRows);
          else if (!totalLabelPlaced && !UTILITY_IDS.has(c.id)) {
            content = <TableTotalLabel />;
            totalLabelPlaced = true;
          }
          if (m.total) totalLabelPlaced = true;
          return (
            <TableTotalCell key={c.id} numeric={m.numeric} className={m.className}>
              {content}
            </TableTotalCell>
          );
        })}
      </TableRow>
    </TableFooter>
  ) : null;

  const tableView = (
    <Table
      variant={variant}
      inCard={inCard}
      density={density}
      size={size}
      className={tableClassName}
      wrapperClassName={cn(boxHeight != null && "max-h-[var(--dt-max-h)]")}
      wrapperProps={{ ref: scrollRef }}
    >
      {caption ? <TableCaption>{caption}</TableCaption> : null}
      <TableHeader>{headerRow}</TableHeader>
      <TableBody>
        {loading ? (
          <TableRow>
            <TableCell colSpan={colSpan} className="p-0" data-loading="">
              {Array.from({ length: Math.max(1, skeletonRows) }, (_, i) => (
                <SkeletonRow
                  key={i}
                  cells={Math.min(6, colSpan)}
                  className={cn(density === "compact" && "h-9", i === skeletonRows - 1 && "border-b-0")}
                />
              ))}
            </TableCell>
          </TableRow>
        ) : error ? (
          <TableRow>
            <TableCell colSpan={colSpan} className="py-10" data-error="">
              <ErrorState error={error} onRetry={onRetry} size="sm" />
            </TableCell>
          </TableRow>
        ) : rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={colSpan} className="whitespace-normal py-16" data-empty="">
              {emptyBody}
            </TableCell>
          </TableRow>
        ) : (
          bodyRows
        )}
      </TableBody>
      {!loading && !error && (moreOnClient || moreOnServer || loadingMore) ? (
        <tbody ref={sentinelRef} aria-hidden="true" data-load-more="">
          {loadingMore ? (
            <tr>
              <td colSpan={colSpan} className="p-0">
                {Array.from({ length: 3 }, (_, i) => (
                  <SkeletonRow key={i} cells={Math.min(6, colSpan)} className={cn(i === 2 && "border-b-0")} />
                ))}
              </td>
            </tr>
          ) : (
            <tr>
              <td colSpan={colSpan} className="h-px p-0" />
            </tr>
          )}
        </tbody>
      ) : null}
      {!loading && !error && rows.length > 0 ? totalsRow : null}
    </Table>
  );

  const cardView = (
    <div className="flex flex-col gap-2">
      {loading ? (
        Array.from({ length: Math.min(4, Math.max(1, skeletonRows)) }, (_, i) => (
          <div key={i} className="rounded-lg border border-line bg-surface-card p-4" data-loading="">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="mt-2 h-3 w-1/3" />
          </div>
        ))
      ) : error ? (
        <ErrorState error={error} onRetry={onRetry} size="sm" className="py-10" />
      ) : rows.length === 0 ? (
        <div className="rounded-lg bg-surface-card py-16" data-empty="">
          {emptyBody}
        </div>
      ) : (
        <ul className="flex flex-col gap-2" aria-label={caption}>
          {rows.map((row) => (
            <DataTableCard key={row.id} row={row} interactive={interactive} onRowClick={onRowClick} rowHref={rowHref} selectable={!!enableRowSelection} blockedReason={selectionBlockedReason} />
          ))}
        </ul>
      )}
      {(moreOnClient || moreOnServer) && !loading ? <div ref={cardSentinelRef} aria-hidden="true" className="h-px" /> : null}
      {loadingMore ? (
        <div className="rounded-lg border border-line bg-surface-card p-4">
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : null}
    </div>
  );

  // The gray line under the list: "100 of 4,512 rows" while more load as you scroll, "12 of 40 rows" when
  // filters or the search leave some out. Nothing when every row is on screen.
  let countLine: React.ReactNode = null;
  if (!loading && !error && !pagination) {
    if (loadMore) {
      countLine = (
        <RowCount shown={data.length} total={Math.max(loadMore.total ?? data.length, data.length)} onLoadMore={moreOnServer ? loadNext : undefined} loading={loadingMore} size={size} />
      );
    } else if (moreOnClient) {
      countLine = <RowCount shown={rows.length} total={allRows.length} onLoadMore={loadNext} size={size} />;
    } else if (!manualFiltering && allRows.length < data.length) {
      countLine = <RowCount shown={allRows.length} total={data.length} size={size} />;
    }
  }

  return (
    <div
      ref={ref}
      aria-busy={loading || loadingMore || undefined}
      data-density={density}
      data-variant={variant}
      className={cn("flex flex-col gap-3", className)}
      style={boxHeight != null ? ({ ...style, "--dt-max-h": typeof boxHeight === "number" ? `${boxHeight}px` : boxHeight } as React.CSSProperties) : style}
      onScrollCapture={pinFirstColumn ? onScrollCapture : undefined}
      {...props}
    >
      {showToolbar ? (
        <Toolbar
          filters={
            showFilters ? (
              <FiltersButton size={controlSize} count={filteredCount} open={panelOpen} onClick={() => setPanelOpen(!panelOpen)} />
            ) : undefined
          }
          search={
            searchable ? (
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder={searchPlaceholder}
                size={floor ? "floor" : "md"}
                aria-label={searchPlaceholder}
                className="w-auto min-w-0 flex-1 sm:w-72 sm:flex-none"
              />
            ) : undefined
          }
          actions={
            toolbarActions || onExport || showColumnsMenu ? (
              <>
                {toolbarActions}
                {exportNow ? <ExportButton size={controlSize} onExport={exportNow} /> : null}
                {showColumnsMenu ? (
                  <ColumnsMenu
                    columns={dataColumns}
                    columnVisibility={columnVisibility}
                    onColumnVisibilityChange={setColumnVisibility}
                    columnOrder={dataColumns.map((c) => columnId(c) ?? "")}
                    onColumnOrderChange={setColumnOrder}
                    onReset={resetLayout}
                    size={controlSize}
                  />
                ) : null}
              </>
            ) : undefined
          }
          active={
            countActiveFilters(filters) > 0 || filterChipsExtra ? (
              <FilterChips columns={columns} filters={filters} onFiltersChange={setFilters} extra={filterChipsExtra} onClearAll={onClearAllFilters} />
            ) : undefined
          }
        />
      ) : null}

      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        {panelOpen && showFilters ? (
          <FilterPanel columns={columns} rows={rowSource} filters={filters} onFiltersChange={setFilters} extra={filterPanelExtra} />
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {cardMode ? cardView : tableView}
          {countLine}
          {pagination ? (
            <Pagination
              page={pagination.page}
              pageSize={pagination.pageSize}
              total={total}
              onPageChange={pagination.onPageChange}
              onPageSizeChange={pagination.onPageSizeChange}
            />
          ) : null}
        </div>
      </div>

      {renderBulkBar && selectedCount > 0 ? renderBulkBar(selectedCount, () => table.resetRowSelection()) : null}
    </div>
  );
}

const DataTableForwarded = React.forwardRef(DataTableInner);
DataTableForwarded.displayName = "DataTable";

/**
 * The shared list (Dec 20 picks). A white sheet; 13px gray column names on a light band that stays at the
 * top; 48px rows; sort arrow on the sorted column only; a funnel to the right of a filterable column's
 * name; Filters and search left, Export to Excel and Columns right; more rows load as you scroll; cards on
 * a phone. Declare columns with `col.*`, pass `data`; every state is built in.
 */
export const DataTable = DataTableForwarded as unknown as (<T>(
  props: DataTableProps<T> & React.RefAttributes<HTMLDivElement>,
) => React.ReactElement | null) & { displayName: string };

/* ------------------------------------------------------------------------------------------------ */
/* Phone card                                                                                        */
/* ------------------------------------------------------------------------------------------------ */

interface DataTableCardProps<T> {
  row: Row<T>;
  interactive: boolean;
  onRowClick?: (row: T) => void;
  rowHref?: (row: T) => string | undefined;
  selectable: boolean;
  blockedReason?: (row: T) => string | null | undefined;
}

function DataTableCard<T>({ row, interactive, onRowClick, rowHref, selectable, blockedReason }: DataTableCardProps<T>) {
  const cells = row.getVisibleCells().filter((c) => !UTILITY_IDS.has(c.column.id));
  const actions = row.getVisibleCells().find((c) => c.column.id === ACTIONS_ID);
  const [first, second, ...rest] = cells;
  const href = rowHref?.(row.original);
  const render = (c: (typeof cells)[number] | undefined) => (c ? flexRender(c.column.columnDef.cell, c.getContext()) : null);
  const reason = blockedReason?.(row.original);
  const clickable = interactive || !!href;
  return (
    <li
      data-state={row.getIsSelected() ? "selected" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={
        interactive
          ? (e) => {
              if (fromInteractive(e)) return;
              onRowClick?.(row.original);
            }
          : undefined
      }
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" && e.target === e.currentTarget) {
                e.preventDefault();
                onRowClick?.(row.original);
              }
            }
          : undefined
      }
      className={cn(
        "relative rounded-lg border border-line bg-surface-card p-4 text-base transition-colors duration-150 data-[state=selected]:bg-accent-soft",
        interactive && "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-focus",
      )}
    >
      <div className="flex items-start gap-3">
        {selectable ? (
          <span title={reason ?? undefined} className="mt-1 inline-flex" onClick={(e) => e.stopPropagation()}>
            <LabelledCheckbox word="selectRow" checked={row.getIsSelected()} disabled={!row.getCanSelect()} onCheckedChange={(v) => row.toggleSelected(v === true)} />
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="font-semibold">
            {href ? (
              <a
                href={href}
                data-row-link=""
                tabIndex={interactive ? -1 : undefined}
                className="text-current outline-none after:absolute after:inset-0 after:content-['']"
                onClick={(e) => {
                  if (interactive && plainClick(e)) e.preventDefault();
                }}
              >
                {render(first)}
              </a>
            ) : (
              render(first)
            )}
          </div>
          {second ? <div className="text-fg-2">{render(second)}</div> : null}
        </div>
        {actions ? <div className="relative">{render(actions)}</div> : clickable ? <ChevronRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-fg-3" /> : null}
      </div>
      {rest.length ? (
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3">
          {rest.map((c) => {
            const def = c.column.columnDef as DataTableColumn<T>;
            return (
              <div key={c.id} className="min-w-0">
                <dt className="text-2xs font-semibold text-fg-3">{columnLabel(def)}</dt>
                <dd className={cn("truncate text-fg-2", metaOf(def).numeric && "tabular-nums")}>{render(c)}</dd>
              </div>
            );
          })}
        </dl>
      ) : null}
    </li>
  );
}

/* ------------------------------------------------------------------------------------------------ */
/* ColumnsMenu + ColumnVisibilityMenu                                                                */
/* ------------------------------------------------------------------------------------------------ */

export interface ColumnsMenuProps<T> {
  /** The same `columns` the table receives. Select, details and actions columns are skipped. */
  columns: DataTableColumn<T>[];
  columnVisibility: VisibilityState;
  onColumnVisibilityChange: (visibility: VisibilityState) => void;
  /** Column ids in display order. With `onColumnOrderChange`, each row gets up and down arrows. */
  columnOrder?: string[];
  onColumnOrderChange?: (order: string[]) => void;
  /** Adds "Reset table to defaults". */
  onReset?: () => void;
  /** The button's words. */
  label?: string;
  size?: "sm" | "md" | "floor";
  className?: string;
}

const moveButton =
  "inline-flex size-5 items-center justify-center rounded-sm text-fg-3 outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5";

/**
 * The Columns button and its menu, the same on every list: "Customize columns", a tick per column, arrows
 * to move one (on hover), and "Reset table to defaults". DataTable renders it in its toolbar.
 */
export function ColumnsMenu<T>({
  columns,
  columnVisibility,
  onColumnVisibilityChange,
  columnOrder,
  onColumnOrderChange,
  onReset,
  label,
  size = "sm",
  className,
}: ColumnsMenuProps<T>) {
  const labels = useKitLabels();
  const [needle, setNeedle] = React.useState("");
  const options = columns
    .filter((c) => c.enableHiding !== false)
    .map((c) => ({ id: columnId(c), label: columnLabel(c) }))
    .filter((o): o is { id: string; label: string } => !!o.id && !UTILITY_IDS.has(o.id));
  const ordered = columnOrder?.length
    ? [...options].sort((a, b) => {
        const ia = columnOrder.indexOf(a.id);
        const ib = columnOrder.indexOf(b.id);
        return (ia < 0 ? Infinity : ia) - (ib < 0 ? Infinity : ib);
      })
    : options;
  const q = needle.trim().toLowerCase();
  const shown = q ? ordered.filter((o) => o.label.toLowerCase().includes(q)) : ordered;
  const fullOrder = columnOrder?.length ? columnOrder : columns.map((c) => columnId(c) ?? "").filter((id) => id && !UTILITY_IDS.has(id));

  const move = (id: string, by: -1 | 1) => {
    if (!onColumnOrderChange) return;
    const visibleIds = ordered.map((o) => o.id);
    const at = visibleIds.indexOf(id);
    const swapWith = visibleIds[at + by];
    if (swapWith == null) return;
    const next = [...fullOrder];
    const a = next.indexOf(id);
    const b = next.indexOf(swapWith);
    if (a < 0 || b < 0) return;
    [next[a], next[b]] = [next[b]!, next[a]!];
    onColumnOrderChange(next);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size={size} leadingIcon={<Settings2 />} className={className}>
          {label ?? labels.columns}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-2">
        <p className="px-1.5 pb-1.5 pt-1 text-xs font-semibold text-fg-3">{labels.customizeColumns}</p>
        {options.length > 10 ? (
          <div className="px-1 pb-1.5">
            <Input size="sm" aria-label={labels.findColumn} placeholder={labels.findColumnPlaceholder} value={needle} onChange={(e) => setNeedle(e.target.value)} />
          </div>
        ) : null}
        <ul className="flex max-h-80 flex-col overflow-y-auto">
          {shown.map((o, i) => (
            <li key={o.id} className="group/item flex items-center gap-2 rounded-sm px-1.5 py-1 text-fg-2 transition-colors duration-150 hover:bg-surface-2">
              <Checkbox
                aria-label={o.label}
                checked={columnVisibility[o.id] !== false}
                onCheckedChange={(checked) => onColumnVisibilityChange({ ...columnVisibility, [o.id]: checked === true })}
              />
              <span className="min-w-0 flex-1 truncate text-label">{o.label}</span>
              {onColumnOrderChange && !q ? (
                <span className="flex items-center opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover/item:opacity-100">
                  <button type="button" aria-label={labels.moveColumnUp(o.label)} className={moveButton} disabled={i === 0} onClick={() => move(o.id, -1)}>
                    <ChevronUp aria-hidden="true" />
                  </button>
                  <button type="button" aria-label={labels.moveColumnDown(o.label)} className={moveButton} disabled={i === shown.length - 1} onClick={() => move(o.id, 1)}>
                    <ChevronDown aria-hidden="true" />
                  </button>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
        {onReset ? (
          <>
            <div aria-hidden="true" className="my-1 h-px bg-line" />
            <Button variant="ghost" size="sm" leadingIcon={<RotateCcw />} className="h-7 w-full justify-start px-1.5 text-xs font-normal text-fg-3" onClick={onReset}>
              {labels.resetTable}
            </Button>
          </>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
ColumnsMenu.displayName = "ColumnsMenu";

export interface ColumnVisibilityMenuProps<T> {
  /** The same `columns` array the table receives. Select and actions columns are skipped. */
  columns: DataTableColumn<T>[];
  columnVisibility: VisibilityState;
  onColumnVisibilityChange: (visibility: VisibilityState) => void;
  /** The button's words. */
  label?: string;
  className?: string;
}

/**
 * Ticks only, for a toolbar you build yourself. DataTable's own toolbar has the full ColumnsMenu.
 * @deprecated Prefer `ColumnsMenu` (or DataTable's built-in Columns button), which also moves columns.
 */
export function ColumnVisibilityMenu<T>({ columns, columnVisibility, onColumnVisibilityChange, label, className }: ColumnVisibilityMenuProps<T>) {
  return <ColumnsMenu columns={columns} columnVisibility={columnVisibility} onColumnVisibilityChange={onColumnVisibilityChange} label={label} className={className} />;
}
ColumnVisibilityMenu.displayName = "ColumnVisibilityMenu";
