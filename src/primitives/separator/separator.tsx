"use client";

import * as React from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import { cn } from "../../lib/cn";

export interface SeparatorProps extends React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root> {
  /** Short text centered between two hairlines. Horizontal only; ignored when vertical. */
  label?: React.ReactNode;
  /**
   * default: the thin beige line used everywhere. strong: the 2px near-black line above totals, where a
   * printed form has one. (Dec 20: two lines only.)
   */
  variant?: "default" | "strong";
}

export const Separator = React.forwardRef<React.ComponentRef<typeof SeparatorPrimitive.Root>, SeparatorProps>(
  ({ className, orientation = "horizontal", decorative = true, label, variant = "default", ...props }, ref) => {
    const strong = variant === "strong";
    if (label != null && label !== false && orientation === "horizontal") {
      return (
        <div
          ref={ref}
          role={decorative ? "none" : "separator"}
          data-variant={variant}
          className={cn("flex w-full items-center gap-3", className)}
          {...props}
        >
          <span aria-hidden="true" className={cn("flex-1", strong ? "h-0.5 bg-fg" : "h-px bg-line")} />
          <span className="shrink-0 text-xs text-fg-3">{label}</span>
          <span aria-hidden="true" className={cn("flex-1", strong ? "h-0.5 bg-fg" : "h-px bg-line")} />
        </div>
      );
    }
    return (
      <SeparatorPrimitive.Root
        ref={ref}
        decorative={decorative}
        orientation={orientation}
        data-variant={variant}
        className={cn(
          "shrink-0",
          strong ? "bg-fg" : "bg-line",
          orientation === "horizontal" ? (strong ? "h-0.5 w-full" : "h-px w-full") : strong ? "h-full w-0.5 self-stretch" : "h-full w-px self-stretch",
          className,
        )}
        {...props}
      />
    );
  },
);
Separator.displayName = "Separator";
