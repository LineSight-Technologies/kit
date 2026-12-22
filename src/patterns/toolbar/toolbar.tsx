"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronDown, Download, Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button, type ButtonProps } from "../../primitives/button/button";
import { Input, type InputProps } from "../../primitives/input/input";
import { IconButton } from "../../primitives/icon-button/icon-button";
import { Kbd } from "../../primitives/kbd/kbd";
import { Popover, PopoverContent, PopoverTrigger, type PopoverContentProps } from "../../primitives/popover/popover";
import { useKitLabels } from "../../lib/labels";

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

// ---------------------------------------------------------------------------------------------
// Toolbar — the bar above every list (Dec 20 picks): Filters and search on the left; Export to Excel
// and Columns on the right; the filters that are on as gray chips on a second row.
// ---------------------------------------------------------------------------------------------

export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** A `SearchInput`, left, after the Filters button. */
  search?: React.ReactNode;
  /** Left of the search: the `FiltersButton` (or older `FilterMenu`s / `FilterChip`s). */
  filters?: React.ReactNode;
  /** A `ViewToggle`, right side. */
  view?: React.ReactNode;
  /** Right side, in this order: the page's own buttons, `ExportButton`, Columns. */
  actions?: React.ReactNode;
  /** The filters that are on, as removable `FilterChip`s; renders a second row when present. */
  active?: React.ReactNode;
}

export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
  ({ search, filters, view, actions, active, className, children, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2">
        {filters}
        {search}
        {children}
        {view || actions ? (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {view}
            {actions}
          </div>
        ) : null}
      </div>
      {active ? (
        <div data-active-filters="" className="flex flex-wrap items-center gap-1.5">
          {active}
        </div>
      ) : null}
    </div>
  ),
);
Toolbar.displayName = "Toolbar";

// ---------------------------------------------------------------------------------------------
// FiltersButton / ExportButton — the two standard toolbar buttons
// ---------------------------------------------------------------------------------------------

export interface FiltersButtonProps extends Omit<ButtonProps, "children" | "variant"> {
  /** How many filters are on; shown in brackets, "Filters (2)", in the button's own words. */
  count?: number;
  /** The filter panel is showing. */
  open?: boolean;
  children?: React.ReactNode;
}

/** Small white "Filters" button with the sliders icon. Opens and closes the filter panel at the left of the list. */
export const FiltersButton = React.forwardRef<HTMLButtonElement, FiltersButtonProps>(
  ({ count = 0, open, size = "sm", children, className, ...props }, ref) => {
    const labels = useKitLabels();
    return (
      <Button
        ref={ref}
        variant="outline"
        size={size}
        aria-expanded={open}
        aria-pressed={open}
        data-state={open ? "open" : "closed"}
        leadingIcon={<SlidersHorizontal />}
        className={cn(open && "bg-surface-2", className)}
        {...props}
      >
        {children ?? labels.filters}
        {count > 0 ? <span className="tabular-nums">({count})</span> : null}
      </Button>
    );
  },
);
FiltersButton.displayName = "FiltersButton";

export interface ExportButtonProps extends Omit<ButtonProps, "variant" | "onClick"> {
  /** Builds and downloads the file. A promise keeps the spinner on until it settles. */
  onExport: () => void | Promise<unknown>;
}

/**
 * Small white "Export to Excel" with a download icon, left of Columns; a spinner while it works. It exports
 * the columns and rows the person sees. The file itself is the app's job (the ERP posts to its xlsx export).
 */
export const ExportButton = React.forwardRef<HTMLButtonElement, ExportButtonProps>(
  ({ onExport, size = "sm", children, loading, loadingText, ...props }, ref) => {
    const labels = useKitLabels();
    const [busy, setBusy] = React.useState(false);
    const alive = React.useRef(true);
    React.useEffect(
      () => () => {
        alive.current = false;
      },
      [],
    );
    return (
      <Button
        ref={ref}
        variant="outline"
        size={size}
        leadingIcon={<Download />}
        loading={loading || busy}
        loadingText={loadingText ?? labels.exporting}
        onClick={async () => {
          const result = onExport();
          if (!result || typeof (result as Promise<unknown>).then !== "function") return;
          setBusy(true);
          try {
            await result;
          } finally {
            if (alive.current) setBusy(false);
          }
        }}
        {...props}
      >
        {children ?? labels.exportToExcel}
      </Button>
    );
  },
);
ExportButton.displayName = "ExportButton";

// ---------------------------------------------------------------------------------------------
// SearchInput
// ---------------------------------------------------------------------------------------------

function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<T | null>).current = node;
    }
  };
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

export interface SearchInputProps extends Omit<InputProps, "value" | "onChange" | "leading" | "trailing" | "type"> {
  value: string;
  onChange: (value: string) => void;
  /** Fires `debounceMs` after the last keystroke — wire fetching here. */
  onDebouncedChange?: (value: string) => void;
  debounceMs?: number;
  /** Shows a "/" Kbd while empty and focuses the field when "/" is pressed outside another input. */
  shortcut?: boolean;
}

/**
 * A magnifier in every search box (Dec 20 pick), at the box heights: `md` 36px on lists (default), `sm`
 * 32px inside small pop-ups, `floor` 48px on floor screens. 288px wide from the small breakpoint up.
 */
export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    { value, onChange, onDebouncedChange, debounceMs = 250, shortcut = false, placeholder, className, onFocus, onBlur, ...props },
    ref,
  ) => {
    const labels = useKitLabels();
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [focused, setFocused] = React.useState(false);
    const mounted = React.useRef(false);
    const debouncedRef = React.useRef(onDebouncedChange);
    debouncedRef.current = onDebouncedChange;

    React.useEffect(() => {
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      if (!debouncedRef.current) return;
      const t = window.setTimeout(() => debouncedRef.current?.(value), debounceMs);
      return () => window.clearTimeout(t);
    }, [value, debounceMs]);

    React.useEffect(() => {
      if (!shortcut) return;
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
        e.preventDefault();
        inputRef.current?.focus();
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }, [shortcut]);

    const showKbd = shortcut && !value && !focused;

    return (
      <Input
        ref={mergeRefs(ref, inputRef)}
        type="search"
        role="searchbox"
        placeholder={placeholder ?? labels.search}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        leading={<Search className="text-fg-3" />}
        trailing={
          value ? (
            <button
              type="button"
              aria-label={labels.clearSearch}
              onClick={() => {
                onChange("");
                inputRef.current?.focus();
              }}
              className={cn("-mr-1 flex size-6 items-center justify-center rounded-sm text-fg-3 transition-colors duration-150 hover:text-fg", focusRing)}
            >
              <X />
            </button>
          ) : showKbd ? (
            <Kbd aria-hidden="true">/</Kbd>
          ) : undefined
        }
        className={cn("w-full sm:w-72 [&_input::-webkit-search-cancel-button]:hidden", className)}
        {...props}
      />
    );
  },
);
SearchInput.displayName = "SearchInput";

// ---------------------------------------------------------------------------------------------
// FilterChip
// ---------------------------------------------------------------------------------------------

/** Shared pill shape. The look per state is in FilterChip. */
export const filterChipClassName =
  "inline-flex shrink-0 select-none items-center gap-1 whitespace-nowrap rounded-full border transition-colors duration-150 [&_svg]:shrink-0";

const filterChipSizeClassName = {
  md: "min-h-7 py-1 text-xs [&_svg]:size-3.5",
  /** Floor screens: 40px pill, 16px words, 20px icons. */
  floor: "min-h-10 py-2 text-base [&_svg]:size-5",
} as const;

const filterChipStateClassName = {
  /** A filter that is on: the gray pill with an × (Dec 20 pick, shared with the badges question). */
  active: "border-line bg-surface-2 text-fg-2",
  /** A menu that sets a filter, not yet set: a white pill. */
  inactive: "border-line-strong bg-surface-card text-fg-2 hover:bg-surface-2 hover:text-fg",
} as const;

export interface FilterChipProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  /** The column or field: drawn darker, with a colon when there is a value. */
  label: React.ReactNode;
  /** The applied value: "Customer: Apex Fabrication". */
  value?: React.ReactNode;
  /** Applied look. Defaults to `value != null`. */
  active?: boolean;
  /** Leading lucide icon. */
  icon?: React.ReactNode;
  /** Trailing lucide icon (a chevron on menu triggers). */
  trailing?: React.ReactNode;
  /** Adds the × and makes this an applied chip. */
  onRemove?: () => void;
  /** The single child (e.g. a router Link) becomes the chip. */
  asChild?: boolean;
  /** `floor`: a bigger pill for floor screens. */
  size?: "md" | "floor";
}

/**
 * A filter as a pill. Applied (with `onRemove`): the gray pill — the column name darker with a colon, the
 * value, a small gray ×. Without `onRemove` it is a white pill that opens something (see FilterMenu).
 */
export const FilterChip = React.forwardRef<HTMLButtonElement, FilterChipProps>(
  ({ label, value, active, icon, trailing, onRemove, asChild = false, size = "md", className, disabled, children, type, ...props }, ref) => {
    const labels = useKitLabels();
    const isActive = active ?? value != null;
    const inner = (
      <>
        {icon}
        <span className="truncate">
          <span className={cn(value != null && "font-medium text-fg")}>
            {label}
            {value != null ? ":" : null}
          </span>
          {value != null ? <span> {value}</span> : null}
        </span>
        {trailing}
      </>
    );
    const Comp = asChild ? Slot : "button";
    const compProps = asChild ? {} : { type: type ?? "button", disabled };
    const content = asChild ? React.cloneElement(React.Children.only(children) as React.ReactElement, undefined, inner) : inner;
    const floor = size === "floor";

    if (onRemove) {
      return (
        <span
          data-active={isActive || undefined}
          data-disabled={disabled || undefined}
          className={cn(
            filterChipClassName,
            filterChipSizeClassName[size],
            floor ? "pl-4 pr-2" : "pl-2.5 pr-1.5",
            isActive ? filterChipStateClassName.active : filterChipStateClassName.inactive,
            disabled && "pointer-events-none opacity-50",
            className,
          )}
        >
          <Comp
            ref={ref}
            data-active={isActive || undefined}
            className={cn("inline-flex min-w-0 items-center gap-1 rounded-full text-inherit", focusRing, "focus-visible:ring-offset-0")}
            {...compProps}
            {...props}
          >
            {content}
          </Comp>
          <button
            type="button"
            aria-label={typeof label === "string" ? labels.removeNamed(label) : labels.removeFilter}
            onClick={onRemove}
            disabled={disabled}
            className={cn(
              "flex shrink-0 items-center justify-center rounded-full text-fg-3 transition-colors duration-150 hover:bg-surface-3 hover:text-fg",
              floor ? "p-1.5" : "p-0.5 [&_svg]:size-3",
              focusRing,
              "focus-visible:ring-offset-0",
            )}
          >
            <X />
          </button>
        </span>
      );
    }

    return (
      <Comp
        ref={ref}
        data-active={isActive || undefined}
        className={cn(
          filterChipClassName,
          filterChipSizeClassName[size],
          floor ? "px-4" : "px-2.5",
          focusRing,
          "disabled:pointer-events-none disabled:opacity-50",
          isActive ? filterChipStateClassName.active : filterChipStateClassName.inactive,
          className,
        )}
        {...compProps}
        {...props}
      >
        {content}
      </Comp>
    );
  },
);
FilterChip.displayName = "FilterChip";

// ---------------------------------------------------------------------------------------------
// FilterMenu — a FilterChip that opens a Popover.
// ---------------------------------------------------------------------------------------------

export interface FilterMenuProps {
  label: React.ReactNode;
  /** Applied value shown on the chip; makes it active and, with `onClear`, removable. */
  value?: React.ReactNode;
  icon?: React.ReactNode;
  onClear?: () => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: PopoverContentProps["align"];
  /** Merged onto the popover panel. */
  className?: string;
  /** Merged onto the chip. */
  chipClassName?: string;
  children: React.ReactNode;
}

/**
 * A chip that opens a small filter box. For lists, prefer the column funnels and the Filters panel that
 * DataTable draws; FilterMenu stays for one-off filters outside a list.
 */
export function FilterMenu({ label, value, icon, onClear, open, defaultOpen, onOpenChange, align = "start", className, chipClassName, children }: FilterMenuProps) {
  const applied = value != null;
  return (
    <Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <FilterChip
          label={label}
          value={value}
          icon={icon}
          active={applied}
          onRemove={applied && onClear ? onClear : undefined}
          trailing={<ChevronDown className="text-fg-3" />}
          className={chipClassName}
        />
      </PopoverTrigger>
      <PopoverContent align={align} className={cn("w-60", className)}>
        {children}
      </PopoverContent>
    </Popover>
  );
}
FilterMenu.displayName = "FilterMenu";

// ---------------------------------------------------------------------------------------------
// ViewToggle — segmented control of 2–3 icon options.
// ---------------------------------------------------------------------------------------------

export interface ViewToggleOption {
  value: string;
  icon: React.ReactNode;
  label: string;
}

export interface ViewToggleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: ViewToggleOption[];
  value: string;
  onChange: (value: string) => void;
  /** Accessible name of the group. */
  label?: string;
}

export const ViewToggle = React.forwardRef<HTMLDivElement, ViewToggleProps>(
  ({ options, value, onChange, label, className, ...props }, ref) => {
    const labels = useKitLabels();
    return (
      <div ref={ref} role="group" aria-label={label ?? labels.view} className={cn("inline-flex shrink-0 items-center gap-0.5 rounded-md bg-surface-3 p-0.5", className)} {...props}>
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <IconButton
              key={opt.value}
              size="sm"
              variant="ghost"
              label={opt.label}
              aria-pressed={selected}
              data-state={selected ? "on" : "off"}
              onClick={() => onChange(opt.value)}
              className={cn(
                "rounded-sm focus-visible:ring-offset-surface-3",
                selected ? "bg-surface-card text-fg shadow-ls-1 hover:bg-surface-card" : "text-fg-2 hover:bg-surface-3 hover:text-fg",
              )}
            >
              {opt.icon}
            </IconButton>
          );
        })}
      </div>
    );
  },
);
ViewToggle.displayName = "ViewToggle";

// ---------------------------------------------------------------------------------------------
// BulkBar — the white card at the bottom while rows are ticked.
// ---------------------------------------------------------------------------------------------

export interface BulkBarProps extends React.HTMLAttributes<HTMLDivElement> {
  count: number;
  /** What is ticked, in words: "Two coils selected · 24,800 lbs". Defaults to "{count} selected". */
  label?: React.ReactNode;
  /** Buttons, right side, size `sm`: white `outline` ones, then at most one black `primary`. */
  actions?: React.ReactNode;
  onClear: () => void;
}

/**
 * Dec 20 pick: a white card with a shadow that stays at the bottom of the screen while the list scrolls —
 * what is ticked on the left, buttons on the right. It does not push the list down when it appears. Inside
 * AppShell the phone tab bar sits below the scrolling page, so `bottom-4` already clears it. Replaces the old
 * dark bar (the props are unchanged). DataTable draws it under the list through `renderBulkBar`.
 */
export const BulkBar = React.forwardRef<HTMLDivElement, BulkBarProps>(({ count, label, actions, onClear, className, ...props }, ref) => {
  const labels = useKitLabels();
  if (count <= 0) return null;
  return (
    <div
      ref={ref}
      role="region"
      aria-label={labels.selection}
      className={cn(
        "sticky bottom-4 z-sticky flex w-full flex-wrap items-center gap-3 rounded-lg border border-line bg-surface-card px-4 py-2.5 text-sm text-fg shadow-ls-3 animate-ls-slide-in-up",
        className,
      )}
      {...props}
    >
      <span aria-live="polite" className="min-w-0 flex-1 truncate font-medium tabular-nums">
        {label ?? labels.selected(count)}
      </span>
      <Button variant="ghost" size="sm" leadingIcon={<X />} onClick={onClear} aria-label={labels.clearSelection}>
        {labels.clear}
      </Button>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
});
BulkBar.displayName = "BulkBar";
