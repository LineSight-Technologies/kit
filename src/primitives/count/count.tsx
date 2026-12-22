"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

/*
 * Counts (Dec 20 picks): how many reads in brackets in the label's own words, "Open (12)",
 * "Filters (2)". An orange number only where things wait for you: the bell and the "To approve" tab.
 */

export interface CountProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  count: number;
  /** Things that wait for you (to approve, unread): an orange number instead of brackets. Hidden at 0. */
  waiting?: boolean;
  /** Pinned to the top-right corner of an icon button (the bell). Needs a `relative` parent. Implies `waiting`. */
  corner?: boolean;
  /** Above this the number reads "99+". Brackets have no cap unless you pass one. */
  max?: number;
}

/**
 * `Open <Count count={12} />` → "Open (12)". `To approve <Count count={3} waiting />` → an orange 3.
 * `<Count count={5} corner />` inside the bell's button.
 */
export const Count = React.forwardRef<HTMLSpanElement, CountProps>(
  ({ count, waiting = false, corner = false, max: maxProp, className, ...props }, ref) => {
    const max = maxProp ?? (waiting || corner ? 99 : Number.POSITIVE_INFINITY);
    const shown = count > max ? `${max.toLocaleString("en-US")}+` : count.toLocaleString("en-US");
    if (!waiting && !corner) {
      return (
        <span ref={ref} data-count={count} className={cn("tabular-nums", className)} {...props}>
          {`(${shown})`}
        </span>
      );
    }
    if (count <= 0) return null;
    return (
      <span
        ref={ref}
        data-count={count}
        data-waiting=""
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full bg-attention font-semibold leading-none tabular-nums text-attention-fg",
          corner
            ? "pointer-events-none absolute right-0.5 top-0.5 h-4 min-w-4 px-1 text-2xs ring-2 ring-surface"
            : "h-[18px] min-w-[18px] px-1.5 text-2xs",
          className,
        )}
        {...props}
      >
        {shown}
      </span>
    );
  },
);
Count.displayName = "Count";

// ---------------------------------------------------------------------------------------------
// ShowAllButton
// ---------------------------------------------------------------------------------------------

export interface ShowAllButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** How many there are in all: "Show all 14". */
  total: number;
  /** The rest are showing: reads "Show fewer". */
  expanded?: boolean;
}

/**
 * A list cut short says how many there are and opens them: "Show all 14", then "Show fewer".
 * Small gray words; replaces "+2", "+3 more" and "and 3 more — view all".
 */
export const ShowAllButton = React.forwardRef<HTMLButtonElement, ShowAllButtonProps>(
  ({ total, expanded = false, className, type, ...props }, ref) => {
    const labels = useKitLabels();
    return (
      <button
        ref={ref}
        type={type ?? "button"}
        aria-expanded={expanded}
        className={cn(
          "inline-flex items-center rounded-sm text-xs font-medium text-fg-2 outline-none transition-colors duration-150 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {expanded ? labels.showFewer : labels.showAll(total)}
      </button>
    );
  },
);
ShowAllButton.displayName = "ShowAllButton";
