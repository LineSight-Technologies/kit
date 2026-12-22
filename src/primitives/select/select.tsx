"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from "react";
import { cn } from "../../lib/cn";
import { useFieldControl } from "../field/field";
import { controlIconClasses, controlStateClasses, controlVariants, useControlSize, type ControlSize } from "../input/input";

export const Select = SelectPrimitive.Root;
export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

/* ------------------------------------------------------------------ */
/* Trigger                                                             */
/* ------------------------------------------------------------------ */

export interface SelectTriggerProps extends ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> {
  /** The text box heights: `sm` 32px (table rows), `md` 36px (desk), `floor` 48px, `floor-lg` 56px. */
  size?: ControlSize;
}

/** Looks like the text box beside it, with a gray chevron at the right. */
export const SelectTrigger = forwardRef<ElementRef<typeof SelectPrimitive.Trigger>, SelectTriggerProps>(
  ({ className, size: sizeProp, children, ...props }, ref) => {
    const aria = useFieldControl(props);
    const size = useControlSize(sizeProp);
    return (
      <SelectPrimitive.Trigger
        ref={ref}
        data-size={size}
        className={cn(
          "flex w-full items-center justify-between gap-2 text-left",
          controlVariants({ size }),
          controlIconClasses[size],
          controlStateClasses,
          "data-[placeholder]:text-fg-3 [&>span:first-child]:min-w-0 [&>span:first-child]:truncate",
          className,
        )}
        {...props}
        {...aria}
      >
        {children}
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="shrink-0 text-fg-3" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
    );
  },
);
SelectTrigger.displayName = "SelectTrigger";

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

export interface SelectContentProps extends ComponentPropsWithoutRef<typeof SelectPrimitive.Content> {
  /** Pass the trigger's size so a floor dropdown opens a list with floor-sized lines. */
  size?: ControlSize;
}

/** Large text and taller lines for a floor dropdown's open list. */
const floorItemClasses = "[&_[role=option]]:py-3 [&_[role=option]]:text-base";

export const SelectContent = forwardRef<ElementRef<typeof SelectPrimitive.Content>, SelectContentProps>(
  ({ className, children, position = "popper", sideOffset = 4, size, ...props }, ref) => (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        position={position}
        sideOffset={sideOffset}
        className={cn(
          "relative z-dropdown max-h-96 min-w-[8rem] overflow-hidden rounded-lg border border-line bg-surface text-fg shadow-ls-2",
          "data-[state=open]:animate-ls-scale-in data-[state=closed]:animate-ls-scale-out",
          position === "popper" && "min-w-[var(--radix-select-trigger-width)]",
          (size === "floor" || size === "floor-lg") && floorItemClasses,
          className,
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className="overflow-auto p-1">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  ),
);
SelectContent.displayName = "SelectContent";

/* ------------------------------------------------------------------ */
/* Items                                                               */
/* ------------------------------------------------------------------ */

export type SelectItemProps = ComponentPropsWithoutRef<typeof SelectPrimitive.Item>;

/** One line of the open list: the chosen line has a check at the left and a pale fill of the chosen colour. */
export const SelectItem = forwardRef<ElementRef<typeof SelectPrimitive.Item>, SelectItemProps>(
  ({ className, children, ...props }, ref) => (
    <SelectPrimitive.Item
      ref={ref}
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm text-fg outline-none",
        "data-[highlighted]:bg-surface-2 data-[state=checked]:bg-accent-soft",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  ),
);
SelectItem.displayName = "SelectItem";

export type SelectLabelProps = ComponentPropsWithoutRef<typeof SelectPrimitive.Label>;

export const SelectLabel = forwardRef<ElementRef<typeof SelectPrimitive.Label>, SelectLabelProps>(
  ({ className, ...props }, ref) => (
    <SelectPrimitive.Label ref={ref} className={cn("px-2 pb-1 pt-2 text-2xs font-semibold text-fg-3", className)} {...props} />
  ),
);
SelectLabel.displayName = "SelectLabel";

export type SelectSeparatorProps = ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>;

export const SelectSeparator = forwardRef<ElementRef<typeof SelectPrimitive.Separator>, SelectSeparatorProps>(
  ({ className, ...props }, ref) => (
    <SelectPrimitive.Separator ref={ref} className={cn("-mx-1 my-1 h-px bg-line", className)} {...props} />
  ),
);
SelectSeparator.displayName = "SelectSeparator";

/* ------------------------------------------------------------------ */
/* SimpleSelect — the form most screens use (the LineSight dropdown)   */
/* ------------------------------------------------------------------ */

export interface SimpleSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SimpleSelectProps
  extends Omit<SelectTriggerProps, "value" | "defaultValue" | "onChange" | "children"> {
  options: SimpleSelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  /** Forwarded to `SelectContent`. */
  contentClassName?: string;
}

export const SimpleSelect = forwardRef<ElementRef<typeof SelectPrimitive.Trigger>, SimpleSelectProps>(
  (
    { options, value, defaultValue, onValueChange, placeholder, name, disabled, required, contentClassName, size, ...trigger },
    ref,
  ) => {
    const resolved = useControlSize(size);
    return (
      <Select
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        name={name}
        disabled={disabled}
        required={required}
      >
        <SelectTrigger ref={ref} size={resolved} {...trigger}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent size={resolved} className={contentClassName}>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  },
);
SimpleSelect.displayName = "SimpleSelect";
