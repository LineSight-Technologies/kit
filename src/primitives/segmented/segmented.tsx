"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { createContext, forwardRef, useContext, type ComponentPropsWithoutRef, type ElementRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useFieldContext, useFieldControl } from "../field/field";

/**
 * Segmented control (ERP picks, Dec 20): two to four joined options in one bordered strip; the chosen
 * one is black. Floor screens use it at the floor size for two- and three-way switches and one-tap
 * preset values (the recoiler ID, the cut to call).
 */
export const segmentedVariants = cva(
  "inline-flex w-fit overflow-hidden rounded-md border border-line bg-surface-card",
  {
    variants: {
      size: {
        sm: "h-control-sm",
        md: "h-control",
        floor: "h-control-floor",
        "floor-lg": "h-control-floor-lg",
      },
      stretch: { true: "w-full", false: "" },
    },
    defaultVariants: { size: "sm", stretch: false },
  },
);

export const segmentedItemVariants = cva(
  [
    "inline-flex h-full items-center justify-center whitespace-nowrap font-medium text-fg-2",
    "border-l border-line first:border-l-0",
    "transition-colors duration-150 hover:bg-surface-2",
    "outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus",
    "disabled:pointer-events-none disabled:opacity-50",
    "data-[state=checked]:bg-accent data-[state=checked]:text-accent-fg data-[state=checked]:hover:bg-accent",
  ],
  {
    variants: {
      size: {
        sm: "px-3 text-xs",
        md: "px-3 text-sm",
        floor: "px-5 text-base",
        "floor-lg": "px-6 text-base",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

type SegmentedSize = NonNullable<VariantProps<typeof segmentedVariants>["size"]>;

const SegmentedContext = createContext<{ size: SegmentedSize; stretch: boolean }>({ size: "sm", stretch: false });

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedProps
  extends Omit<ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>, "orientation" | "dir">,
    VariantProps<typeof segmentedVariants> {
  /** One segment per option. Alternatively pass `SegmentedItem` children. */
  options?: SegmentedOption[];
}

/** One strip of joined options. Arrow keys move the choice; it reads as a radio group to a screen reader. */
export const Segmented = forwardRef<ElementRef<typeof RadioGroupPrimitive.Root>, SegmentedProps>(
  ({ className, size: sizeProp, stretch, options, children, ...props }, ref) => {
    const aria = useFieldControl(props);
    const field = useFieldContext();
    const size: SegmentedSize = sizeProp ?? (field?.size === "floor" ? "floor" : "sm");
    return (
      <SegmentedContext.Provider value={{ size, stretch: Boolean(stretch) }}>
        <RadioGroupPrimitive.Root
          ref={ref}
          orientation="horizontal"
          loop
          data-size={size}
          className={cn(segmentedVariants({ size, stretch }), className)}
          {...props}
          {...aria}
        >
          {options?.map((o) => (
            <SegmentedItem key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </SegmentedItem>
          ))}
          {children}
        </RadioGroupPrimitive.Root>
      </SegmentedContext.Provider>
    );
  },
);
Segmented.displayName = "Segmented";

export type SegmentedItemProps = ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>;

export const SegmentedItem = forwardRef<ElementRef<typeof RadioGroupPrimitive.Item>, SegmentedItemProps>(
  ({ className, children, ...props }, ref) => {
    const { size, stretch } = useContext(SegmentedContext);
    return (
      <RadioGroupPrimitive.Item
        ref={ref}
        className={cn(segmentedItemVariants({ size }), stretch && "flex-1", className)}
        {...props}
      >
        {children}
      </RadioGroupPrimitive.Item>
    );
  },
);
SegmentedItem.displayName = "SegmentedItem";
