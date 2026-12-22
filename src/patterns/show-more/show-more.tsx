"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

const clampClassName = { 2: "line-clamp-2", 3: "line-clamp-3", 4: "line-clamp-4", 5: "line-clamp-5", 6: "line-clamp-6" } as const;

export interface ShowMoreProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Lines shown before "Show more". Three by default. */
  lines?: 2 | 3 | 4 | 5 | 6;
  moreLabel?: string;
  lessLabel?: string;
  children: React.ReactNode;
}

/**
 * Long text (notes, terms) cut to three lines, with small orange "Show more" words under it. The words appear
 * only when the text is longer than the lines it is given. Line breaks in the text are kept.
 */
export const ShowMore = React.forwardRef<HTMLDivElement, ShowMoreProps>(
  ({ lines = 3, moreLabel, lessLabel, className, children, ...props }, ref) => {
    const labels = useKitLabels();
    const textRef = React.useRef<HTMLDivElement>(null);
    const [expanded, setExpanded] = React.useState(false);
    const [overflows, setOverflows] = React.useState(false);
    const id = React.useId();

    React.useLayoutEffect(() => {
      const el = textRef.current;
      if (!el) return;
      const measure = () => {
        if (expanded) return;
        setOverflows(el.scrollHeight > el.clientHeight + 1);
      };
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, [expanded, children, lines]);

    return (
      <div ref={ref} className={cn("min-w-0", className)} {...props}>
        <div id={id} ref={textRef} data-expanded={expanded || undefined} className={cn("whitespace-pre-wrap break-words", !expanded && clampClassName[lines])}>
          {children}
        </div>
        {overflows || expanded ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => setExpanded((v) => !v)}
            className="mt-1 rounded-sm text-xs font-medium text-link outline-none hover:text-link-hover hover:underline focus-visible:ring-2 focus-visible:ring-focus"
          >
            {expanded ? (lessLabel ?? labels.showLess) : (moreLabel ?? labels.showMore)}
          </button>
        ) : null}
      </div>
    );
  },
);
ShowMore.displayName = "ShowMore";
