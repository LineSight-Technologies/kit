"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

export const spinnerVariants = cva("inline-flex shrink-0 animate-ls-spin items-center justify-center text-current", {
  variants: {
    size: {
      sm: "size-3.5",
      md: "size-4",
      lg: "size-6",
      /** Inside a floor-size button, beside 16px words: the floor icon size. */
      floor: "size-5",
    },
  },
  defaultVariants: { size: "md" },
});

export interface SpinnerProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children">,
    VariantProps<typeof spinnerVariants> {
  /** Screen-reader text. Visible text is never rendered. */
  label?: string;
}

/**
 * Indeterminate activity arc. Inherits `currentColor`, so it takes the color of the text around it.
 * For a button at work: a spinner and "Saving…" (the Button's loading state). Loading content shows
 * shimmering beige bars (Skeleton), never a spinner.
 */
export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className, size, label, ...props }, ref) => {
    const labels = useKitLabels();
    return (
      <span ref={ref} role="status" className={cn(spinnerVariants({ size }), className)} {...props}>
        <svg className="size-full" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2.5" className="opacity-25" />
          <path
            d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="sr-only">{label ?? labels.loading}</span>
      </span>
    );
  },
);
Spinner.displayName = "Spinner";
