"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

/**
 * Three table looks (Dec 20 picks), chosen with `variant`:
 *
 * - `inline` (default): a table inside a page or a card — lines on a record, reports, totals. 12px gray
 *   column names, a thin line under each row, the first and last columns flush with the card edge.
 * - `list`: the shared main list. A white sheet on the page with a light gray band behind 13px column
 *   names, 14px rows about 48px apart, 20px in from the sheet edge. `inCard` drops the sheet and the band
 *   (a list inside a white card, so there is no box inside a box).
 * - `boxed`: a picker in a pop-up. An outlined box whose rows scroll under a gray band of 12px names.
 */
export type TableVariant = "inline" | "list" | "boxed";
export type TableDensity = "compact" | "default";
/** `floor`: the same table at the floor size (16px rows, 14px column names, taller rows). */
export type TableSize = "desk" | "floor";

interface TableContextValue {
  variant: TableVariant;
  density: TableDensity;
  size: TableSize;
  inCard: boolean;
}

const TableContext = React.createContext<TableContextValue>({ variant: "inline", density: "default", size: "desk", inCard: false });

/** The table's look, for pieces that render inside it (DataTable's own rows). */
export function useTableContext(): TableContextValue {
  return React.useContext(TableContext);
}

/** The light gray band behind column names and totals: surface-2 at 60% on the white sheet, opaque so rows scroll under it. */
export const tableBandClassName = "bg-[color-mix(in_srgb,var(--ls-surface-2)_60%,var(--ls-surface-card))]";
/** The faint orange a clickable row turns under the pointer. */
export const tableRowHoverClassName = "hover:bg-[color-mix(in_srgb,var(--ls-link)_4%,transparent)]";
/** Pickers in a pop-up: the row is the button, a shade stronger. */
const pickerRowHoverClassName = "hover:bg-[color-mix(in_srgb,var(--ls-link)_6%,transparent)]";

const wrapperVariants = cva("relative w-full overflow-auto", {
  variants: {
    variant: {
      inline: "",
      list: "",
      boxed: "rounded-lg border border-line bg-surface-card",
    },
    inCard: { true: "", false: "" },
  },
  // A list is a white sheet on the page; inside a white card it has no sheet of its own.
  compoundVariants: [{ variant: "list", inCard: false, className: "rounded-lg bg-surface-card" }],
  defaultVariants: { variant: "inline", inCard: false },
});

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** `inline` (default) inside a page; `list` for the shared main list; `boxed` for a picker in a pop-up. */
  variant?: TableVariant;
  /** `compact` tightens rows. Flows to every TableHead and TableCell. */
  density?: TableDensity;
  /** `floor` for floor screens: 16px rows, 14px column names. */
  size?: TableSize;
  /** A `list` table inside a white card: no sheet, no band, 12px in from the edge. */
  inCard?: boolean;
  /** Classes for the scrolling wrapper rather than the `<table>`. */
  wrapperClassName?: string;
  /** Props for the scrolling wrapper (a ref for a scroll root, a style with a max height). */
  wrapperProps?: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> };
}

/** Styled table elements. Small static tables inside a page use it directly; lists use DataTable. */
const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, variant = "inline", density = "default", size = "desk", inCard = false, wrapperClassName, wrapperProps, ...props }, ref) => {
    const value = React.useMemo(() => ({ variant, density, size, inCard }), [variant, density, size, inCard]);
    const { className: wrapperPropsClassName, ...restWrapperProps } = wrapperProps ?? {};
    return (
      <TableContext.Provider value={value}>
        <div
          data-variant={variant}
          className={cn(wrapperVariants({ variant, inCard }), wrapperPropsClassName, wrapperClassName)}
          {...restWrapperProps}
        >
          <table
            ref={ref}
            data-density={density}
            data-size={size}
            className={cn("w-full caption-bottom border-separate border-spacing-0 text-fg", size === "floor" ? "text-base" : "text-sm", className)}
            {...props}
          />
        </div>
      </TableContext.Provider>
    );
  },
);
Table.displayName = "Table";

export type TableHeaderProps = React.HTMLAttributes<HTMLTableSectionElement>;

/** Column names take their middle gray from here (the head cells carry only the size). */
const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("text-fg-3", className)} {...props} />
));
TableHeader.displayName = "TableHeader";

export type TableBodyProps = React.HTMLAttributes<HTMLTableSectionElement>;

/** The last row carries no line; a group heading row takes the line from the row above it. */
const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&>tr:last-child>td]:border-b-0 [&>tr:has(+tr[data-group-row])>td]:border-b-0", className)}
    {...props}
  />
));
TableBody.displayName = "TableBody";

export type TableFooterProps = React.HTMLAttributes<HTMLTableSectionElement>;

/** Totals: the cells sit on the light gray band under a slightly thicker line. Start the row with `TableTotalLabel`. */
const TableFooter = React.forwardRef<HTMLTableSectionElement, TableFooterProps>(({ className, ...props }, ref) => (
  <tfoot ref={ref} data-row="totals" className={cn("font-medium text-fg", className)} {...props} />
));
TableFooter.displayName = "TableFooter";

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  /** Faint orange under the pointer and a pointer cursor. Defaults to true when `onClick` is set. */
  interactive?: boolean;
}

const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(({ className, interactive, ...props }, ref) => {
  const { variant } = React.useContext(TableContext);
  const clickable = interactive ?? !!props.onClick;
  return (
    <tr
      ref={ref}
      className={cn(
        "transition-colors duration-150 data-[state=selected]:bg-accent-soft",
        clickable && cn("cursor-pointer", variant === "boxed" ? pickerRowHoverClassName : tableRowHoverClassName),
        className,
      )}
      {...props}
    />
  );
});
TableRow.displayName = "TableRow";

/** Horizontal padding per look: `inline` sits flush with the card edge, `list` is 20px in (12px in a card). */
function edgePadding(variant: TableVariant, inCard: boolean): string {
  if (variant === "inline") return "pl-0 pr-3 last:pr-0";
  if (variant === "list") return inCard ? "px-3" : "px-3 first:pl-5 last:pr-5";
  return "px-3";
}

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** Right-aligned, tabular figures. */
  numeric?: boolean;
}

const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(({ className, numeric = false, ...props }, ref) => {
  const { variant, density, size, inCard } = React.useContext(TableContext);
  const compact = density === "compact";
  const band = (variant === "list" && !inCard) || variant === "boxed";
  return (
    <th
      ref={ref}
      className={cn(
        // No color here: the gray comes from TableHeader, so the 13px size is never merged away by a color class.
        "whitespace-nowrap border-b border-line text-left align-middle font-medium",
        edgePadding(variant, inCard),
        variant === "list"
          ? cn(size === "floor" ? "text-sm" : "text-label", compact ? "h-9" : "h-11")
          : cn(size === "floor" ? "text-sm" : "text-xs", variant === "boxed" ? (compact ? "py-1.5" : "py-2") : compact ? "py-1" : "py-1.5"),
        band && (variant === "boxed" ? "bg-surface-2" : tableBandClassName),
        numeric && "text-right tabular-nums",
        className,
      )}
      {...props}
    />
  );
});
TableHead.displayName = "TableHead";

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /** Right-aligned, tabular figures. Write the unit with the number: "24,180 lbs". */
  numeric?: boolean;
}

function cellPaddingY(variant: TableVariant, density: TableDensity, size: TableSize): string {
  if (density === "compact") return variant === "list" ? "py-2" : "py-1.5";
  if (size === "floor") return variant === "list" ? "py-4" : "py-3";
  return variant === "list" ? "py-3.5" : "py-2.5";
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(({ className, numeric = false, ...props }, ref) => {
  const { variant, density, size, inCard } = React.useContext(TableContext);
  return (
    <td
      ref={ref}
      className={cn(
        "border-b border-line align-middle",
        edgePadding(variant, inCard),
        cellPaddingY(variant, density, size),
        variant === "list" && "whitespace-nowrap",
        numeric && "text-right tabular-nums",
        className,
      )}
      {...props}
    />
  );
});
TableCell.displayName = "TableCell";

export type TableTotalCellProps = TableCellProps;

/** A cell of the totals row: the light gray band, a 2px line above, 12px top and bottom. */
const TableTotalCell = React.forwardRef<HTMLTableCellElement, TableTotalCellProps>(({ className, ...props }, ref) => {
  const { size } = React.useContext(TableContext);
  return (
    <TableCell
      ref={ref}
      className={cn("whitespace-nowrap border-b-0 border-t-2 border-line", size === "floor" ? "py-4" : "py-3", tableBandClassName, className)}
      {...props}
    />
  );
});
TableTotalCell.displayName = "TableTotalCell";

export type TableTotalLabelProps = React.HTMLAttributes<HTMLSpanElement>;

/** "Total" in small gray, for the first cell of the totals row. */
const TableTotalLabel = React.forwardRef<HTMLSpanElement, TableTotalLabelProps>(({ className, children, ...props }, ref) => {
  const labels = useKitLabels();
  return (
    <span ref={ref} className={cn("font-normal text-fg-3", className)} {...props}>
      <span className="text-label">{children ?? labels.total}</span>
    </span>
  );
});
TableTotalLabel.displayName = "TableTotalLabel";

export interface TableGroupRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  /** How many columns the heading spans. */
  colSpan: number;
}

/** A heading row that groups the rows under it (a customer, an order): small gray words, no band. */
const TableGroupRow = React.forwardRef<HTMLTableRowElement, TableGroupRowProps>(({ colSpan, className, children, ...props }, ref) => {
  const { variant, inCard } = React.useContext(TableContext);
  return (
    <tr ref={ref} data-group-row="" className={cn(className)} {...props}>
      <td
        colSpan={colSpan}
        className={cn(
          "border-b border-line pb-1.5 pt-3 text-2xs font-semibold text-fg-3 [tr:first-child>&]:pt-1",
          variant === "inline" ? "px-0" : variant === "list" && !inCard ? "px-5" : "px-3",
        )}
      >
        {children}
      </td>
    </tr>
  );
});
TableGroupRow.displayName = "TableGroupRow";

export type TableCellNoteProps = React.HTMLAttributes<HTMLSpanElement>;

/**
 * The small second line under a cell's value (the line number under an order): 12px middle gray.
 * Use as sparingly as possible — most of the time the value stands on its own.
 */
const TableCellNote = React.forwardRef<HTMLSpanElement, TableCellNoteProps>(({ className, ...props }, ref) => (
  <span ref={ref} className={cn("mt-0.5 block text-xs font-normal text-fg-3", className)} {...props} />
));
TableCellNote.displayName = "TableCellNote";

export type TableCaptionProps = React.HTMLAttributes<HTMLTableCaptionElement>;

/** Screen-reader only. Visible captions are not used. */
const TableCaption = React.forwardRef<HTMLTableCaptionElement, TableCaptionProps>(({ className, ...props }, ref) => (
  <caption ref={ref} className={cn("sr-only", className)} {...props} />
));
TableCaption.displayName = "TableCaption";

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableTotalCell,
  TableTotalLabel,
  TableGroupRow,
  TableCellNote,
  TableCaption,
};
