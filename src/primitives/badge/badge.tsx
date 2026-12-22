"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { TONES, toneSoft, toneSolid, toneText, type Tone } from "../../lib/tone";
import { useKitLabels } from "../../lib/labels";

/*
 * Dec 20 picks. A status is words, not a pill (his rule, Nov 17: "use chips and badges very sparsely.
 * i hate them"). Badge stays for the few chips left: a filter that is on or a record attached to a chat
 * (the gray pill), and, through HotTag / TollTag / DeltaChip, the HOT and TOLL tags and a money difference.
 */

/** Outline look: hairline in the tone color, no fill. Neutral uses the strong line so it reads on paper. */
const toneOutline: Record<Tone, string> = Object.fromEntries(
  TONES.map((t) => [t, t === "neutral" ? "border-line-strong text-fg-2" : cn("border-current", toneText[t])]),
) as Record<Tone, string>;

/** Soft look. Neutral is the picked gray pill: beige fill, beige hairline, gray words in the normal weight. */
const toneSoftBadge: Record<Tone, string> = { ...toneSoft, neutral: "border border-line bg-surface-2 font-normal text-fg-2" };

const toneMaps = { soft: toneSoftBadge, solid: toneSolid, outline: toneOutline } as const;
type BadgeVariant = keyof typeof toneMaps;

const emptyTones = Object.fromEntries(TONES.map((t) => [t, ""])) as Record<Tone, string>;

export const badgeVariants = cva(
  "inline-flex shrink-0 select-none items-center whitespace-nowrap font-medium leading-none tabular-nums",
  {
    variants: {
      variant: { soft: "", solid: "", outline: "border bg-transparent" } satisfies Record<BadgeVariant, string>,
      tone: emptyTones,
      /** pill: a filter or an attached record. tag: a small square-cornered tag (HOT, TOLL, a money difference). */
      shape: { pill: "rounded-full", tag: "rounded-sm" },
      size: {
        sm: "h-5 gap-1 px-1.5 text-2xs",
        md: "h-6 gap-1.5 px-2.5 text-xs",
        /** Floor screens: 14px words, as the job flags on Run Jobs. */
        floor: "h-7 gap-1.5 px-2.5 text-sm",
      },
    },
    compoundVariants: [
      ...(Object.keys(toneMaps) as BadgeVariant[]).flatMap((variant) =>
        TONES.map((tone) => ({ variant, tone, className: toneMaps[variant][tone] })),
      ),
      { shape: "tag", size: "md", className: "px-1.5" },
      { shape: "tag", size: "floor", className: "px-2" },
    ],
    defaultVariants: { variant: "soft", tone: "neutral", shape: "pill", size: "md" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  /** Leading dot in the text color. Ignored with `asChild` (Slot takes one child). */
  dot?: boolean;
  /** Render the child element (e.g. a link) with badge styling. */
  asChild?: boolean;
  /** Adds an × at the end that calls this: a filter that is on, a record attached to a Lincoln chat. Ignored with `asChild`. */
  onRemove?: () => void;
  /** Accessible name of the ×. Defaults to "Remove". */
  removeLabel?: string;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, tone, shape, size, dot = false, asChild = false, onRemove, removeLabel, children, ...props }, ref) => {
    const labels = useKitLabels();
    const classes = cn(badgeVariants({ variant, tone, shape, size }), onRemove && !asChild && "pr-1.5", className);
    if (asChild) {
      return (
        <Slot ref={ref} className={classes} {...props}>
          {children}
        </Slot>
      );
    }
    return (
      <span ref={ref} className={classes} {...props}>
        {dot ? <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" /> : null}
        {children}
        {onRemove ? (
          <button
            type="button"
            aria-label={removeLabel ?? labels.remove}
            onClick={onRemove}
            className="inline-flex shrink-0 items-center justify-center rounded-full p-0.5 text-fg-3 outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus"
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        ) : null}
      </span>
    );
  },
);
Badge.displayName = "Badge";
