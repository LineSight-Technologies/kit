"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";

/**
 * One small fold inside a card or a pop-up: "Customer spec", "Material details and restrictions", "Offers to
 * archive (4)". FoldSection is the same idea a size up (a page's own white card with an 18px title); cards
 * are never nested, so a fold inside a card is this row instead.
 *
 * Dec 20 picks: a section that folds has a gray arrow and gray words that stay while it is folded; the arrow
 * sits at the left and turns down when open (rows that open to show more). Arrow size, color and turn are
 * FoldSection's.
 *
 * It is a native `<details>`: closed, its fields stay in the form (their values and checks still count), and
 * the browser's find-in-page opens it.
 */
export const foldRowVariants = cva("min-w-0", {
  variants: {
    /** `box`: a white outlined box. `plain`: the row alone, no box. `warn`: the amber box (a person may go past it). */
    variant: {
      box: "rounded-lg border border-line bg-surface-card",
      plain: "",
      warn: "rounded-lg border border-warn-line bg-warn-soft",
    },
  },
  defaultVariants: { variant: "box" },
});

export type FoldRowVariant = "box" | "plain" | "warn";

export interface FoldRowProps extends Omit<React.DetailsHTMLAttributes<HTMLDetailsElement>, "open" | "title"> {
  /** The words on the row that opens it: "Customer spec". */
  summary: React.ReactNode;
  /** Gray words after them that stay while it is folded, so a closed row still says what is in it: "A653 · 3 notes". */
  meta?: React.ReactNode;
  /** A 16px icon before the words, drawn gray. */
  icon?: React.ReactNode;
  variant?: FoldRowVariant;
  /** Open at first (uncontrolled). */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Classes for what sits under the row. */
  contentClassName?: string;
  /** Classes for the row that opens it. */
  summaryClassName?: string;
}

export const FoldRow = React.forwardRef<HTMLDetailsElement, FoldRowProps>(
  (
    {
      summary,
      meta,
      icon,
      variant = "box",
      defaultOpen = false,
      open: openProp,
      onOpenChange,
      onToggle,
      contentClassName,
      summaryClassName,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const [openState, setOpenState] = React.useState(defaultOpen);
    const controlled = openProp !== undefined;
    const open = controlled ? openProp : openState;
    const boxed = variant !== "plain";

    // The browser opens and closes a <details> itself (a click on its row, find-in-page). Mirror what it did
    // so the arrow and `onOpenChange` follow.
    // The event type is read off the <details> props, not named: React 18's types call it a SyntheticEvent,
    // React 19's a ToggleEvent, and the kit supports both.
    const handleToggle = (e: Parameters<NonNullable<React.DetailsHTMLAttributes<HTMLDetailsElement>["onToggle"]>>[0]) => {
      const next = e.currentTarget.open;
      if (next !== open) {
        if (!controlled) setOpenState(next);
        onOpenChange?.(next);
      }
      onToggle?.(e);
    };

    return (
      <details
        ref={ref}
        open={open}
        data-open={open || undefined}
        className={cn(foldRowVariants({ variant }), className)}
        onToggle={handleToggle}
        {...props}
      >
        <summary
          onClick={(e) => {
            // Controlled: the parent decides. Keep the browser from opening it on its own.
            if (!controlled) return;
            e.preventDefault();
            onOpenChange?.(!open);
          }}
          className={cn(
            "group/fold-row-summary flex min-h-8 cursor-pointer list-none items-center gap-2 text-left text-sm font-medium text-fg outline-none transition-colors duration-150 [&::-webkit-details-marker]:hidden",
            "focus-visible:ring-2 focus-visible:ring-focus",
            variant === "warn" ? "" : "hover:bg-surface-2",
            boxed ? "rounded-lg px-3 py-2 focus-visible:ring-inset" : "-ml-2 w-fit rounded-md px-2 py-1",
            summaryClassName,
          )}
        >
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-fg-3 transition-transform duration-150 ease-ls-out group-hover/fold-row-summary:text-fg",
              !open && "-rotate-90",
            )}
          />
          {icon != null ? (
            <span aria-hidden="true" data-fold-row-icon="" className="flex shrink-0 text-fg-3 [&_svg]:size-4">
              {icon}
            </span>
          ) : null}
          <span className="min-w-0">{summary}</span>
          {meta != null ? <span className="min-w-0 truncate font-normal text-fg-3">{meta}</span> : null}
        </summary>
        <div
          className={cn(
            boxed ? "border-t px-3 pb-3 pt-2.5" : "pt-2",
            variant === "warn" ? "border-warn-line" : "border-line",
            contentClassName,
          )}
        >
          {children}
        </div>
      </details>
    );
  },
);
FoldRow.displayName = "FoldRow";
