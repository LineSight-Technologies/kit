"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";

export interface FoldSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** 18px heading. */
  title: React.ReactNode;
  /** Gray words after the title, so a folded section still says what is in it: "4 lines · 26,650 lbs". */
  summary?: React.ReactNode;
  /** Buttons at the right of the header, shown only while open. */
  actions?: React.ReactNode;
  /** Open at first (uncontrolled). */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `false` draws the same card without the arrow, always open. */
  foldable?: boolean;
  children: React.ReactNode;
}

/**
 * A white card whose header folds it: an arrow, the 18px title, a gray summary. ERP values (Dec 20 picks)
 * from the sales order page.
 */
export const FoldSection = React.forwardRef<HTMLElement, FoldSectionProps>(
  (
    { title, summary, actions, defaultOpen = true, open: openProp, onOpenChange, foldable = true, className, children, ...props },
    ref,
  ) => {
    const [openState, setOpenState] = React.useState(defaultOpen);
    const open = !foldable || (openProp ?? openState);
    const id = React.useId();
    const toggle = () => {
      const next = !open;
      setOpenState(next);
      onOpenChange?.(next);
    };
    const titleNode = <span className="font-display text-lg font-semibold text-fg">{title}</span>;
    const summaryNode = summary ? <span className="ml-1 min-w-0 truncate text-sm font-normal text-fg-3">{summary}</span> : null;
    return (
      <section
        ref={ref}
        data-open={open || undefined}
        aria-labelledby={`${id}-title`}
        className={cn("rounded-lg border border-line bg-surface-card shadow-ls-1", className)}
        {...props}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-4">
          <h2 id={`${id}-title`} className="flex min-w-0 flex-1">
            {foldable ? (
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${id}-body`}
                onClick={toggle}
                className="group flex min-w-0 flex-1 items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card"
              >
                <ChevronDown
                  aria-hidden="true"
                  className={cn("size-4 shrink-0 text-fg-3 transition-transform duration-150 ease-ls-out group-hover:text-fg", !open && "-rotate-90")}
                />
                {titleNode}
                {summaryNode}
              </button>
            ) : (
              <span className="flex min-w-0 flex-1 items-center gap-2">
                {titleNode}
                {summaryNode}
              </span>
            )}
          </h2>
          {open && actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {open ? (
          <div id={`${id}-body`} className="border-t border-line px-6 pb-5 pt-4">
            {children}
          </div>
        ) : null}
      </section>
    );
  },
);
FoldSection.displayName = "FoldSection";
