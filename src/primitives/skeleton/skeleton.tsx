import * as React from "react";
import { cn } from "../../lib/cn";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * A light beige bar with a soft shimmer passing over it (Dec 20: the one way to show loading, in lists,
 * tables, record pages and the scanner). Size it with `h-*`/`w-*` to match the content it stands in for.
 */
export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(({ className, ...props }, ref) => (
  <div ref={ref} aria-hidden="true" className={cn("relative overflow-hidden rounded-md bg-surface-2", className)} {...props}>
    <span className="absolute inset-0 animate-ls-shimmer bg-[linear-gradient(90deg,transparent,var(--ls-surface),transparent)] motion-reduce:hidden" />
  </div>
));
Skeleton.displayName = "Skeleton";

export interface SkeletonTextProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of lines. The last one is shorter, like a paragraph. */
  lines?: number;
}

export const SkeletonText = React.forwardRef<HTMLDivElement, SkeletonTextProps>(
  ({ className, lines = 3, ...props }, ref) => (
    <div ref={ref} aria-hidden="true" className={cn("flex flex-col gap-2", className)} {...props}>
      {Array.from({ length: Math.max(1, lines) }, (_, i) => (
        <Skeleton key={i} className={cn("h-4", i === lines - 1 && lines > 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  ),
);
SkeletonText.displayName = "SkeletonText";

const ROW_WIDTHS = ["w-2/5", "w-1/4", "w-1/6", "w-1/5", "w-1/3", "w-1/6"] as const;

export interface SkeletonRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of cell placeholders. */
  cells?: number;
}

/** Table-row shaped: a list row's 48px and its bottom hairline, with 16px bars of uneven widths. */
export const SkeletonRow = React.forwardRef<HTMLDivElement, SkeletonRowProps>(
  ({ className, cells = 4, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("flex h-12 w-full items-center gap-4 border-b border-line px-3", className)}
      {...props}
    >
      {Array.from({ length: Math.max(1, cells) }, (_, i) => (
        <Skeleton key={i} className={cn("h-4", ROW_WIDTHS[i % ROW_WIDTHS.length])} />
      ))}
    </div>
  ),
);
SkeletonRow.displayName = "SkeletonRow";

export type SkeletonTileProps = React.HTMLAttributes<HTMLDivElement>;

/** Stat-tile shaped (Dec 20 tile: no box, a thin line down the left): a label bar over a big-number bar. */
export const SkeletonTile = React.forwardRef<HTMLDivElement, SkeletonTileProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    aria-hidden="true"
    className={cn("flex flex-col gap-2.5 border-l-2 border-line py-1 pl-4", className)}
    {...props}
  >
    <Skeleton className="h-3.5 w-24" />
    <Skeleton className="h-7 w-20" />
  </div>
));
SkeletonTile.displayName = "SkeletonTile";
