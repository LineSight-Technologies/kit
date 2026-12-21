"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Minus } from "lucide-react";
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useFieldContext, useFieldControl } from "../field/field";

/**
 * The tick box (ERP picks, Dec 20): a 1px near-black outline; ticked = solid black (the chosen colour)
 * with a white tick. Two sizes: 16px on desks, 32px on floor screens for a finger.
 */
export const checkboxVariants = cva(
  [
    "peer inline-flex shrink-0 items-center justify-center rounded-sm border border-fg bg-surface-card text-accent-fg",
    "transition-colors duration-150",
    "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
    "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger data-[missing=true]:border-danger",
    "disabled:pointer-events-none disabled:opacity-50",
    "data-[state=checked]:border-accent data-[state=checked]:bg-accent",
    "data-[state=indeterminate]:border-accent data-[state=indeterminate]:bg-accent",
  ],
  {
    variants: {
      size: {
        /** @deprecated The 14px box moved to 16px (ERP picks, Dec 20). Renders as `md`. */
        sm: "size-4 [&_svg]:size-3.5",
        md: "size-4 [&_svg]:size-3.5",
        floor: "size-8 [&_svg]:size-6",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface CheckboxProps
  extends ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
    VariantProps<typeof checkboxVariants> {
  /** Clicking the label toggles the box. An id is generated when none is given. */
  label?: ReactNode;
  /**
   * A gray line under the label that says what the setting does. This is the on/off setting look
   * (picked over a switch): a tick box with the setting and a gray line under it.
   */
  hint?: ReactNode;
  /** Shows a dash instead of a check. Overrides `checked` while true. */
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<ElementRef<typeof CheckboxPrimitive.Root>, CheckboxProps>(
  ({ className, size: sizeProp, label, hint, indeterminate, checked, ...props }, ref) => {
    const aria = useFieldControl(props);
    const field = useFieldContext();
    const size = sizeProp ?? (field?.size === "floor" ? "floor" : "md");
    const floor = size === "floor";
    const hintId = hint != null ? `${aria.id}-hint` : undefined;
    const box = (
      <CheckboxPrimitive.Root
        ref={ref}
        checked={indeterminate ? "indeterminate" : checked}
        className={cn(checkboxVariants({ size }), hint != null && !floor && "mt-0.5", className)}
        {...props}
        {...aria}
        aria-describedby={[aria["aria-describedby"], hintId].filter(Boolean).join(" ") || undefined}
      >
        <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
          {indeterminate ? <Minus strokeWidth={3} /> : <Check strokeWidth={3} />}
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
    );

    if (label == null) return box;

    const labelClasses = cn(
      "cursor-pointer select-none text-fg peer-disabled:pointer-events-none peer-disabled:opacity-50",
      floor ? "text-base leading-6" : "text-sm leading-5",
    );

    if (hint == null) {
      return (
        <div className={cn("inline-flex items-center", floor ? "gap-3" : "gap-2")}>
          {box}
          <label htmlFor={aria.id} className={labelClasses}>
            {label}
          </label>
        </div>
      );
    }

    return (
      <div className={cn("inline-flex items-start", floor ? "gap-3" : "gap-2.5")}>
        {box}
        <span className="min-w-0 peer-disabled:pointer-events-none peer-disabled:opacity-50">
          <label htmlFor={aria.id} className={cn("block", labelClasses)}>
            {label}
          </label>
          <span id={hintId} className="block text-xs leading-4 text-fg-3">
            {hint}
          </span>
        </span>
      </div>
    );
  },
);
Checkbox.displayName = "Checkbox";
