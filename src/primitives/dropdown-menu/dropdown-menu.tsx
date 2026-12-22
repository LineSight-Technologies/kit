"use client";

import * as React from "react";
import * as MenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight, Circle, Lock, MoreHorizontal } from "lucide-react";
import { cn } from "../../lib/cn";
import { IconButton } from "../icon-button/icon-button";
import { Kbd } from "../kbd/kbd";
import { useKitLabels } from "../../lib/labels";

const DropdownMenu = MenuPrimitive.Root;
const DropdownMenuTrigger = MenuPrimitive.Trigger;
const DropdownMenuGroup = MenuPrimitive.Group;
const DropdownMenuSub = MenuPrimitive.Sub;
const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup;

export type DropdownMenuSize = "md" | "floor";

/** Content size, read by every row so floor menus need no per-item prop. */
const MenuSizeContext = React.createContext<DropdownMenuSize>("md");

/** Menu panel chrome, shared by content and sub-content: the white card, 8px corners, lifted shadow. */
export const menuContentClass =
  "z-dropdown min-w-44 overflow-hidden rounded-lg border border-line bg-surface-card p-1 text-fg shadow-ls-2 outline-none " +
  "data-[state=open]:animate-ls-scale-in data-[state=closed]:animate-ls-scale-out";

/**
 * Dec 20 pick: a line in a menu is a 16px gray icon and 13px words; the line you point at turns beige.
 * Shared by item, checkbox item, radio item and sub trigger.
 */
export const menuRowClass =
  "relative flex cursor-default select-none items-center gap-2 rounded-sm px-2.5 py-1.5 text-label font-medium text-fg outline-none transition-colors duration-150 " +
  "data-[highlighted]:bg-surface-2 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-3";

/** Floor screens: 48px rows, 16px words, 20px icons. */
const menuRowFloorClass = "min-h-control-floor px-3 text-base [&_svg]:size-5";

/**
 * The pre-Dec 20 row look (14px, no weight, inset hover). Kept unchanged for consumers that borrowed it
 * (AppShell's sidebar rows). Menus use `menuRowClass`.
 */
export const menuItemClass =
  "relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-fg outline-none transition-colors duration-150 " +
  "data-[highlighted]:bg-surface-3 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-2";

function useRowClass() {
  const size = React.useContext(MenuSizeContext);
  return cn(menuRowClass, size === "floor" && menuRowFloorClass);
}

export interface DropdownMenuContentProps extends React.ComponentPropsWithoutRef<typeof MenuPrimitive.Content> {
  /** `floor`: 48px rows with 16px words and 20px icons, for floor screens. */
  size?: DropdownMenuSize;
}

const DropdownMenuContent = React.forwardRef<React.ElementRef<typeof MenuPrimitive.Content>, DropdownMenuContentProps>(
  ({ className, size = "md", sideOffset = 6, align = "end", collisionPadding = 8, ...props }, ref) => (
    <MenuSizeContext.Provider value={size}>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          ref={ref}
          sideOffset={sideOffset}
          align={align}
          collisionPadding={collisionPadding}
          data-size={size}
          className={cn(menuContentClass, className)}
          {...props}
        />
      </MenuPrimitive.Portal>
    </MenuSizeContext.Provider>
  ),
);
DropdownMenuContent.displayName = "DropdownMenuContent";

export interface DropdownMenuItemProps extends React.ComponentPropsWithoutRef<typeof MenuPrimitive.Item> {
  /** Leading lucide icon, drawn 16px gray. */
  icon?: React.ReactNode;
  /** Keyboard shortcut, right-aligned as a Kbd. Display only — bind the key yourself. */
  shortcut?: string;
  /**
   * Marks a destructive line (Void, Cancel order) for tests and analytics. Dec 20 pick: it is drawn like
   * every other line; the warning comes in the "Are you sure?" step after it. Put destructive items last.
   */
  destructive?: boolean;
  /**
   * The person's role cannot use this line: a lock takes the icon's place and the line fades. Pass the
   * reason as a string ("You don't have access to: voiding invoices"); it shows on hover and, on a tap
   * (tablets cannot point), under the line. Selecting a locked line does nothing.
   */
  locked?: boolean | string;
}

const DropdownMenuItem = React.forwardRef<React.ElementRef<typeof MenuPrimitive.Item>, DropdownMenuItemProps>(
  ({ className, icon, shortcut, destructive = false, locked = false, onSelect, children, ...props }, ref) => {
    const rowClass = useRowClass();
    const [explained, setExplained] = React.useState(false);
    const reason = typeof locked === "string" ? locked : undefined;
    const isLocked = locked !== false && locked !== "";

    return (
      <MenuPrimitive.Item
        ref={ref}
        data-destructive={destructive ? "" : undefined}
        data-locked={isLocked ? "" : undefined}
        // Not `disabled`: a disabled item takes no pointer, so the reason would never show. Set only when
        // locked, so it does not override Radix's own aria-disabled on a disabled item.
        {...(isLocked ? { "aria-disabled": true } : null)}
        title={reason}
        onSelect={(e) => {
          if (isLocked) {
            e.preventDefault();
            if (reason) setExplained((v) => !v);
            return;
          }
          onSelect?.(e);
        }}
        className={cn(
          rowClass,
          isLocked && "cursor-not-allowed",
          isLocked && !explained && "opacity-50",
          explained && "items-start",
          className,
        )}
        {...props}
      >
        {isLocked ? <Lock aria-hidden="true" className={explained ? "mt-0.5 opacity-50" : undefined} /> : icon}
        {explained && reason ? (
          <span className="min-w-0 flex-1">
            <span className="block text-fg-3">{children}</span>
            <span className="mt-0.5 block max-w-[18rem] whitespace-normal text-xs font-normal text-fg-2">{reason}</span>
          </span>
        ) : (
          <span className="flex-1 truncate">{children}</span>
        )}
        {shortcut ? <Kbd className="ml-4">{shortcut}</Kbd> : null}
      </MenuPrimitive.Item>
    );
  },
);
DropdownMenuItem.displayName = "DropdownMenuItem";

export type DropdownMenuCheckboxItemProps = React.ComponentPropsWithoutRef<typeof MenuPrimitive.CheckboxItem>;

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof MenuPrimitive.CheckboxItem>,
  DropdownMenuCheckboxItemProps
>(({ className, children, ...props }, ref) => {
  const rowClass = useRowClass();
  return (
    <MenuPrimitive.CheckboxItem ref={ref} className={cn(rowClass, "pl-8", className)} {...props}>
      <span className="absolute left-2.5 flex size-4 items-center justify-center">
        <MenuPrimitive.ItemIndicator>
          <Check className="size-4 text-fg" />
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
});
DropdownMenuCheckboxItem.displayName = "DropdownMenuCheckboxItem";

export type DropdownMenuRadioItemProps = React.ComponentPropsWithoutRef<typeof MenuPrimitive.RadioItem>;

const DropdownMenuRadioItem = React.forwardRef<React.ElementRef<typeof MenuPrimitive.RadioItem>, DropdownMenuRadioItemProps>(
  ({ className, children, ...props }, ref) => {
    const rowClass = useRowClass();
    return (
      <MenuPrimitive.RadioItem ref={ref} className={cn(rowClass, "pl-8", className)} {...props}>
        <span className="absolute left-2.5 flex size-4 items-center justify-center">
          <MenuPrimitive.ItemIndicator>
            <Circle className="size-2 fill-current text-fg" />
          </MenuPrimitive.ItemIndicator>
        </span>
        {children}
      </MenuPrimitive.RadioItem>
    );
  },
);
DropdownMenuRadioItem.displayName = "DropdownMenuRadioItem";

export type DropdownMenuLabelProps = React.ComponentPropsWithoutRef<typeof MenuPrimitive.Label>;

/** Group label. Plain 12px gray — no uppercase, no tracking. */
const DropdownMenuLabel = React.forwardRef<React.ElementRef<typeof MenuPrimitive.Label>, DropdownMenuLabelProps>(
  ({ className, ...props }, ref) => (
    <MenuPrimitive.Label ref={ref} className={cn("px-2.5 py-1.5 text-xs font-medium text-fg-3", className)} {...props} />
  ),
);
DropdownMenuLabel.displayName = "DropdownMenuLabel";

export type DropdownMenuSeparatorProps = React.ComponentPropsWithoutRef<typeof MenuPrimitive.Separator>;

const DropdownMenuSeparator = React.forwardRef<React.ElementRef<typeof MenuPrimitive.Separator>, DropdownMenuSeparatorProps>(
  ({ className, ...props }, ref) => (
    <MenuPrimitive.Separator ref={ref} className={cn("-mx-1 my-1 h-px bg-line", className)} {...props} />
  ),
);
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

export interface DropdownMenuSubTriggerProps extends React.ComponentPropsWithoutRef<typeof MenuPrimitive.SubTrigger> {
  icon?: React.ReactNode;
}

const DropdownMenuSubTrigger = React.forwardRef<React.ElementRef<typeof MenuPrimitive.SubTrigger>, DropdownMenuSubTriggerProps>(
  ({ className, icon, children, ...props }, ref) => {
    const rowClass = useRowClass();
    return (
      <MenuPrimitive.SubTrigger ref={ref} className={cn(rowClass, "data-[state=open]:bg-surface-2", className)} {...props}>
        {icon}
        <span className="flex-1 truncate">{children}</span>
        <ChevronRight className="ml-4" />
      </MenuPrimitive.SubTrigger>
    );
  },
);
DropdownMenuSubTrigger.displayName = "DropdownMenuSubTrigger";

export type DropdownMenuSubContentProps = React.ComponentPropsWithoutRef<typeof MenuPrimitive.SubContent>;

const DropdownMenuSubContent = React.forwardRef<React.ElementRef<typeof MenuPrimitive.SubContent>, DropdownMenuSubContentProps>(
  ({ className, sideOffset = 4, ...props }, ref) => (
    <MenuPrimitive.Portal>
      <MenuPrimitive.SubContent ref={ref} sideOffset={sideOffset} className={cn(menuContentClass, className)} {...props} />
    </MenuPrimitive.Portal>
  ),
);
DropdownMenuSubContent.displayName = "DropdownMenuSubContent";

// ---------------------------------------------------------------------------
// ActionMenu — the record / line overflow menu as data.
// ---------------------------------------------------------------------------

export interface ActionMenuAction {
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  /** Marks the line; drawn like any other (see DropdownMenuItem). */
  destructive?: boolean;
  disabled?: boolean;
  /** The role cannot use it: a lock replaces the icon. A string is the reason shown with it. */
  locked?: boolean | string;
  onSelect: () => void;
  /**
   * `data-*` attributes land on the menu line itself, e.g. `"data-action": "cancel-order"` so a page search
   * or a test can find the line.
   */
  [data: `data-${string}`]: string | number | boolean | undefined;
}

/** The `data-*` keys of an action, to spread onto its line. */
function dataAttributes(action: ActionMenuAction): Record<string, string | number | boolean | undefined> {
  const out: Record<string, string | number | boolean | undefined> = {};
  for (const [key, value] of Object.entries(action)) if (key.startsWith("data-")) out[key] = value as string | number | boolean | undefined;
  return out;
}
export interface ActionMenuSeparator {
  separator: true;
}
export type ActionMenuItem = ActionMenuAction | ActionMenuSeparator;

export interface ActionMenuProps {
  items: ActionMenuItem[];
  /**
   * Which three dots (Dec 20 pick: three dots on both). `line` (default): gray dots in a 32px square with
   * no border, on each line of a table or list. `record`: a white bordered square beside the record's
   * other buttons (36px, the page-header height).
   */
  variant?: "line" | "record";
  /** `floor`: the trigger and the rows take the floor size (44px trigger, 48px rows). */
  size?: DropdownMenuSize;
  /** Replaces the three-dot trigger. */
  trigger?: React.ReactNode;
  align?: DropdownMenuContentProps["align"];
  /** Accessible name for the default trigger. */
  label?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

function ActionMenu({
  items,
  variant = "line",
  size = "md",
  trigger,
  align = "end",
  label,
  open,
  onOpenChange,
  className,
}: ActionMenuProps) {
  const labels = useKitLabels();
  const floor = size === "floor";
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        {trigger ?? (
          <IconButton
            label={label ?? labels.actions}
            tooltip={false}
            variant={variant === "record" ? "outline" : "ghost"}
            size={floor ? "floor" : variant === "record" ? "md" : "sm"}
            data-menu-trigger={variant}
          >
            <MoreHorizontal />
          </IconButton>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} size={size} className={className}>
        {items.map((item, i) =>
          "separator" in item ? (
            <DropdownMenuSeparator key={`sep-${i}`} />
          ) : (
            <DropdownMenuItem
              key={item.label}
              {...dataAttributes(item)}
              icon={item.icon}
              shortcut={item.shortcut}
              destructive={item.destructive}
              disabled={item.disabled}
              locked={item.locked}
              onSelect={() => item.onSelect()}
            >
              {item.label}
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
ActionMenu.displayName = "ActionMenu";

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  ActionMenu,
};
