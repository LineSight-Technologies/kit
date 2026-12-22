"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { EMPTY } from "../../lib/format";
import { useKitLabels } from "../../lib/labels";

export type EmptyValueProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** What a screen reader says instead of the dash. Default "No value". */
  label?: string;
};

/**
 * A field or table cell with no value: a long dash in the medium gray (text-fg-3), so a blank sits back
 * next to real values. Same mark in fields, record values and table cells. Takes the size of the text
 * around it.
 */
export const EmptyValue = React.forwardRef<HTMLSpanElement, EmptyValueProps>(
  ({ className, label, ...props }, ref) => {
    const labels = useKitLabels();
    return (
      <span ref={ref} className={cn("text-fg-3", className)} {...props}>
        <span aria-hidden="true">{EMPTY}</span>
        <span className="sr-only">{label ?? labels.noValue}</span>
      </span>
    );
  },
);
EmptyValue.displayName = "EmptyValue";

/** Draws `value` when there is one and <EmptyValue/> when it is null, undefined, "" or EMPTY. */
export function OrEmpty({ value }: { value: React.ReactNode }) {
  if (value === null || value === undefined || value === "" || value === EMPTY || value === false) return <EmptyValue />;
  return <>{value}</>;
}
