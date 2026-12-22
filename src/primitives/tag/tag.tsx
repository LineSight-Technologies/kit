"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Flame } from "lucide-react";
import { cn } from "../../lib/cn";
import { formatMoney, formatPercent } from "../../lib/format";
import { toneSoft, toneSolid } from "../../lib/tone";
import { useKitLabels } from "../../lib/labels";

/*
 * The only tags left (Dec 20 picks): HOT, the one thing that must jump out (red, the single exception to
 * red = hard stop), and TOLL, customer-owned steel (plum, the only plum left). Every other flag, fact,
 * kind or status is words. DeltaChip is the one pale chip for a money difference.
 */

const tagVariants = cva("inline-flex shrink-0 select-none items-center whitespace-nowrap rounded-sm uppercase leading-none", {
  variants: {
    size: {
      /** Beside a number in a desk list. */
      sm: "gap-0.5 px-1.5 py-0.5 text-2xs",
      /** Floor screens (Run Jobs): 14px, beside the job number. */
      floor: "gap-1 px-2 py-0.5 text-sm",
    },
  },
  defaultVariants: { size: "sm" },
});

export type TagSize = NonNullable<VariantProps<typeof tagVariants>["size"]>;

export interface HotTagProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children">, VariantProps<typeof tagVariants> {
  /** The word. "HOT" unless the app translates it. */
  label?: string;
}

/** HOT: a filled red tag with a flame. Run this soon. */
export const HotTag = React.forwardRef<HTMLSpanElement, HotTagProps>(({ size, label, className, ...props }, ref) => {
  const labels = useKitLabels();
  return (
    <span ref={ref} data-tag="hot" className={cn(tagVariants({ size }), "font-semibold tracking-wide", toneSolid.danger, className)} {...props}>
      <Flame aria-hidden="true" className={cn("shrink-0 fill-current", size === "floor" ? "size-4" : "size-3")} />
      {label ?? labels.hot}
    </span>
  );
});
HotTag.displayName = "HotTag";

export interface TollTagProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children">, VariantProps<typeof tagVariants> {
  label?: string;
}

/** TOLL: a small plum tag after the customer name, on every page that shows customer-owned steel. */
export const TollTag = React.forwardRef<HTMLSpanElement, TollTagProps>(({ size, label, className, ...props }, ref) => {
  const labels = useKitLabels();
  return (
    <span ref={ref} data-tag="toll" className={cn(tagVariants({ size }), "font-medium ring-1 ring-inset ring-toll-line", toneSoft.toll, className)} {...props}>
      {label ?? labels.toll}
    </span>
  );
});
TollTag.displayName = "TollTag";

// ---------------------------------------------------------------------------------------------
// DeltaChip
// ---------------------------------------------------------------------------------------------

export interface DeltaChipProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The difference in dollars: positive when the amount went up, negative when it went down. */
  amount: number;
  /** The same difference in percent (3.2 means 3.2%), shown in brackets after the amount. */
  percent?: number;
  /** Whole dollars, for dashboards. Records show cents. */
  whole?: boolean;
}

const MINUS = "\u2212";

/**
 * A difference in money, such as a bill against its receipt: "+$120.00 (+3.2%)".
 * A pale chip with no outline: light blue when the amount goes down, amber when it goes up, gray when equal.
 * As picked (Dec 20). This is the one place blue still shows, though his other pick says blue means nothing;
 * it is flagged for him to settle. The blue classes are spelled out because the tone map now draws info as gray.
 */
const LESS = "bg-info-soft text-info"; // lint-classes-ignore: picked blue chip (badges-delta-chip), flagged
export const DeltaChip = React.forwardRef<HTMLSpanElement, DeltaChipProps>(({ amount, percent, whole = false, className, ...props }, ref) => {
  const direction = amount < 0 ? "less" : amount > 0 ? "more" : "same";
  const sign = direction === "less" ? MINUS : direction === "more" ? "+" : "";
  const pct = percent == null || Number.isNaN(percent) ? "" : ` (${percent < 0 ? MINUS : percent > 0 ? "+" : ""}${formatPercent(Math.abs(percent))})`;
  return (
    <span
      ref={ref}
      data-direction={direction}
      className={cn(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-sm px-1.5 py-0.5 text-xs font-semibold tabular-nums",
        direction === "less" ? LESS : direction === "more" ? toneSoft.warn : toneSoft.neutral,
        className,
      )}
      {...props}
    >
      {`${sign}${formatMoney(Math.abs(amount), { whole })}${pct}`}
    </span>
  );
});
DeltaChip.displayName = "DeltaChip";
