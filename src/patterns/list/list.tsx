"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button } from "../../primitives/button/button";
import { SkeletonRow } from "../../primitives/skeleton/skeleton";
import { EmptyState } from "../empty-state/empty-state";
import { useKitLabels } from "../../lib/labels";

/* ------------------------------------------------------------------------------------------------ */
/* List                                                                                              */
/* ------------------------------------------------------------------------------------------------ */

export interface ListProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Thin lines between rows. Default true. */
  divided?: boolean;
  /** Shows five placeholder rows. */
  loading?: boolean;
  /** Shown when there are no rows. Defaults to a small EmptyState. */
  empty?: React.ReactNode;
}

/**
 * A list without columns (Dec 20 pick): thin lines between the rows and no box around them — documents,
 * notes, related records, what needs attention. Rows sit flush with the card they are in.
 */
export const List = React.forwardRef<HTMLUListElement, ListProps>(
  ({ className, divided = true, loading = false, empty, children, ...props }, ref) => {
    const count = React.Children.toArray(children).filter(Boolean).length;
    const labels = useKitLabels();
    const isEmpty = !loading && count === 0;

    return (
      <ul
        ref={ref}
        aria-busy={loading || undefined}
        data-divided={divided || undefined}
        className={cn(
          "flex flex-col",
          divided && "[&>li]:border-b [&>li]:border-line [&>li:last-child]:border-b-0",
          className,
        )}
        {...props}
      >
        {loading ? (
          Array.from({ length: 5 }, (_, i) => (
            <li key={i} aria-hidden="true">
              <SkeletonRow cells={3} className="border-b-0 px-0" />
            </li>
          ))
        ) : isEmpty ? (
          <li className="py-6">{empty ?? <EmptyState title={labels.nothingHere} size="sm" />}</li>
        ) : (
          children
        )}
      </ul>
    );
  },
);
List.displayName = "List";

/* ------------------------------------------------------------------------------------------------ */
/* ListRow                                                                                           */
/* ------------------------------------------------------------------------------------------------ */

export interface ListRowProps extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "onClick"> {
  /** A 16px icon (drawn gray), an avatar or a checkbox. */
  leading?: React.ReactNode;
  title: React.ReactNode;
  /** The 12px gray line: under the title (`stacked`, default) or beside it (`inline`). */
  meta?: React.ReactNode;
  /** A time, a count, a small button or an ActionMenu. */
  trailing?: React.ReactNode;
  /** The whole row opens this: it becomes a link with an arrow at the right. */
  href?: string;
  /** Only the title is a link (a document to open): orange words, the row itself stays still. */
  titleHref?: string;
  /** Renders the row as a button. */
  onClick?: React.MouseEventHandler<HTMLElement>;
  selected?: boolean;
  /** Where `meta` goes. Default `stacked`: under the title. */
  layout?: "stacked" | "inline";
  /** Render the child element (a router `Link`) as the row surface, keeping the slots. */
  asChild?: boolean;
  /** Classes for the `<li>` wrapper. */
  itemClassName?: string;
}

const rowBase = "flex w-full items-center gap-3 py-2 text-left text-sm text-fg transition-colors duration-150";
/** A row that opens something: a light beige band under the pointer, drawn 8px past the text on each side. */
const rowInteractive =
  "-mx-2 w-[calc(100%+1rem)] cursor-pointer rounded-md px-2 outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus";

export const ListRow = React.forwardRef<HTMLElement, ListRowProps>(
  (
    { className, itemClassName, leading, title, meta, trailing, href, titleHref, onClick, selected = false, layout = "stacked", asChild = false, children, ...props },
    ref,
  ) => {
    const interactive = asChild || !!href || !!onClick;
    const showChevron = !!href && trailing == null && !asChild;

    const titleNode = titleHref ? (
      <a
        href={titleHref}
        className="rounded-sm text-link outline-none hover:text-link-hover hover:underline focus-visible:ring-2 focus-visible:ring-focus"
      >
        {title}
      </a>
    ) : (
      title
    );

    const content = (
      <>
        {leading != null ? <span className="flex shrink-0 items-center [&_svg]:size-4 [&_svg]:text-fg-3">{leading}</span> : null}
        <span className={cn("flex min-w-0 flex-1", layout === "inline" ? "flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2" : "flex-col")}>
          <span className="min-w-0 truncate font-medium">{titleNode}</span>
          {meta != null ? <span className="min-w-0 truncate text-xs text-fg-3">{meta}</span> : null}
        </span>
        {trailing != null ? <span className="flex shrink-0 items-center gap-2 text-xs text-fg-3">{trailing}</span> : null}
        {showChevron ? <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-fg-3" /> : null}
      </>
    );

    const classes = cn(rowBase, interactive && rowInteractive, selected && "bg-accent-soft", className);
    const shared = { "data-selected": selected || undefined, "aria-current": selected ? ("true" as const) : undefined };

    let surface: React.ReactNode;
    if (asChild) {
      // The child (e.g. a router Link) is the surface; the slots render inside it.
      const only = React.Children.only(children) as React.ReactElement<{ children?: React.ReactNode }>;
      surface = (
        <Slot ref={ref} className={classes} {...shared} {...props}>
          {React.cloneElement(only, undefined, content)}
        </Slot>
      );
    } else if (href) {
      surface = (
        <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={classes} {...shared} {...props}>
          {content}
        </a>
      );
    } else if (onClick) {
      surface = (
        <button ref={ref as React.Ref<HTMLButtonElement>} type="button" onClick={onClick} className={classes} {...shared} {...props}>
          {content}
        </button>
      );
    } else {
      surface = (
        <div ref={ref as React.Ref<HTMLDivElement>} className={classes} {...shared} {...props}>
          {content}
        </div>
      );
    }

    return <li className={cn("list-none", itemClassName)}>{surface}</li>;
  },
);
ListRow.displayName = "ListRow";

/* ------------------------------------------------------------------------------------------------ */
/* RowCount — the gray line under a list                                                             */
/* ------------------------------------------------------------------------------------------------ */

export interface RowCountProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Rows on screen. */
  shown: number;
  /** Rows in all (that match). */
  total: number;
  /** What a row is. Default "row"; "rows" past one. */
  noun?: string;
  /** Adds a small white "Load more" button while `shown < total`. */
  onLoadMore?: () => void;
  /** The next rows are on their way: the button spins. */
  loading?: boolean;
  /** `floor`: a 48px button. */
  size?: "desk" | "floor";
}

/**
 * The gray line under every shared list (settled by use): "12 of 40 rows" in 12px gray at the left and,
 * when there are more, a small white "Load more" at the right. DataTable draws it for you.
 */
export const RowCount = React.forwardRef<HTMLDivElement, RowCountProps>(
  ({ shown, total, noun, onLoadMore, loading = false, size = "desk", className, ...props }, ref) => {
    const labels = useKitLabels();
    return (
      <div ref={ref} data-row-count="" className={cn("flex min-h-8 items-center justify-between gap-3", className)} {...props}>
        <span className="text-xs tabular-nums text-fg-3">{labels.rowCount(shown, total, noun)}</span>
        {onLoadMore && shown < total ? (
          <Button variant="outline" size={size === "floor" ? "floor" : "sm"} onClick={onLoadMore} loading={loading} loadingText={labels.loadingMore}>
            {labels.loadMore}
          </Button>
        ) : null}
      </div>
    );
  },
);
RowCount.displayName = "RowCount";
