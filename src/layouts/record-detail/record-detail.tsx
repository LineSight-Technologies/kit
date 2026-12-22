"use client";

import type { ReactNode } from "react";
import { RecordPage, type RecordPageProps } from "../record-page";

export interface RecordDetailProps extends RecordPageProps {
  /** Related facts such as a ship-to address. Stacks in a narrow host. */
  aside?: ReactNode;
  /** A line table, totals and their existing row actions. */
  lines?: ReactNode;
  /** Attachments, linked records and history after the record itself. */
  activity?: ReactNode;
}

/** The caller keeps the record identity, permissions, preview stack and edit transaction. */
export function RecordDetail({ children, aside, lines, activity, ...page }: RecordDetailProps) {
  return (
    <RecordPage data-record-detail="" width={aside ? "default" : "record"} {...page}>
      {aside ? (
        <div className="flex min-w-0 flex-wrap items-start gap-4">
          <div className="flex min-w-0 basis-[56rem] grow flex-col gap-4">{children}</div>
          <div className="min-w-0 basis-80 grow">{aside}</div>
        </div>
      ) : (
        children
      )}
      {lines}
      {activity}
    </RecordPage>
  );
}
