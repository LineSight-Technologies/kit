"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Minus, Plus } from "lucide-react";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useFieldContext, useFieldControl } from "../field/field";
import { useKitLabels } from "../../lib/labels";

/**
 * Plus/minus stepper (ERP picks, Dec 20): a light beige pill, 36px tall, with minus and plus buttons
 * 28 by 36px and a semibold "× 4" between them. Cut rows in the work order builder and the schedule plan.
 */
export const stepperVariants = cva("inline-flex items-center rounded-md bg-surface-2 text-fg", {
  variants: {
    size: {
      md: "h-control",
      floor: "h-control-floor",
    },
  },
  defaultVariants: { size: "md" },
});

const stepButtonVariants = cva(
  [
    "flex h-full items-center justify-center text-fg-3 transition-colors duration-150 hover:bg-surface-3 hover:text-fg",
    "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus",
    "disabled:pointer-events-none disabled:opacity-30",
  ],
  {
    variants: {
      size: {
        md: "w-7 [&_svg]:size-3.5",
        floor: "w-12 [&_svg]:size-5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

type StepperSize = NonNullable<VariantProps<typeof stepperVariants>["size"]>;

export interface StepperProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue">,
    VariantProps<typeof stepperVariants> {
  value: number;
  onValueChange: (value: number) => void;
  /** Lowest value; minus is off at it. */
  min?: number;
  /** Highest value; plus is off at it. */
  max?: number;
  step?: number;
  /** Turns plus off for a reason the stepper cannot see (no room left on the coil). */
  canIncrement?: boolean;
  disabled?: boolean;
  /** How the value reads between the buttons. Defaults to "× 4". */
  format?: (value: number) => ReactNode;
  /** Accessible names of the buttons: name the thing ("One fewer cut"). */
  decrementLabel?: string;
  incrementLabel?: string;
}

export const Stepper = forwardRef<HTMLDivElement, StepperProps>(
  (
    {
      className,
      size: sizeProp,
      value,
      onValueChange,
      min = 0,
      max,
      step = 1,
      canIncrement = true,
      disabled = false,
      format = (n) => `× ${n}`,
      decrementLabel: decrementLabelProp,
      incrementLabel: incrementLabelProp,
      ...props
    },
    ref,
  ) => {
    const labels = useKitLabels();
    const decrementLabel = decrementLabelProp ?? labels.decrease;
    const incrementLabel = incrementLabelProp ?? labels.increase;
    const aria = useFieldControl(props);
    const field = useFieldContext();
    const size: StepperSize = sizeProp ?? (field?.size === "floor" ? "floor" : "md");
    const canDown = !disabled && value - step >= min;
    const canUp = !disabled && canIncrement && (max == null || value + step <= max);
    return (
      <div
        ref={ref}
        role="group"
        data-size={size}
        aria-disabled={disabled || undefined}
        className={cn(stepperVariants({ size }), disabled && "opacity-50", className)}
        {...props}
        id={aria.id}
        aria-labelledby={aria["aria-labelledby"]}
        aria-describedby={aria["aria-describedby"]}
      >
        <button
          type="button"
          aria-label={decrementLabel}
          disabled={!canDown}
          onClick={() => onValueChange(Math.max(min, value - step))}
          className={cn(stepButtonVariants({ size }), "rounded-l-md")}
        >
          <Minus />
        </button>
        <span
          aria-live="polite"
          className={cn(
            "min-w-8 text-center font-semibold tabular-nums",
            size === "floor" ? "min-w-12 text-base" : "text-sm",
          )}
        >
          {format(value)}
        </span>
        <button
          type="button"
          aria-label={incrementLabel}
          disabled={!canUp}
          onClick={() => onValueChange(max == null ? value + step : Math.min(max, value + step))}
          className={cn(stepButtonVariants({ size }), "rounded-r-md")}
        >
          <Plus />
        </button>
      </div>
    );
  },
);
Stepper.displayName = "Stepper";
