"use client";

import type { ReactNode } from "react";
import { RecordPage, type RecordPageProps } from "../record-page";

export interface RecordListProps extends RecordPageProps {
  /** Scope or URL tabs. A controlled Tabs wrapping the table can also stay in children. */
  views?: ReactNode;
  /** For selections inside expanded lines. Use DataTable.renderBulkBar for whole rows. */
  selection?: ReactNode;
  /** Optional owner paging when results have no paging controls of their own. */
  pagination?: ReactNode;
}

/** Supply one DataTable as children. Its search, filters, row and toolbar actions stay together. */
export function RecordList({ views, children, pagination, selection, ...page }: RecordListProps) {
  return (
    <RecordPage data-record-list="" width="default" {...page}>
      {views}
      {children}
      {pagination}
      {selection}
    </RecordPage>
  );
}
