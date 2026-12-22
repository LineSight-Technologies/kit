"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/** Anchored floating panel. Radix root — controlled (`open`/`onOpenChange`) or uncontrolled (`defaultOpen`). */
const Popover = PopoverPrimitive.Root;
const PopoverTrigger = PopoverPrimitive.Trigger;
const PopoverAnchor = PopoverPrimitive.Anchor;
const PopoverClose = PopoverPrimitive.Close;

/**
 * Shared chrome for anchored overlays: the white card, 8px corners, the lifted shadow.
 * Dec 20 pick: compact, 13px words (notes, warning lists, column ticks, filter fields).
 */
export const popoverContentClass =
  "z-dropdown w-72 rounded-lg border border-line bg-surface-card p-3 text-label text-fg shadow-ls-2 outline-none " +
  "data-[state=open]:animate-ls-scale-in data-[state=closed]:animate-ls-scale-out";

export const popoverContentVariants = cva(popoverContentClass, {
  variants: {
    variant: {
      /** Notes, warnings, column ticks, small filter forms: 12px padding, 13px words. */
      compact: "",
      /** A list to pick from (the bell's notices, drafts): rows run edge to edge, 4px inset. */
      list: "p-1",
    },
  },
  defaultVariants: { variant: "compact" },
});

export interface PopoverContentProps
  extends React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>,
    VariantProps<typeof popoverContentVariants> {}

const PopoverContent = React.forwardRef<React.ElementRef<typeof PopoverPrimitive.Content>, PopoverContentProps>(
  ({ className, variant, align = "center", sideOffset = 6, collisionPadding = 8, ...props }, ref) => (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        data-variant={variant ?? "compact"}
        className={cn(popoverContentVariants({ variant }), className)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  ),
);
PopoverContent.displayName = "PopoverContent";

export { Popover, PopoverTrigger, PopoverContent, PopoverClose, PopoverAnchor };
