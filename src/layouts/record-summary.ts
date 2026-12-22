// The catalog can have two open sidebars on a desktop. Size these four
// measures against the record pane, keeping paired totals on small screens.
export const recordSummaryClassName =
  "max-sm:grid max-sm:grid-cols-2 max-sm:gap-3 max-sm:overflow-visible max-sm:[&>*]:min-w-0 max-sm:[&>*]:pl-2 " +
  "max-sm:[&_[data-numeric]]:text-lg max-sm:[&>*_span]:whitespace-normal lg:[@container(max-width:46rem)]:grid-cols-2";
