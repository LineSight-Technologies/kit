"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Command as CommandPrimitive } from "cmdk";
import { Check, ChevronDown, Plus, Search, X } from "lucide-react";
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";
import { useFieldControl } from "../field/field";
import { controlIconClasses, controlVariants, useControlSize, type ControlSize } from "../input/input";
import { Spinner } from "../spinner/spinner";
import { useKitLabels } from "../../lib/labels";

export interface ComboboxOption {
  value: string;
  label: string;
  /** Gray second line under the label in the open list: a town, a street, a part's description. */
  hint?: ReactNode;
  /** Right-aligned detail in the list: a code, a count. */
  meta?: ReactNode;
  /** Replaces the label in the open list only (e.g. a rack code in semibold). The closed box shows `label`. */
  display?: ReactNode;
  /** Options with a group render under that heading, in the order first seen. Searched too. */
  group?: string;
  /** Extra search terms beyond the label. */
  keywords?: string[];
  disabled?: boolean;
}

/** A last line that is always there, under the matches: a plus and "Add ship-to…", opening a small add pop-up. Leave the "+" out of `label`. */
export interface ComboboxAddOption {
  label: string;
  onSelect: () => void;
}

interface ComboboxBaseProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "children"> {
  options: ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  /** Shown when the search matches nothing. */
  emptyText?: string;
  /** The search line shows once there are more than this many options (or always with `onSearch`). */
  searchAfter?: number;
  /** Replaces the list with a spinner while async options load. */
  loading?: boolean;
  /** Async option loading. Called 200 ms after the user stops typing, and with "" when the list opens. */
  onSearch?: (query: string) => void;
  /** Offers a "Create “query”" row when the typed text matches no option label. */
  onCreate?: (query: string) => void;
  /** A last line that is always offered ("+ Add carrier…"); selecting it closes the list and calls `onSelect`. */
  addOption?: ComboboxAddOption;
  /** The text box heights: `sm` 32px, `md` 36px, `floor` 48px, `floor-lg` 56px. */
  size?: ControlSize;
  disabled?: boolean;
  /** Shows a clear button when something is selected. */
  clearable?: boolean;
  /** Submits the selection in a plain form (hidden input). */
  name?: string;
  /** Chips shown before collapsing into "+N" (multiple only). */
  maxChips?: number;
  required?: boolean;
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false;
  value?: string | null;
  onChange?: (value: string | null) => void;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  multiple: true;
  value?: string[];
  onChange?: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

/** Internal: the union collapsed so one implementation can destructure it. */
type LooseProps = ComboboxBaseProps & {
  multiple?: boolean;
  value?: string | string[] | null;
  onChange?: (value: never) => void;
};

const multiHeight: Record<ControlSize, string> = {
  sm: "h-auto min-h-control-sm py-1",
  md: "h-auto min-h-control py-1",
  lg: "h-auto min-h-control py-1",
  floor: "h-auto min-h-control-floor py-1.5",
  "floor-lg": "h-auto min-h-control-floor-lg py-2",
};

const SEARCH_DEBOUNCE_MS = 200;
const CREATE_PREFIX = "__create__ ";
const ADD_VALUE = "__add__";

/**
 * Lowercased with punctuation gone, so "RM" finds "R.M. Creations". A mark between two digits stays:
 * 0.0157 and 3/16 are numbers, and 3/16 is not 316.
 */
function searchable(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, (mark, at: number, all: string) =>
      /\d/.test(all[at - 1] ?? "") && /\d/.test(all[at + 1] ?? "") ? mark : "",
    );
}

/** Every typed word must appear somewhere in the option's label, keywords or group. */
function filterOption(value: string, search: string, keywords?: string[]): number {
  if (value.startsWith(CREATE_PREFIX) || value === ADD_VALUE) return 1;
  const words = searchable(search).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const hay = searchable((keywords ?? []).join(" "));
  return words.every((w) => hay.includes(w)) ? 1 : 0;
}

const itemClasses =
  "relative flex cursor-default select-none items-start gap-2 rounded-sm px-2 py-1.5 text-sm text-fg outline-none " +
  "data-[selected=true]:bg-surface-2 data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50";

const floorItemClasses = "py-3 text-base";

/** The pick-several tick box in the open list: black when ticked, like Checkbox. */
function Tick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-sm border",
        on ? "border-accent bg-accent text-accent-fg" : "border-fg bg-surface-card",
      )}
    >
      {on && <Check className="size-3.5" strokeWidth={3} />}
    </span>
  );
}

/**
 * The searchable picker (ERP picks, Dec 20) for customers, vendors, parts, carriers, ship-tos: a box
 * like the dropdown that opens a list; past `searchAfter` choices a search line sits on top, and each
 * line can carry a gray second line. Under 8 choices it looks like a dropdown.
 */
export const Combobox = forwardRef<HTMLDivElement, ComboboxProps>((props, ref) => {
  const {
    options,
    placeholder: placeholderProp,
    searchPlaceholder: searchPlaceholderProp,
    emptyText: emptyTextProp,
    searchAfter = 7,
    loading = false,
    onSearch,
    onCreate,
    addOption,
    size: sizeProp,
    disabled = false,
    clearable = false,
    name,
    maxChips = 3,
    className,
    multiple,
    value,
    onChange,
    required: _required,
    onKeyDown,
    ...rest
  } = props as LooseProps;

  const labels = useKitLabels();
  const placeholder = placeholderProp ?? labels.choose;
  const searchPlaceholder = searchPlaceholderProp ?? labels.searchPlaceholder;
  const emptyText = emptyTextProp ?? labels.nothingMatches;
  const aria = useFieldControl(props);
  const size = useControlSize(sizeProp);
  const floor = size === "floor" || size === "floor-lg";
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const listRoot = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const showSearch = Boolean(onSearch) || Boolean(onCreate) || options.length > searchAfter;

  const selected = useMemo<string[]>(() => {
    if (multiple) return Array.isArray(value) ? value : [];
    return typeof value === "string" && value !== "" ? [value] : [];
  }, [multiple, value]);

  const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);

  /** Options in their groups, groups in the order first seen; ungrouped options first. */
  const grouped = useMemo(() => {
    const order: (string | undefined)[] = [];
    const map = new Map<string | undefined, ComboboxOption[]>();
    for (const o of options) {
      if (!map.has(o.group)) {
        map.set(o.group, []);
        order.push(o.group);
      }
      map.get(o.group)!.push(o);
    }
    return order.map((g) => ({ group: g, items: map.get(g)! }));
  }, [options]);

  const emit = useCallback(
    (next: string[]) => {
      const fire = onChange as ((v: string[] | string | null) => void) | undefined;
      if (multiple) fire?.(next);
      else fire?.(next[0] ?? null);
    },
    [multiple, onChange],
  );

  const toggle = (v: string) => {
    if (multiple) {
      emit(selected.includes(v) ? selected.filter((s) => s !== v) : [...selected, v]);
    } else {
      emit(selected[0] === v && clearable ? [] : [v]);
      setOpen(false);
    }
  };

  const remove = (v: string, e?: MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    emit(selected.filter((s) => s !== v));
  };

  // Async search: debounced on typing, immediate "" when the list opens.
  useEffect(() => {
    if (!open || !onSearch) return;
    const t = setTimeout(() => onSearch(query), query === "" ? 0 : SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [open, query, onSearch]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const trimmed = query.trim();
  const showCreate =
    Boolean(onCreate) &&
    trimmed !== "" &&
    !options.some((o) => o.label.toLowerCase() === trimmed.toLowerCase());

  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
    } else if (multiple && e.key === "Backspace" && selected.length) {
      emit(selected.slice(0, -1));
    }
  };

  const visibleChips = selected.slice(0, maxChips);
  const overflow = selected.length - visibleChips.length;
  const hasValue = selected.length > 0;

  const renderOption = (o: ComboboxOption) => {
    const isSelected = selected.includes(o.value);
    return (
      <CommandPrimitive.Item
        key={o.value}
        value={o.value}
        keywords={[o.label, ...(o.keywords ?? []), ...(o.group ? [o.group] : [])]}
        disabled={o.disabled}
        onSelect={() => toggle(o.value)}
        aria-selected={isSelected}
        data-checked={isSelected || undefined}
        className={cn(itemClasses, floor && floorItemClasses)}
      >
        {multiple ? (
          <Tick on={isSelected} />
        ) : (
          <Check className={cn("mt-0.5 size-3.5 shrink-0", isSelected ? "opacity-100" : "opacity-0")} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate">{o.display ?? o.label}</span>
          {o.hint != null && <span className="block text-xs text-fg-3">{o.hint}</span>}
        </span>
        {o.meta != null && <span className="shrink-0 text-xs text-fg-3">{o.meta}</span>}
      </CommandPrimitive.Item>
    );
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={disabled ? undefined : setOpen}>
      <PopoverPrimitive.Trigger asChild disabled={disabled}>
        <div
          ref={ref}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-disabled={disabled || undefined}
          data-disabled={disabled || undefined}
          data-placeholder={hasValue ? undefined : ""}
          data-size={size}
          onKeyDown={handleTriggerKeyDown}
          className={cn(
            "flex w-full cursor-pointer items-center gap-2 text-left",
            controlVariants({ size }),
            controlIconClasses[size],
            multiple && multiHeight[size],
            "outline-none focus-visible:border-focus focus-visible:ring-[3px] focus-visible:ring-focus/15",
            "aria-invalid:border-danger aria-invalid:focus-visible:border-danger aria-invalid:focus-visible:ring-danger/15",
            "data-[missing=true]:border-danger data-[missing=true]:bg-danger-soft",
            "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
            "data-[placeholder]:text-fg-3",
            className,
          )}
          {...rest}
          {...aria}
        >
          <span className={cn("flex min-w-0 flex-1 items-center gap-1", multiple ? "flex-wrap" : "truncate")}>
            {!hasValue && <span className="truncate">{placeholder}</span>}
            {hasValue && !multiple && <span className="truncate">{byValue.get(selected[0]!)?.label ?? selected[0]}</span>}
            {hasValue &&
              multiple &&
              visibleChips.map((v) => (
                <span
                  key={v}
                  className="inline-flex h-6 max-w-full items-center gap-1 rounded-sm bg-surface-3 pl-2 pr-1 text-xs text-fg"
                >
                  <span className="truncate">{byValue.get(v)?.label ?? v}</span>
                  {!disabled && (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={labels.removeNamed(byValue.get(v)?.label ?? v)}
                      onClick={(e) => remove(v, e)}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="inline-flex size-4 items-center justify-center rounded-sm text-fg-3 transition-colors duration-150 hover:bg-surface-2 hover:text-fg [&_svg]:size-3"
                    >
                      <X />
                    </button>
                  )}
                </span>
              ))}
            {overflow > 0 && (
              <span className="inline-flex h-6 items-center rounded-sm bg-surface-3 px-2 text-xs text-fg-2">+{overflow}</span>
            )}
          </span>
          {clearable && hasValue && !disabled && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={labels.clear}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                emit([]);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="inline-flex shrink-0 items-center justify-center rounded-sm text-fg-3 transition-colors duration-150 hover:text-fg"
            >
              <X />
            </button>
          )}
          <ChevronDown className="shrink-0 text-fg-3" />
          {name &&
            (multiple ? (
              selected.map((v) => <input key={v} type="hidden" name={name} value={v} />)
            ) : (
              <input type="hidden" name={name} value={selected[0] ?? ""} />
            ))}
        </div>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          onOpenAutoFocus={(e) => {
            // Focus the search line here, not with autoFocus. autoFocus runs while React mounts the list,
            // before this popover registers as the top focus layer; inside a Dialog, the Dialog's focus trap
            // saw focus leave it and pulled it back to the trigger, so typing never reached the search line.
            // By the time this runs the popover is the top layer. Without a search line, the list root takes
            // focus so Up / Down / Enter still work.
            e.preventDefault();
            (showSearch ? searchRef.current : listRoot.current)?.focus();
          }}
          className={cn(
            "z-dropdown w-[var(--radix-popover-trigger-width)] min-w-[280px] overflow-hidden rounded-lg border border-line bg-surface-card p-0 text-fg shadow-ls-2",
            "data-[state=open]:animate-ls-scale-in data-[state=closed]:animate-ls-scale-out",
          )}
        >
          <CommandPrimitive
            ref={listRoot}
            tabIndex={-1}
            shouldFilter={!onSearch}
            filter={filterOption}
            loop
            className="flex flex-col outline-none"
          >
            {showSearch && (
              <div className={cn("flex items-center gap-2 border-b border-line px-3", floor ? "[&_svg]:size-5" : "[&_svg]:size-4")}>
                <Search className="shrink-0 text-fg-3" />
                <CommandPrimitive.Input
                  ref={searchRef}
                  value={query}
                  onValueChange={setQuery}
                  placeholder={searchPlaceholder}
                  className={cn(
                    "w-full min-w-0 bg-transparent text-fg outline-none placeholder:text-fg-3",
                    floor ? "h-control-floor text-base" : "h-control text-sm",
                  )}
                />
              </div>
            )}
            <CommandPrimitive.List className="max-h-72 overflow-auto p-1">
              {loading && (
                // Not cmdk's Loading: it renders role="progressbar", which LineSight bans.
                <div className="flex items-center justify-center py-6 text-fg-3">
                  <Spinner size="md" label={labels.loading} />
                </div>
              )}
              {!loading && !showCreate && (
                <CommandPrimitive.Empty className="px-3 py-4 text-center text-sm text-fg-3">{emptyText}</CommandPrimitive.Empty>
              )}
              {!loading &&
                grouped.map(({ group, items }) =>
                  group ? (
                    <CommandPrimitive.Group
                      key={group}
                      heading={group}
                      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-2xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-fg-3"
                    >
                      {items.map(renderOption)}
                    </CommandPrimitive.Group>
                  ) : (
                    items.map(renderOption)
                  ),
                )}
              {!loading && showCreate && (
                <CommandPrimitive.Item
                  forceMount
                  value={`${CREATE_PREFIX}${trimmed}`}
                  onSelect={() => {
                    onCreate?.(trimmed);
                    setOpen(false);
                  }}
                  className={cn(itemClasses, "items-center", floor && floorItemClasses)}
                >
                  <Plus className="size-3.5 shrink-0 text-fg-3" />
                  <span className="min-w-0 flex-1 truncate">{labels.create(trimmed)}</span>
                </CommandPrimitive.Item>
              )}
              {!loading && addOption && (
                <CommandPrimitive.Item
                  forceMount
                  value={ADD_VALUE}
                  onSelect={() => {
                    setOpen(false);
                    addOption.onSelect();
                  }}
                  className={cn(itemClasses, "items-center", floor && floorItemClasses)}
                >
                  <Plus className="size-3.5 shrink-0 text-fg-3" />
                  <span className="min-w-0 flex-1 truncate">{addOption.label}</span>
                </CommandPrimitive.Item>
              )}
            </CommandPrimitive.List>
          </CommandPrimitive>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
});
Combobox.displayName = "Combobox";
