"use client";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Search, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { Kbd } from "../kbd/kbd";
import { Spinner } from "../spinner/spinner";
import { useKitLabels } from "../../lib/labels";

/** Dec 20 pick: the search window opens near the top over a lightly dimmed page (not the pop-up blur). */
export const commandOverlayClass =
  "fixed inset-0 bg-ember-deep/25 backdrop-blur-[2px] data-[state=open]:animate-ls-fade-in data-[state=closed]:animate-ls-fade-out";

// ---------------------------------------------------------------------------
// Raw cmdk wrappers, styled with tokens — compose these for custom palettes.
// ---------------------------------------------------------------------------

export type CommandProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive>;

const Command = React.forwardRef<React.ElementRef<typeof CommandPrimitive>, CommandProps>(({ className, ...props }, ref) => (
  <CommandPrimitive
    ref={ref}
    className={cn("flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-surface text-sm text-fg", className)}
    {...props}
  />
));
Command.displayName = "Command";

export type CommandInputProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>;

const CommandInput = React.forwardRef<React.ElementRef<typeof CommandPrimitive.Input>, CommandInputProps>(
  ({ className, ...props }, ref) => (
    <div className="flex items-center gap-2 border-b border-line px-4" cmdk-input-wrapper="">
      <Search className="size-4 shrink-0 text-fg-3" aria-hidden="true" />
      <CommandPrimitive.Input
        ref={ref}
        className={cn(
          "h-14 w-full bg-transparent text-base text-fg outline-none placeholder:text-fg-3 disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </div>
  ),
);
CommandInput.displayName = "CommandInput";

export type CommandListProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>;

const CommandList = React.forwardRef<React.ElementRef<typeof CommandPrimitive.List>, CommandListProps>(
  ({ className, ...props }, ref) => (
    <CommandPrimitive.List
      ref={ref}
      className={cn("min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-1.5 sm:max-h-[min(60vh,420px)]", className)}
      {...props}
    />
  ),
);
CommandList.displayName = "CommandList";

export type CommandEmptyProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>;

const CommandEmpty = React.forwardRef<React.ElementRef<typeof CommandPrimitive.Empty>, CommandEmptyProps>(
  ({ className, ...props }, ref) => (
    <CommandPrimitive.Empty ref={ref} className={cn("px-2 py-8 text-center text-sm text-fg-3", className)} {...props} />
  ),
);
CommandEmpty.displayName = "CommandEmpty";

export type CommandGroupProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>;

const CommandGroup = React.forwardRef<React.ElementRef<typeof CommandPrimitive.Group>, CommandGroupProps>(
  ({ className, ...props }, ref) => (
    <CommandPrimitive.Group
      ref={ref}
      className={cn(
        "overflow-hidden [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-fg-3",
        className,
      )}
      {...props}
    />
  ),
);
CommandGroup.displayName = "CommandGroup";

export type CommandSeparatorProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Separator>;

const CommandSeparator = React.forwardRef<React.ElementRef<typeof CommandPrimitive.Separator>, CommandSeparatorProps>(
  ({ className, ...props }, ref) => (
    <CommandPrimitive.Separator ref={ref} className={cn("-mx-1.5 my-1 h-px bg-line", className)} {...props} />
  ),
);
CommandSeparator.displayName = "CommandSeparator";

export type CommandItemProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>;

const CommandItem = React.forwardRef<React.ElementRef<typeof CommandPrimitive.Item>, CommandItemProps>(
  ({ className, ...props }, ref) => (
    <CommandPrimitive.Item
      ref={ref}
      className={cn(
        "relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-fg outline-none transition-colors duration-150 " +
          "data-[selected=true]:bg-surface-2 data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-3",
        className,
      )}
      {...props}
    />
  ),
);
CommandItem.displayName = "CommandItem";

// ---------------------------------------------------------------------------
// CommandMenu — the app's ⌘K palette, driven by data.
// ---------------------------------------------------------------------------

export interface CommandMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Display only; bind the key in the app. */
  shortcut?: string;
  /** Extra search terms (aliases, record numbers). */
  keywords?: string[];
  onSelect: () => void;
  /** Trailing detail: record type, customer, status. */
  meta?: React.ReactNode;
  disabled?: boolean;
}

export interface CommandMenuGroup {
  heading: string;
  items: CommandMenuItem[];
}

export interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: CommandMenuGroup[];
  /** Ids to float into a "Recent" group while the query is empty, in this order. */
  recentIds?: string[];
  /** Shows a spinner row under the input; the list still renders. */
  loading?: boolean;
  emptyText?: string;
  placeholder?: string;
  /** Called on every keystroke — wire async search here and pass results back through `groups`. */
  onQueryChange?: (query: string) => void;
  /** Set false when `groups` are already filtered server-side. */
  shouldFilter?: boolean;
  className?: string;
}

function CommandMenu({
  open,
  onOpenChange,
  groups,
  recentIds,
  loading = false,
  emptyText,
  placeholder,
  onQueryChange,
  shouldFilter = true,
  className,
}: CommandMenuProps) {
  const labels = useKitLabels();
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const handleQuery = (q: string) => {
    setQuery(q);
    onQueryChange?.(q);
  };

  const byId = React.useMemo(() => {
    const map = new Map<string, CommandMenuItem>();
    for (const g of groups) for (const it of g.items) map.set(it.id, it);
    return map;
  }, [groups]);

  const recents =
    query === "" && recentIds?.length
      ? recentIds.map((id) => byId.get(id)).filter((it): it is CommandMenuItem => it !== undefined)
      : [];
  const recentSet = new Set(recents.map((r) => r.id));

  const select = (item: CommandMenuItem) => {
    onOpenChange(false);
    item.onSelect();
  };

  const renderItem = (item: CommandMenuItem) => (
    <CommandItem
      key={item.id}
      value={item.label}
      keywords={item.keywords}
      disabled={item.disabled}
      onSelect={() => select(item)}
    >
      {item.icon}
      <span className="flex-1 truncate">{item.label}</span>
      {item.meta !== undefined ? <span className="ml-2 shrink-0 text-xs text-fg-3">{item.meta}</span> : null}
      {item.shortcut ? <Kbd className="ml-2">{item.shortcut}</Kbd> : null}
    </CommandItem>
  );

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={cn(commandOverlayClass, "z-dialog")} />
        {/* A window near the top from `sm` up; the whole screen on a phone. */}
        <div className="fixed inset-0 z-dialog flex items-start justify-center sm:px-4 sm:pt-[9vh]">
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className={cn(
              "relative flex h-full w-full flex-col overflow-hidden bg-surface outline-none sm:h-auto sm:max-h-[70vh] sm:max-w-[720px] sm:rounded-lg sm:border sm:border-line sm:shadow-ls-3 " +
                "data-[state=open]:animate-ls-scale-in data-[state=closed]:animate-ls-scale-out",
              className,
            )}
          >
            <DialogPrimitive.Title className="sr-only">{labels.commandMenu}</DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label={labels.close}
              className="absolute right-3 top-3 z-sticky inline-flex size-8 items-center justify-center rounded-md text-fg-3 outline-none transition-colors duration-150 hover:bg-surface-2 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <X className="size-4" aria-hidden="true" />
            </DialogPrimitive.Close>
            <Command loop shouldFilter={shouldFilter} label={labels.commandMenu}>
              <CommandInput value={query} onValueChange={handleQuery} placeholder={placeholder ?? labels.searchOrJump} autoFocus className="pr-10" />
              {loading ? (
                <div className="flex items-center gap-2 border-b border-line px-3 py-2 text-xs text-fg-3">
                  <Spinner size="sm" label={labels.searching} />
                  <span aria-hidden="true">{labels.searching}</span>
                </div>
              ) : null}
              <CommandList>
                <CommandEmpty>{emptyText ?? labels.noResults}</CommandEmpty>
                {recents.length ? <CommandGroup heading={labels.recent}>{recents.map(renderItem)}</CommandGroup> : null}
                {groups.map((group) => {
                  const items = recentSet.size ? group.items.filter((it) => !recentSet.has(it.id)) : group.items;
                  if (!items.length) return null;
                  return (
                    <CommandGroup key={group.heading} heading={group.heading}>
                      {items.map(renderItem)}
                    </CommandGroup>
                  );
                })}
              </CommandList>
            </Command>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
CommandMenu.displayName = "CommandMenu";

/** Binds ⌘K / Ctrl+K to toggle. `const { open, setOpen } = useCommandMenu();` */
function useCommandMenu(initialOpen = false) {
  const [open, setOpen] = React.useState(initialOpen);
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
  return { open, setOpen };
}

export { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator, CommandMenu, useCommandMenu };
