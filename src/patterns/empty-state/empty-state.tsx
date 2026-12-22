"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { RotateCcw } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button } from "../../primitives/button/button";
import { useKitLabels } from "../../lib/labels";

/*
 * ERP values (Dec 20 picks).
 * Empty: plain gray words. A list or page body centers them; a section says it in one gray line.
 * Error: red words and Try again. A list that did not load is a hard stop (nothing to work from), so it is
 * red, which also tells it apart from an empty list at a glance. The technical text is not shown.
 */
export const emptyStateVariants = cva("flex w-full", {
  variants: {
    size: {
      /** Table bodies and panels: centered, less room. */
      sm: "flex-col items-center justify-center gap-2 px-6 py-6 text-center",
      /** A list or page body: centered. */
      md: "flex-col items-center justify-center gap-2 px-6 py-11 text-center",
      /** Inside a section or card: one line at the left, the button beside it. */
      inline: "flex-wrap items-center gap-x-3 gap-y-1 py-1 text-left",
    },
  },
  defaultVariants: { size: "md" },
});

export interface EmptyStateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof emptyStateVariants> {
  /** @deprecated The pick is plain words. Still drawn, small and gray, without the old tile behind it. */
  icon?: React.ReactNode;
  /** What is not here, in gray: "No open orders". */
  title: React.ReactNode;
  /** One gray line under the words (centered sizes only): what would make something show up. */
  hint?: React.ReactNode;
  /** One button that teaches the next step. */
  action?: React.ReactNode;
}

/** Nothing here. `md` for a list or page body, `sm` in table bodies and panels, `inline` in a section. */
export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon, title, hint, action, size, className, ...props }, ref) => {
    const inline = size === "inline";
    return (
      <div ref={ref} data-size={size ?? "md"} data-empty="" className={cn(emptyStateVariants({ size }), className)} {...props}>
        {icon && !inline ? (
          <span aria-hidden="true" className="flex shrink-0 text-fg-3 [&>svg]:size-6">
            {icon}
          </span>
        ) : null}
        <p className={inline ? "text-sm text-fg-3" : "text-sm font-medium text-fg-2"}>{title}</p>
        {hint && !inline ? <p className="max-w-md text-sm text-fg-3">{hint}</p> : null}
        {action ? <div className={cn("flex items-center gap-2", !inline && "mt-2")}>{action}</div> : null}
      </div>
    );
  },
);
EmptyState.displayName = "EmptyState";

export interface ErrorStateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof emptyStateVariants> {
  /** Red words naming what did not load: "This list could not load". Defaults to the `couldNotLoad` kit word. */
  title?: React.ReactNode;
  /** The caught value. Not shown (the technical text means nothing to the reader); log it instead. */
  error?: unknown;
  onRetry?: () => void;
  /** The retry button's words. Defaults to the `tryAgain` kit word ("Try again"). */
  retryLabel?: React.ReactNode;
}

/** Something did not load: red words and Try again. */
export const ErrorState = React.forwardRef<HTMLDivElement, ErrorStateProps>(
  ({ title, error: _error, onRetry, retryLabel, size, className, ...props }, ref) => {
    const labels = useKitLabels();
    const inline = size === "inline";
    return (
      <div
        ref={ref}
        role="alert"
        data-size={size ?? "md"}
        data-error=""
        className={cn(emptyStateVariants({ size }), className)}
        {...props}
      >
        <p className="text-sm font-medium text-danger">{title ?? labels.couldNotLoad}</p>
        {onRetry ? (
          <div className={inline ? undefined : "mt-2"}>
            <Button variant="outline" size={inline ? "sm" : "md"} leadingIcon={<RotateCcw />} onClick={onRetry}>
              {retryLabel ?? labels.tryAgain}
            </Button>
          </div>
        ) : null}
      </div>
    );
  },
);
ErrorState.displayName = "ErrorState";
