"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, useId, type ComponentPropsWithoutRef, type ElementRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useFieldContext, useFieldControl } from "../field/field";

/* ------------------------------------------------------------------ */
/* RadioGroup                                                          */
/* ------------------------------------------------------------------ */

export type RadioGroupProps = ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>;

export const RadioGroup = forwardRef<ElementRef<typeof RadioGroupPrimitive.Root>, RadioGroupProps>(
  ({ className, orientation = "vertical", ...props }, ref) => {
    const aria = useFieldControl(props);
    return (
      <RadioGroupPrimitive.Root
        ref={ref}
        orientation={orientation}
        className={cn("flex gap-2", orientation === "vertical" ? "flex-col" : "flex-row flex-wrap gap-x-4", className)}
        {...props}
        {...aria}
      />
    );
  },
);
RadioGroup.displayName = "RadioGroup";

/* ------------------------------------------------------------------ */
/* RadioGroupItem                                                      */
/* ------------------------------------------------------------------ */

/**
 * The round pick-one button (ERP picks, Dec 20): picked = black, the same black as a ticked box, a
 * picked card and the chosen part of a strip. 16px on desks, 24px on floor screens.
 */
export const radioItemVariants = cva(
  [
    "peer inline-flex shrink-0 items-center justify-center rounded-full border border-fg-3 bg-surface-card",
    "transition-colors duration-150 hover:border-fg-2",
    "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
    "disabled:pointer-events-none disabled:opacity-50",
    "data-[state=checked]:border-accent",
  ],
  {
    variants: {
      size: {
        md: "size-4 data-[state=checked]:border-[5px]",
        floor: "size-6 data-[state=checked]:border-[7px]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface RadioGroupItemProps
  extends ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>,
    VariantProps<typeof radioItemVariants> {
  /** Clicking the label selects the item. An id is generated when none is given. */
  label?: ReactNode;
}

export const RadioGroupItem = forwardRef<ElementRef<typeof RadioGroupPrimitive.Item>, RadioGroupItemProps>(
  ({ className, label, size: sizeProp, id: idProp, ...props }, ref) => {
    const generated = useId();
    const field = useFieldContext();
    const size = sizeProp ?? (field?.size === "floor" ? "floor" : "md");
    const id = idProp ?? generated;
    const item = (
      <RadioGroupPrimitive.Item ref={ref} id={id} className={cn(radioItemVariants({ size }), className)} {...props} />
    );

    if (label == null) return item;

    return (
      <div className={cn("inline-flex items-center", size === "floor" ? "gap-3" : "gap-2")}>
        {item}
        <label
          htmlFor={id}
          className={cn(
            "cursor-pointer select-none text-fg peer-disabled:pointer-events-none peer-disabled:opacity-50",
            size === "floor" ? "text-base leading-6" : "text-sm leading-5",
          )}
        >
          {label}
        </label>
      </div>
    );
  },
);
RadioGroupItem.displayName = "RadioGroupItem";

/* ------------------------------------------------------------------ */
/* RadioCards — pick-one cards                                         */
/* ------------------------------------------------------------------ */

export interface RadioCardOption {
  value: string;
  title: ReactNode;
  /** The sentence that explains the choice, under the title in 12px gray. */
  description?: ReactNode;
  /** Right-aligned detail: a price, a short spec. */
  meta?: ReactNode;
  disabled?: boolean;
}

/**
 * A pick-one card (ERP picks, Dec 20) for a choice that needs a sentence to explain it: picked = black
 * border and ring on a beige fill. 8px corners.
 */
export const radioCardVariants = cva(
  [
    "group flex w-full items-start gap-2.5 rounded-lg border border-line bg-surface-card text-left text-fg",
    "transition-colors duration-150 hover:bg-surface-2",
    "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
    "disabled:pointer-events-none disabled:opacity-50",
    "data-[state=checked]:border-accent data-[state=checked]:bg-surface-2 data-[state=checked]:ring-1 data-[state=checked]:ring-accent",
  ],
  {
    variants: {
      size: {
        md: "px-3 py-2 text-sm",
        floor: "px-4 py-3 text-base",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface RadioCardProps
  extends Omit<ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>, "title">,
    VariantProps<typeof radioCardVariants> {
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  /** A round pick-one mark at the left of the card (as on the cancel-a-PO choice). */
  indicator?: boolean;
}

/** One bordered option. Use inside `RadioCards` (or any `RadioGroup`). */
export const RadioCard = forwardRef<ElementRef<typeof RadioGroupPrimitive.Item>, RadioCardProps>(
  ({ className, title, description, meta, indicator = false, size, ...props }, ref) => (
    <RadioGroupPrimitive.Item ref={ref} className={cn(radioCardVariants({ size }), className)} {...props}>
      {indicator && (
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 shrink-0 rounded-full border border-fg-3 bg-surface-card transition-colors duration-150",
            "group-data-[state=checked]:border-accent",
            size === "floor" ? "size-5 group-data-[state=checked]:border-[6px]" : "size-4 group-data-[state=checked]:border-[5px]",
          )}
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {description != null && (
          <span className={cn("block text-fg-2", size === "floor" ? "text-sm" : "text-xs")}>{description}</span>
        )}
      </span>
      {meta != null && <span className="flex shrink-0 items-center gap-2 text-fg-2">{meta}</span>}
    </RadioGroupPrimitive.Item>
  ),
);
RadioCard.displayName = "RadioCard";

export const radioCardsVariants = cva("grid gap-2", {
  variants: {
    columns: { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" },
  },
  defaultVariants: { columns: 1 },
});

export interface RadioCardsProps extends RadioGroupProps, VariantProps<typeof radioCardsVariants> {
  /** Render one card per option. Alternatively pass `RadioCard` children. */
  options?: RadioCardOption[];
  /** Card size for `options`: `floor` for floor screens (two across). */
  size?: "md" | "floor";
  /** Show the round mark at the left of each card rendered from `options`. */
  indicator?: boolean;
}

export const RadioCards = forwardRef<ElementRef<typeof RadioGroupPrimitive.Root>, RadioCardsProps>(
  ({ className, columns, options, size, indicator, children, ...props }, ref) => {
    const aria = useFieldControl(props);
    const field = useFieldContext();
    const resolved = size ?? (field?.size === "floor" ? "floor" : "md");
    return (
      <RadioGroupPrimitive.Root
        ref={ref}
        className={cn(radioCardsVariants({ columns }), className)}
        {...props}
        {...aria}
      >
        {options?.map((o) => (
          <RadioCard
            key={o.value}
            value={o.value}
            title={o.title}
            description={o.description}
            meta={o.meta}
            disabled={o.disabled}
            size={resolved}
            indicator={indicator}
          />
        ))}
        {children}
      </RadioGroupPrimitive.Root>
    );
  },
);
RadioCards.displayName = "RadioCards";
