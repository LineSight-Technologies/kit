"use client";

import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { Page, PageHeader, type PageHeaderProps, type PageProps } from "../patterns/page/page";

/** Shared placement, independent of routing, persistence and access checks. */
export interface RecordPageProps extends Omit<PageProps, "children"> {
  /** PageHeader options, or a host header when the router supplies its own back or source controls. */
  header: PageHeaderProps | ReactElement | null;
  /** A host shell or dialog already supplies the page insets. */
  insetByHost?: boolean;
  /** A breadcrumb, workflow strip or other context that belongs before the title. */
  beforeHeader?: ReactNode;
  /** Feedback that must remain visible across tabs. */
  notice?: ReactNode;
  /** Summary measures or filter tiles, including units and actions owned by the caller. */
  summary?: ReactNode;
  /** Portals and dialogs belong outside the result grid or form. */
  overlays?: ReactNode;
  children: ReactNode;
}

export function RecordPage({
  header,
  insetByHost,
  beforeHeader,
  notice,
  summary,
  overlays,
  className,
  children,
  ...page
}: RecordPageProps) {
  return (
    <Page {...page} className={cn("min-w-0", insetByHost ? "p-0" : "max-sm:px-4 max-sm:py-4", className)}>
      {beforeHeader}
      {header && "title" in header ? <PageHeader density="comfortable" {...header} /> : header}
      {notice}
      {summary}
      {children}
      {overlays}
    </Page>
  );
}
