"use client";

import * as React from "react";
import { Filter, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { formatDate, formatNumber } from "../../lib/format";
import { Button } from "../../primitives/button/button";
import { Checkbox } from "../../primitives/checkbox/checkbox";
import { Input } from "../../primitives/input/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../primitives/popover/popover";
import { FilterChip } from "../toolbar/toolbar";
import {
  UTILITY_IDS,
  columnId,
  columnLabel,
  columnValue,
  metaOf,
  type ColumnFilterKind,
  type DataTableColumn,
  type FilterOption,
} from "./columns";
import { defaultKitLabels, useKitLabels, type KitLabels } from "../../lib/labels";

/*
 * Column filters (Dec 20 picks). One filter state, three places to edit it, always in agreement:
 * the funnel beside a column name, the Filters panel at the left of the list, and the gray chips above it.
 */

/** The filter set on one column. */
export type ColumnFilterValue =
  | { kind: "select"; values: string[] }
  | { kind: "range"; min: number | null; max: number | null }
  | { kind: "date-range"; from: string | null; to: string | null }
  | { kind: "text"; value: string };

/** Filters by column id. A column with no entry is not filtered. */
export type ColumnFilters = Record<string, ColumnFilterValue>;

/** A column that can be filtered, worked out from a `DataTableColumn`'s meta. */
export interface FilterableColumn<T> {
  id: string;
  label: string;
  kind: ColumnFilterKind;
  options?: (string | FilterOption)[];
  value: (row: T) => unknown;
}

/** The columns of `columns` that declare a filter (`meta.filter`, or `col.*({ filter })`). */
export function getFilterableColumns<T>(columns: DataTableColumn<T>[]): FilterableColumn<T>[] {
  const out: FilterableColumn<T>[] = [];
  for (const def of columns) {
    const id = columnId(def);
    const meta = metaOf(def);
    if (!id || UTILITY_IDS.has(id) || !meta.filter) continue;
    out.push({
      id,
      label: columnLabel(def),
      kind: meta.filter,
      options: meta.filterOptions,
      value: meta.filterValue ? (row: T) => meta.filterValue!(row) : (row: T) => columnValue(def, row),
    });
  }
  return out;
}

export function isFilterActive(f: ColumnFilterValue | undefined | null): f is ColumnFilterValue {
  if (!f) return false;
  switch (f.kind) {
    case "select":
      return f.values.length > 0;
    case "range":
      return f.min != null || f.max != null;
    case "date-range":
      return !!f.from || !!f.to;
    case "text":
      return f.value.trim() !== "";
  }
}

/** How many columns are filtered. */
export function countActiveFilters(filters: ColumnFilters | undefined): number {
  return Object.values(filters ?? {}).filter(isFilterActive).length;
}

const pad = (n: number) => String(n).padStart(2, "0");
/** A value as a local calendar day, YYYY-MM-DD, for From/To comparison. */
function dayOf(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? s.slice(0, 10) : dayOf(d);
}

/** Does this value pass the filter? An inactive filter passes everything. */
export function matchesFilter(value: unknown, f: ColumnFilterValue): boolean {
  switch (f.kind) {
    case "text": {
      const q = f.value.trim().toLowerCase();
      return !q || (value != null && String(value).toLowerCase().includes(q));
    }
    case "select":
      return f.values.length === 0 || (value != null && f.values.includes(String(value)));
    case "range": {
      if (f.min == null && f.max == null) return true;
      const n = typeof value === "number" ? value : value != null && String(value).trim() !== "" ? Number(value) : NaN;
      if (Number.isNaN(n)) return false;
      return (f.min == null || n >= f.min) && (f.max == null || n <= f.max);
    }
    case "date-range": {
      if (!f.from && !f.to) return true;
      const d = dayOf(value);
      if (!d) return false;
      return (!f.from || d >= f.from) && (!f.to || d <= f.to);
    }
  }
}

/** Rows that pass every active filter. Filters on columns not in `columns` are ignored. */
export function applyFilters<T>(rows: T[], columns: FilterableColumn<T>[], filters: ColumnFilters | undefined): T[] {
  const active = columns.filter((c) => isFilterActive(filters?.[c.id]));
  if (!active.length) return rows;
  return rows.filter((r) => active.every((c) => matchesFilter(c.value(r), filters![c.id]!)));
}

const toOption = (o: string | FilterOption): FilterOption => (typeof o === "string" ? { value: o, label: o } : o);

/** The values a `select` filter offers — declared options, else the distinct values in the rows — with how many rows carry each. */
export function selectOptions<T>(col: FilterableColumn<T>, rows: T[]): (FilterOption & { count: number })[] {
  const counts = new Map<string, number>();
  for (const r of rows) {
    const v = col.value(r);
    if (v != null && String(v).trim() !== "") counts.set(String(v), (counts.get(String(v)) ?? 0) + 1);
  }
  if (col.options?.length) return col.options.map(toOption).map((o) => ({ ...o, count: counts.get(o.value) ?? 0 }));
  return [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], "en-US", { numeric: true }))
    .map(([value, count]) => ({ value, label: value, count }));
}

/** Every option ticked means no filter: "all" has to let blanks and unlisted values through too. */
function selectFilter(values: string[], options: FilterOption[]): ColumnFilterValue | null {
  const next = [...new Set(values)];
  if (next.length === 0) return null;
  if (options.length > 0 && options.every((o) => next.includes(o.value))) return null;
  return { kind: "select", values: next };
}

/** A short summary of an active filter, for its chip: "Open, Shipped", "1,000–5,000", "since Dec 1, 2026". */
export function filterSummary(f: ColumnFilterValue, options?: (string | FilterOption)[], words: KitLabels = defaultKitLabels): string {
  switch (f.kind) {
    case "text":
      return words.filterContainsValue(f.value.trim());
    case "select": {
      const opts = (options ?? []).map(toOption);
      const labels = f.values.map((v) => opts.find((o) => o.value === v)?.label ?? v);
      return labels.length > 3 ? `${labels.slice(0, 3).join(", ")} +${labels.length - 3}` : labels.join(", ");
    }
    case "range": {
      const n = (x: number) => formatNumber(x, Number.isInteger(x) ? 0 : 2);
      if (f.min != null && f.max != null) return `${n(f.min)}–${n(f.max)}`;
      return f.min != null ? `≥ ${n(f.min)}` : `≤ ${n(f.max as number)}`;
    }
    case "date-range":
      if (f.from && f.to) return `${formatDate(f.from)} – ${formatDate(f.to)}`;
      return f.from ? words.filterSince(formatDate(f.from)) : words.filterThrough(formatDate(f.to as string));
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* FilterEditor                                                                                      */
/* ------------------------------------------------------------------------------------------------ */

export interface FilterEditorProps<T> {
  column: FilterableColumn<T>;
  /** Every row, not just the filtered ones: the options and their counts come from here. */
  rows: T[];
  value: ColumnFilterValue | undefined;
  onChange: (value: ColumnFilterValue | null) => void;
  /** `panel` shows counts, a find box on long lists and the first eight values until asked for all. */
  variant?: "popover" | "panel";
}

const bulkLink =
  "text-xs font-medium text-link outline-none hover:underline focus-visible:underline disabled:cursor-default disabled:text-fg-3 disabled:no-underline";

/** The editor for one column's filter, by kind. The funnel's box and the filter panel both use it. */
export function FilterEditor<T>({ column, rows, value, onChange, variant = "popover" }: FilterEditorProps<T>) {
  const labels = useKitLabels();
  const panel = variant === "panel";
  const [needle, setNeedle] = React.useState("");
  const [all, setAll] = React.useState(false);
  const options = React.useMemo(() => (column.kind === "select" ? selectOptions(column, rows) : []), [column, rows]);

  if (column.kind === "text") {
    return (
      <Input
        size="sm"
        autoFocus={!panel}
        aria-label={labels.filterContains(column.label)}
        placeholder={labels.containsPlaceholder}
        value={value?.kind === "text" ? value.value : ""}
        onChange={(e) => onChange(e.target.value ? { kind: "text", value: e.target.value } : null)}
      />
    );
  }

  if (column.kind === "select") {
    if (options.length === 0) return <p className="py-1 text-xs text-fg-3">{labels.noValuesToFilter}</p>;
    const selected = value?.kind === "select" ? value.values : [];
    const q = needle.trim().toLowerCase();
    const matching = q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
    const shown = panel && !all && !q ? matching.filter((o, i) => i < 8 || selected.includes(o.value)) : matching;
    const allMatchingTicked = selected.length === 0 ? !q : matching.every((o) => selected.includes(o.value));
    return (
      <div className="flex flex-col gap-1">
        {options.length > 8 ? (
          <Input size="sm" aria-label={labels.findValue(column.label)} placeholder={labels.findPlaceholder} value={needle} onChange={(e) => setNeedle(e.target.value)} />
        ) : null}
        {options.length > 1 ? (
          <div className="flex items-center gap-3 px-1">
            <button
              type="button"
              className={bulkLink}
              disabled={matching.length === 0 || allMatchingTicked}
              onClick={() => onChange(selectFilter([...selected, ...matching.map((o) => o.value)], options))}
            >
              {labels.selectAll}
            </button>
            <button
              type="button"
              className={bulkLink}
              disabled={selected.length === 0}
              onClick={() => onChange(selectFilter(options.filter((o) => !selected.includes(o.value)).map((o) => o.value), options))}
            >
              {labels.invert}
            </button>
          </div>
        ) : null}
        <div className={cn("flex flex-col gap-0.5", !panel && "max-h-56 overflow-y-auto pr-1")}>
          {shown.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-sm px-1 py-1 text-xs text-fg-2 transition-colors duration-150 hover:bg-surface-2">
              <Checkbox
                checked={selected.includes(o.value)}
                onCheckedChange={(c) =>
                  onChange(selectFilter(c === true ? [...selected, o.value] : selected.filter((x) => x !== o.value), options))
                }
              />
              <span className="min-w-0 flex-1 truncate">{o.label}</span>
              {panel ? <span className="text-2xs tabular-nums text-fg-3">{formatNumber(o.count)}</span> : null}
            </label>
          ))}
        </div>
        {panel && !q && matching.length > 8 ? (
          <button type="button" className={cn(bulkLink, "self-start px-1")} onClick={() => setAll((a) => !a)}>
            {all ? labels.showFewer : labels.showAll(matching.length)}
          </button>
        ) : null}
      </div>
    );
  }

  if (column.kind === "range") {
    const range = value?.kind === "range" ? value : { kind: "range" as const, min: null, max: null };
    const put = (patch: Partial<{ min: number | null; max: number | null }>) => {
      const next = { ...range, ...patch };
      onChange(next.min == null && next.max == null ? null : next);
    };
    const parse = (s: string) => (s === "" || Number.isNaN(Number(s)) ? null : Number(s));
    return (
      <div className="grid grid-cols-2 gap-2">
        {(["min", "max"] as const).map((end) => (
          <label key={end} className="flex flex-col gap-1">
            <span className="text-2xs font-medium text-fg-3">{end === "min" ? labels.min : labels.max}</span>
            <Input
              size="sm"
              type="number"
              autoFocus={!panel && end === "min"}
              value={range[end] ?? ""}
              onChange={(e) => put({ [end]: parse(e.target.value) })}
              className="text-right"
            />
          </label>
        ))}
      </div>
    );
  }

  const dates = value?.kind === "date-range" ? value : { kind: "date-range" as const, from: null, to: null };
  const putDate = (patch: Partial<{ from: string | null; to: string | null }>) => {
    const next = { ...dates, ...patch };
    onChange(!next.from && !next.to ? null : next);
  };
  return (
    <div className="flex flex-col gap-2">
      {(["from", "to"] as const).map((end) => (
        <label key={end} className="flex flex-col gap-1">
          <span className="text-2xs font-medium text-fg-3">{end === "from" ? labels.from : labels.to}</span>
          <Input size="sm" type="date" value={dates[end] ?? ""} onChange={(e) => putDate({ [end]: e.target.value || null })} />
        </label>
      ))}
    </div>
  );
}
FilterEditor.displayName = "FilterEditor";

/* ------------------------------------------------------------------------------------------------ */
/* ColumnFilterButton — the funnel beside a column name                                              */
/* ------------------------------------------------------------------------------------------------ */

export interface ColumnFilterButtonProps<T> {
  column: FilterableColumn<T>;
  rows: T[];
  value: ColumnFilterValue | undefined;
  onChange: (value: ColumnFilterValue | null) => void;
  className?: string;
}

/**
 * The funnel: always to the RIGHT of the column name (after the sort arrow), in every column, numbers too.
 * Faint until you point at the column; orange and filled while the column is filtered.
 */
export function ColumnFilterButton<T>({ column, rows, value, onChange, className }: ColumnFilterButtonProps<T>) {
  const labels = useKitLabels();
  const active = isFilterActive(value);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-active={active || undefined}
          aria-label={labels.filterColumn(column.label)}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-sm p-0.5 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus",
            active
              ? "text-link hover:text-link-hover"
              : "text-fg-3 opacity-40 hover:text-fg-2 hover:opacity-100 focus-visible:opacity-100 group-hover/th:opacity-100",
          )}
        >
          <Filter aria-hidden="true" className={cn("size-3.5", active && "fill-current", className)} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60" onClick={(e) => e.stopPropagation()}>
        <p className="mb-2 text-xs font-semibold text-fg-3">
          {labels.filterHeading} · {column.label}
        </p>
        <FilterEditor column={column} rows={rows} value={value} onChange={onChange} />
        {active ? (
          <Button variant="ghost" size="sm" className="mt-2 w-full text-xs text-fg-3 hover:text-fg" onClick={() => onChange(null)}>
            {labels.clearFilter}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
ColumnFilterButton.displayName = "ColumnFilterButton";

/* ------------------------------------------------------------------------------------------------ */
/* FilterPanel — the Filters panel at the left of a list                                             */
/* ------------------------------------------------------------------------------------------------ */

export interface FilterPanelProps<T> extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  /** The same `columns` the table gets; one section per column that declares a filter, hidden ones too. */
  columns: DataTableColumn<T>[];
  /** Every row (options and counts come from here). */
  rows: T[];
  filters: ColumnFilters;
  onFiltersChange: (filters: ColumnFilters) => void;
  /** Sections the page adds on top, for filters the server runs. Use `FilterPanelSection`. */
  extra?: React.ReactNode;
}

export interface FilterPanelSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  /** Shows "clear" beside the title. */
  onClear?: () => void;
}

/** One section of the filter panel: an 11px gray title, "clear" while it is set, then its editor. */
export const FilterPanelSection = React.forwardRef<HTMLElement, FilterPanelSectionProps>(({ title, onClear, className, children, ...props }, ref) => {
  const labels = useKitLabels();
  return (
    <section ref={ref} className={cn("border-b border-line py-3 first:pt-0 last:border-b-0 last:pb-0", className)} {...props}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-2xs font-semibold text-fg-3">{title}</h3>
        {onClear ? (
          <button type="button" onClick={onClear} className="inline-flex items-center gap-0.5 rounded-sm text-2xs text-fg-3 outline-none transition-colors duration-150 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus">
            <X aria-hidden="true" className="size-3" /> {labels.clearSection}
          </button>
        ) : null}
      </div>
      {children}
    </section>
  );
});
FilterPanelSection.displayName = "FilterPanelSection";

/**
 * The panel the Filters button opens, at the left of the list: one section per filterable column. It edits
 * the same filters as the funnels and the chips, so all three always agree. DataTable renders it for you
 * with `filterPanelOpen`; render it yourself only for a custom layout.
 */
export function FilterPanel<T>({ columns, rows, filters, onFiltersChange, extra, className, ...props }: FilterPanelProps<T>) {
  const labels = useKitLabels();
  const filterable = React.useMemo(() => getFilterableColumns(columns), [columns]);
  const set = (id: string, f: ColumnFilterValue | null) => {
    const next = { ...filters };
    if (f && isFilterActive(f)) next[id] = f;
    else delete next[id];
    onFiltersChange(next);
  };
  return (
    <aside
      aria-label={labels.filters}
      className={cn(
        "w-full shrink-0 rounded-lg border border-line bg-surface-card p-4 md:sticky md:top-4 md:max-h-[calc(100vh-2rem)] md:w-60 md:overflow-y-auto",
        className,
      )}
      {...props}
    >
      {extra}
      {filterable.map((c) => (
        <FilterPanelSection key={c.id} title={c.label} onClear={isFilterActive(filters[c.id]) ? () => set(c.id, null) : undefined}>
          <FilterEditor column={c} rows={rows} value={filters[c.id]} onChange={(f) => set(c.id, f)} variant="panel" />
        </FilterPanelSection>
      ))}
      {!extra && filterable.length === 0 ? <p className="text-xs text-fg-3">{labels.noFilters}</p> : null}
    </aside>
  );
}
FilterPanel.displayName = "FilterPanel";

/* ------------------------------------------------------------------------------------------------ */
/* FilterChips — the filters that are on, above the list                                             */
/* ------------------------------------------------------------------------------------------------ */

export interface FilterChipsProps<T> extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  columns: DataTableColumn<T>[];
  filters: ColumnFilters;
  onFiltersChange: (filters: ColumnFilters) => void;
  /** Chips for the page's own (server-run) filters, shown first. */
  extra?: React.ReactNode;
  /** Also clears the page's own filters when "Clear all" is pressed. */
  onClearAll?: () => void;
}

/** One gray pill per filtered column — the column name in bold, the value, an × — and "Clear all" past one. */
export function FilterChips<T>({ columns, filters, onFiltersChange, extra, onClearAll, className, ...props }: FilterChipsProps<T>) {
  const labels = useKitLabels();
  const filterable = React.useMemo(() => getFilterableColumns(columns), [columns]);
  const active = filterable.filter((c) => isFilterActive(filters[c.id]));
  const extraCount = React.Children.toArray(extra).length;
  if (active.length === 0 && extraCount === 0) return null;
  return (
    <div data-filter-chips="" className={cn("flex flex-wrap items-center gap-1.5", className)} {...props}>
      {extra}
      {active.map((c) => (
        <FilterChip
          key={c.id}
          label={c.label}
          value={filterSummary(filters[c.id]!, c.options, labels)}
          onRemove={() => {
            const next = { ...filters };
            delete next[c.id];
            onFiltersChange(next);
          }}
        />
      ))}
      {active.length + extraCount > 1 ? (
        <button
          type="button"
          onClick={() => {
            onFiltersChange({});
            onClearAll?.();
          }}
          className="ml-1 rounded-sm text-xs font-medium text-fg-3 underline-offset-2 outline-none transition-colors duration-150 hover:text-fg hover:underline focus-visible:ring-2 focus-visible:ring-focus"
        >
          {labels.clearAll}
        </button>
      ) : null}
    </div>
  );
}
FilterChips.displayName = "FilterChips";
