import type * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";

/** A column for `DataTable<T>`. Value type is open so `col.*` presets and `createColumnHelper` mix freely. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataTableColumn<T> = ColumnDef<T, any>;

/** What a column can be filtered by: tick boxes of values, a min/max pair, From/To dates, or contains-text. */
export type ColumnFilterKind = "select" | "range" | "date-range" | "text";

export interface FilterOption {
  value: string;
  label: string;
}

/** Per-column display hints, read from `columnDef.meta`. */
export interface DataTableColumnMeta {
  /** Right-aligned, tabular figures. */
  numeric?: boolean;
  /** Clip to one line; a `title` appears on hover when the text overflows. */
  truncate?: boolean;
  /** Classes for every body cell in this column. */
  className?: string;
  /** Classes for the header cell. */
  headerClassName?: string;
  /** Label in the Columns menu, filter chips and phone cards when `header` is not a string. */
  label?: string;
  /** Gives the column a funnel in its header and a section in the filter panel. */
  filter?: ColumnFilterKind;
  /** Values for a `select` filter. Omit to offer the distinct values found in the rows. */
  filterOptions?: (string | FilterOption)[];
  /** The value a filter compares, when it differs from the column's own value. */
  filterValue?: (row: unknown) => unknown;
  /** The value written to an Excel export, when it differs from the column's own value. */
  exportValue?: (row: unknown) => string | number | boolean | null | undefined;
  /** Starts hidden; the person can turn it on in the Columns menu. */
  defaultHidden?: boolean;
  /** This column's cell in the totals row, worked out over every row the filters leave in. */
  total?: (rows: unknown[]) => React.ReactNode;
}

export const SELECT_ID = "select";
export const EXPAND_ID = "expand";
export const ACTIONS_ID = "actions";
/** Columns DataTable adds around the data: never filtered, hidden, exported or moved. */
export const UTILITY_IDS = new Set([SELECT_ID, EXPAND_ID, ACTIONS_ID]);

export function metaOf<T>(def: DataTableColumn<T>): DataTableColumnMeta {
  return (def.meta ?? {}) as DataTableColumnMeta;
}

export function columnId<T>(def: DataTableColumn<T>): string | undefined {
  if (def.id) return def.id;
  if ("accessorKey" in def && def.accessorKey != null) return String(def.accessorKey).replace(/\./g, "_");
  return typeof def.header === "string" ? def.header : undefined;
}

export function columnLabel<T>(def: DataTableColumn<T>): string {
  return metaOf(def).label ?? (typeof def.header === "string" ? def.header : (columnId(def) ?? ""));
}

/** The column's own value for a row: its accessorKey (dotted paths too) or accessorFn. */
export function columnValue<T>(def: DataTableColumn<T>, row: T, index = 0): unknown {
  if ("accessorFn" in def && typeof def.accessorFn === "function") return def.accessorFn(row, index);
  if ("accessorKey" in def && def.accessorKey != null) {
    return String(def.accessorKey)
      .split(".")
      .reduce<unknown>((v, k) => (v == null ? v : (v as Record<string, unknown>)[k]), row);
  }
  return undefined;
}

/** The data columns in display order: `order` first (ids it names), then the rest as declared. */
export function orderColumns<T>(columns: DataTableColumn<T>[], order: string[] | undefined): DataTableColumn<T>[] {
  const data = columns.filter((c) => !UTILITY_IDS.has(columnId(c) ?? ""));
  if (!order?.length) return data;
  const byId = new Map(data.map((c) => [columnId(c), c]));
  const placed = order.map((id) => byId.get(id)).filter((c): c is DataTableColumn<T> => !!c);
  return [...placed, ...data.filter((c) => !placed.includes(c))];
}
