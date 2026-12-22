"use client";

import * as React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "../../lib/cn";
import { toneText, type Tone } from "../../lib/tone";
import { Skeleton } from "../../primitives/skeleton/skeleton";

export interface StatDelta {
  /** Formatted change, e.g. "+4.2%". */
  value: string;
  direction: "up" | "down" | "flat";
  /** Color. Up is not always good (scrap went up): the caller picks the tone. */
  tone: Tone;
}

const deltaIcon = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus } as const;

/**
 * ERP values (Dec 20 picks): no box. A label over a big number, a thin line at the left. Nothing small under
 * the number: a second figure is a second tile.
 */
export const statTileClassName = "group/stat flex min-w-0 flex-col border-l-2 border-line py-1 pl-4 text-left";

export interface StatTileProps extends Omit<React.HTMLAttributes<HTMLElement>, "onClick"> {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Unit beside the value, in smaller gray words: "lbs", "%". */
  unit?: string;
  /**
   * @deprecated A change is a second figure; it reads as small text next to the number. Shown beside the
   * number, never under it. Prefer a second tile or leave it out.
   */
  delta?: StatDelta;
  /** Gray bars in the tile's place. */
  loading?: boolean;
  /** Makes the tile a link. */
  href?: string;
  /** Makes the tile a button (a filter on the list below). */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** A filter tile that is on: the line at the left turns black. Needs `onClick`. */
  pressed?: boolean;
  /** Floor screens: 16px label, 28px number. */
  size?: "default" | "floor";
  /**
   * Only the number takes the color, nothing else on the tile: `warn` (amber) for a figure someone may want to
   * look at (late, over the limit), `danger` (red) for a hard stop.
   */
  tone?: "neutral" | "warn" | "danger";
}

const valueToneClassName = { neutral: "text-fg", warn: "text-warn", danger: "text-danger" } as const;

export const StatTile = React.forwardRef<HTMLElement, StatTileProps>(
  ({ label, value, unit, delta, loading = false, href, onClick, pressed, size = "default", tone = "neutral", className, ...props }, ref) => {
    const floor = size === "floor";
    if (loading) {
      return (
        <div
          ref={ref as React.Ref<HTMLDivElement>}
          aria-busy="true"
          data-loading=""
          className={cn(statTileClassName, className)}
          {...(props as React.HTMLAttributes<HTMLDivElement>)}
        >
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className={cn("mt-2", floor ? "h-8 w-32" : "h-7 w-28")} />
        </div>
      );
    }

    const interactive = Boolean(href || onClick);
    const classes = cn(
      statTileClassName,
      interactive &&
        "cursor-pointer outline-none transition-colors duration-150 hover:border-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
      pressed && "border-fg",
      className,
    );
    const DeltaIcon = delta ? deltaIcon[delta.direction] : null;

    const inner = (
      <>
        <span className={cn("truncate font-medium text-fg-3", floor ? "text-base" : "text-label")}>{label}</span>
        <span className="mt-1.5 flex min-w-0 flex-wrap items-baseline gap-x-1.5">
          <span
            data-numeric=""
            data-tone={tone === "neutral" ? undefined : tone}
            className={cn(
              "truncate font-display font-semibold tabular-nums tracking-ls-display",
              valueToneClassName[tone],
              floor ? "text-3xl" : "text-2xl sm:text-3xl",
              "leading-none",
            )}
          >
            {value}
          </span>
          {unit ? <span className="text-sm text-fg-2">{unit}</span> : null}
          {delta && DeltaIcon ? (
            <span data-delta={delta.direction} className={cn("inline-flex items-center gap-0.5 text-xs font-medium tabular-nums", toneText[delta.tone])}>
              <DeltaIcon aria-hidden="true" className="size-3.5" />
              {delta.value}
            </span>
          ) : null}
        </span>
      </>
    );

    if (href) {
      return (
        <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} onClick={onClick} className={classes} {...props}>
          {inner}
        </a>
      );
    }
    if (onClick) {
      return (
        <button ref={ref as React.Ref<HTMLButtonElement>} type="button" onClick={onClick} aria-pressed={pressed} className={classes} {...props}>
          {inner}
        </button>
      );
    }
    return (
      <div ref={ref as React.Ref<HTMLDivElement>} className={classes} {...props}>
        {inner}
      </div>
    );
  },
);
StatTile.displayName = "StatTile";

const columnClassName = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;

export interface StatRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Defaults to the number of children, 2–4. */
  columns?: 2 | 3 | 4;
}

/** Two to four StatTiles. On a phone they sit in one row that swipes sideways. More than four is a table. */
export const StatRow = React.forwardRef<HTMLDivElement, StatRowProps>(({ columns, className, children, ...props }, ref) => {
  const count = React.Children.count(children);
  const resolved = (columns ?? Math.min(4, Math.max(2, count))) as 2 | 3 | 4;

  React.useEffect(() => {
    if (count > 4 && typeof process !== "undefined" && process.env?.NODE_ENV !== "production") {
      console.warn(`StatRow: ${count} tiles; the limit is four. Use a table for more numbers.`);
    }
  }, [count]);

  return (
    <div ref={ref} data-columns={resolved} className={cn(
        "flex snap-x gap-5 overflow-x-auto pb-1 sm:grid sm:gap-3 sm:overflow-visible sm:pb-0 [&>*]:min-w-[9rem] [&>*]:shrink-0 [&>*]:snap-start",
        columnClassName[resolved],
        className,
      )} {...props}>
      {children}
    </div>
  );
});
StatRow.displayName = "StatRow";
