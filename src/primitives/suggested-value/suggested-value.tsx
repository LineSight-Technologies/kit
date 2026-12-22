"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

export interface SuggestedValueProps extends Omit<React.HTMLAttributes<HTMLParagraphElement>, "children"> {
  /** The suggested value, already formatted: "$0.5200". */
  value: React.ReactNode;
  /** Where it came from: "contract", "last order". */
  source?: React.ReactNode;
  /** Puts the value in the box. */
  onUse: () => void;
  /** Word before the value. */
  label?: string;
  /** The action's words. */
  useLabel?: string;
}

/**
 * A suggested value under a box, accepted with one tap: "Suggested $0.5200 — contract  Use".
 * No pill: small gray words, and "Use" in orange, the color of things you can act on.
 */
export const SuggestedValue = React.forwardRef<HTMLParagraphElement, SuggestedValueProps>(
  ({ value, source, onUse, label: labelProp, useLabel: useLabelProp, className, ...props }, ref) => {
    const labels = useKitLabels();
    const label = labelProp ?? labels.suggested;
    const useLabel = useLabelProp ?? labels.use;
    return (
      <p ref={ref} className={cn("flex flex-wrap items-baseline gap-x-2 text-xs text-fg-3", className)} {...props}>
        <span>
          {label} <span className="font-semibold tabular-nums">{value}</span>
          {source ? <> — {source}</> : null}
        </span>
        <button
          type="button"
          onClick={onUse}
          className="rounded-sm font-semibold text-link underline underline-offset-2 outline-none transition-colors duration-150 hover:no-underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          {useLabel}
        </button>
      </p>
    );
  },
);
SuggestedValue.displayName = "SuggestedValue";
