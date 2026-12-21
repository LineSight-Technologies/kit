import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/*
 * Four heading sizes (Dec 20 picks), and nothing in between:
 *   page     the page title, 24px (PageHeader draws it)
 *   section  a section, 18px; also a full-screen message
 *   card     a card's title, 16px; also a pop-up's heading
 *   group    a named group or the small label above a block, 13px gray semibold, no capitals
 */
export const headingVariants = cva("min-w-0", {
  variants: {
    level: {
      page: "font-display text-2xl font-semibold leading-tight tracking-ls-display text-fg",
      section: "font-display text-lg font-semibold text-fg",
      card: "font-display text-base font-semibold tracking-ls-tight text-fg",
      group: "text-label font-semibold text-fg-3",
    },
  },
  defaultVariants: { level: "section" },
});

const defaultElement = { page: "h1", section: "h2", card: "h3", group: "h4" } as const;

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement>, VariantProps<typeof headingVariants> {
  /** The element, when the outline needs another level, or `p` for a label that is not a heading. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span";
}

/** One of the four heading sizes. `level="group"` is also the small gray label above a block. */
export const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(({ level, as, className, ...props }, ref) => {
  const resolved = level ?? "section";
  const Element = as ?? defaultElement[resolved];
  return <Element ref={ref} data-level={resolved} className={cn(headingVariants({ level: resolved }), className)} {...props} />;
});
Heading.displayName = "Heading";
