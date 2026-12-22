"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useFieldControl, useFieldContext } from "../field/field";

/* ------------------------------------------------------------------ */
/* Shared control chrome — Input, Textarea, SelectTrigger, Combobox    */
/* ------------------------------------------------------------------ */

/**
 * The text box (ERP picks, Dec 20): a white box with the gray text-box outline, 6px corners, and three
 * heights — 32px inside table rows (13px text), 36px on desk forms and pop-ups (16px on phones, 14px
 * from md up), 48px on floor screens (16px text). `floor-lg` (56px, 18px text) is the scanner box.
 * Dropdowns, searchable pickers, search boxes and date boxes take the same heights.
 */
export const controlVariants = cva(
  "rounded-md border border-line-strong bg-surface-card text-fg transition-colors duration-150 hover:border-line-hover",
  {
    variants: {
      size: {
        sm: "h-control-sm px-3 text-label",
        md: "h-control px-3 text-base md:text-sm",
        /** @deprecated The 40px box moved to 36px (ERP picks, Dec 20). Renders as `md`. */
        lg: "h-control px-3 text-base md:text-sm",
        floor: "h-control-floor px-3 text-base",
        "floor-lg": "h-control-floor-lg px-4 text-lg",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/**
 * Typing: the outline turns orange with a pale orange glow. Invalid: red outline (a hard stop).
 * Missing (an empty required box): red outline on a pale red fill.
 */
const focusClasses = "focus-visible:border-focus focus-visible:ring-[3px] focus-visible:ring-focus/15";
const focusWithinClasses = "focus-within:border-focus focus-within:ring-[3px] focus-within:ring-focus/15";
const missingClasses = "data-[missing=true]:border-danger data-[missing=true]:bg-danger-soft";

/** Focus + invalid + missing + disabled for a control that is itself the focusable element. */
export const controlStateClasses = [
  "outline-none",
  focusClasses,
  "aria-invalid:border-danger aria-invalid:focus-visible:border-danger aria-invalid:focus-visible:ring-danger/15",
  missingClasses,
  "disabled:pointer-events-none disabled:opacity-50",
].join(" ");

/** Focus + invalid + missing + disabled for a wrapper whose focusable element is a child (slots). */
export const controlWrapperStateClasses = [
  focusWithinClasses,
  "data-[invalid=true]:border-danger data-[invalid=true]:focus-within:border-danger data-[invalid=true]:focus-within:ring-danger/15",
  missingClasses,
  "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
].join(" ");

export type ControlSize = NonNullable<VariantProps<typeof controlVariants>["size"]>;

/** Icon size inside a control, by control size: 14px in table rows, 16px on desks, 20px on the floor. */
export const controlIconClasses: Record<ControlSize, string> = {
  sm: "[&_svg]:size-3.5",
  md: "[&_svg]:size-4",
  lg: "[&_svg]:size-4",
  floor: "[&_svg]:size-5",
  "floor-lg": "[&_svg]:size-5",
};

/**
 * The control size to use: an explicit `size` wins, then a floor `Field` makes its control floor-sized
 * (the floor rule: floor screens use the desk pieces in a floor size), then `md`.
 */
export function useControlSize(size: ControlSize | null | undefined): ControlSize {
  const field = useFieldContext();
  if (size) return size;
  return field?.size === "floor" ? "floor" : "md";
}

/* ------------------------------------------------------------------ */
/* Input                                                               */
/* ------------------------------------------------------------------ */

const NUMERIC_TYPES = new Set(["number", "tel", "date", "time", "datetime-local", "month", "week"]);

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof controlVariants> {
  /** Icon or short text addon ("$") inside the border, before the text. A search box puts its magnifier here. */
  leading?: ReactNode;
  /** Icon or short text addon ("in", "lbs") inside the border, after the text. */
  trailing?: ReactNode;
  /**
   * Where the typed text sits. Numbers in a table of lines sit `right`, lined up with the amounts and
   * the total; a box on a form stays `left` like the boxes around it.
   */
  align?: "left" | "right";
}

const slotClasses = "flex shrink-0 items-center text-fg-3";

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, size: sizeProp, type = "text", leading, trailing, align = "left", disabled, inputMode, onWheel, ...props }, ref) => {
    const aria = useFieldControl(props);
    const size = useControlSize(sizeProp);
    const numeric = NUMERIC_TYPES.has(type) || inputMode === "numeric" || inputMode === "decimal";
    const resolvedInputMode = inputMode ?? (type === "number" ? "decimal" : type === "tel" ? "tel" : undefined);
    const typeClasses = cn("placeholder:text-fg-3", numeric && "tabular-nums", align === "right" && "text-right");

    // A number box changes its value when the wheel turns over it while focused, so scrolling a form
    // past a focused amount silently edited it. Letting go of focus first makes the wheel scroll the page.
    const handleWheel: InputHTMLAttributes<HTMLInputElement>["onWheel"] = (e) => {
      if (type === "number" && typeof document !== "undefined" && document.activeElement === e.currentTarget) {
        e.currentTarget.blur();
      }
      onWheel?.(e);
    };

    if (!leading && !trailing) {
      return (
        <input
          ref={ref}
          type={type}
          disabled={disabled}
          inputMode={resolvedInputMode}
          onWheel={handleWheel}
          className={cn("w-full", controlVariants({ size }), controlStateClasses, typeClasses, className)}
          {...props}
          {...aria}
        />
      );
    }

    return (
      <div
        data-invalid={aria["aria-invalid"] ? true : undefined}
        data-missing={aria["data-missing"]}
        data-disabled={disabled || undefined}
        className={cn(
          "flex w-full items-center gap-2",
          controlVariants({ size }),
          controlIconClasses[size],
          controlWrapperStateClasses,
          className,
        )}
      >
        {leading && <span className={slotClasses}>{leading}</span>}
        <input
          ref={ref}
          type={type}
          disabled={disabled}
          inputMode={resolvedInputMode}
          onWheel={handleWheel}
          className={cn("h-full w-full min-w-0 bg-transparent text-fg outline-none disabled:pointer-events-none", typeClasses)}
          {...props}
          {...aria}
          data-missing={undefined}
        />
        {trailing && <span className={slotClasses}>{trailing}</span>}
      </div>
    );
  },
);
Input.displayName = "Input";
