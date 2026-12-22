"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

/**
 * The records one record belongs to, in order, with the one you are on marked: order → shipment → invoice →
 * reject → credit memo. Each step is a small box with an 11px gray name over its number; the one you are on is
 * black (chosen is black), and a step that has no record yet is a dashed gray box. A step that opens its record
 * is wrapped by the page in its own link (RecordLink, a router Link); the box's border darkens when pointed at.
 */
export type RecordChainProps = React.HTMLAttributes<HTMLElement> & {
  /** Names the chain for a screen reader: "Reject chain". */
  "aria-label": string;
};

/** The steps, left to right, an arrow between each. Scrolls sideways when it does not fit. */
export const RecordChain = React.forwardRef<HTMLElement, RecordChainProps>(({ className, children, ...props }, ref) => {
  const steps = React.Children.toArray(children).filter(Boolean);
  return (
    <nav ref={ref} className={cn("-mx-1 overflow-x-auto px-1 pb-1", className)} {...props}>
      <ol className="flex items-center">
        {steps.map((step, i) => (
          <li key={i} className="flex flex-none items-center">
            {step}
            {i < steps.length - 1 ? <ArrowRight aria-hidden="true" className="mx-1.5 size-3.5 flex-none text-fg-3" /> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
});
RecordChain.displayName = "RecordChain";

export interface RecordChainStepProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** What the step is: "Invoice". */
  label: React.ReactNode;
  /** Its number; leave it out while there is none yet. */
  value?: React.ReactNode;
  /** The words for a step with no record yet. Default, from the kit's words: "not yet". */
  empty?: React.ReactNode;
  /** The record this page is. */
  current?: boolean;
}

/** One step: the name over the number. */
export const RecordChainStep = React.forwardRef<HTMLSpanElement, RecordChainStepProps>(
  ({ label, value, empty, current = false, className, ...props }, ref) => {
    const labels = useKitLabels();
    const has = value != null && value !== "";
    return (
      <span
        ref={ref}
        aria-current={current ? "page" : undefined}
        data-empty={has ? undefined : ""}
        className={cn(
          "flex flex-col rounded-lg border px-3 py-1.5 text-xs transition-colors duration-150",
          current
            ? "border-accent bg-accent text-accent-fg"
            : has
              ? "border-line bg-surface-card text-fg hover:border-line-hover"
              : "border-dashed border-line text-fg-3",
          className,
        )}
        {...props}
      >
        <span className={cn("text-2xs", current ? "opacity-70" : "text-fg-3")}>{label}</span>
        <span className="font-semibold tabular-nums">{has ? value : (empty ?? labels.notYet)}</span>
      </span>
    );
  },
);
RecordChainStep.displayName = "RecordChainStep";
