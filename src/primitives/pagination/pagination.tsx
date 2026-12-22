"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { controlStateClasses, controlVariants } from "../input/input";
import { useKitLabels } from "../../lib/labels";

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  /** 1-based. */
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  /** When omitted the page-size select is not rendered. */
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  /** `floor`: 48px buttons and select, for floor screens. */
  size?: "desk" | "floor";
}

/**
 * Numbered pages: the range in 12px gray, a page-size select, and small white previous / next buttons
 * (disabled at the ends). Lists load more as you scroll by default (Dec 20 pick); use pages only where a
 * page asks for them. DataTable shows this when given `pagination`.
 */
const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  ({ className, page, pageSize, total, onPageChange, onPageSizeChange, pageSizeOptions = [25, 50, 100], size = "desk", ...props }, ref) => {
    const labels = useKitLabels();
    const floor = size === "floor";
    const pageCount = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
    const current = Math.min(Math.max(1, page), pageCount);
    const start = total === 0 ? 0 : (current - 1) * pageSize + 1;
    const end = Math.min(current * pageSize, total);
    const options = pageSizeOptions.includes(pageSize) ? pageSizeOptions : [...pageSizeOptions, pageSize].sort((a, b) => a - b);

    return (
      <nav
        ref={ref}
        aria-label={labels.pagination}
        className={cn("flex items-center justify-between gap-4", className)}
        {...props}
      >
        <span className={cn("tabular-nums text-fg-3", floor ? "text-sm" : "text-xs")} data-range="">
          {total === 0 ? labels.zeroResults : labels.pageRange(start, end, total)}
        </span>
        <div className="flex items-center gap-2">
          {onPageSizeChange ? (
            <select
              aria-label={labels.rowsPerPage}
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className={cn(controlVariants({ size: floor ? "floor" : "sm" }), controlStateClasses, "pr-2 tabular-nums")}
            >
              {options.map((n) => (
                <option key={n} value={n}>
                  {labels.perPage(n)}
                </option>
              ))}
            </select>
          ) : null}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size={floor ? "floor" : "sm"}
              aria-label={labels.previousPage}
              className={floor ? "w-12 px-0" : "w-8 px-0"}
              disabled={current <= 1}
              onClick={() => onPageChange(current - 1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size={floor ? "floor" : "sm"}
              aria-label={labels.nextPage}
              className={floor ? "w-12 px-0" : "w-8 px-0"}
              disabled={current >= pageCount}
              onClick={() => onPageChange(current + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </nav>
    );
  },
);
Pagination.displayName = "Pagination";

export { Pagination };
