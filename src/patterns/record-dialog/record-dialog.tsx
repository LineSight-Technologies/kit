"use client";

import * as React from "react";
import { ArrowLeft, ExternalLink as ExternalLinkIcon } from "lucide-react";
import { cn } from "../../lib/cn";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../primitives/dialog/dialog";
import { TextLink } from "../../primitives/link/link";
import { useKitLabels } from "../../lib/labels";

export interface RecordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The kind of record, in small gray above the number: "Invoice", "Sales order", "Coil". */
  kind: React.ReactNode;
  /** The record number, as the title: "INV-3", "SO 10234", "M410074". */
  number: React.ReactNode;
  /** The record's status, as plain words beside the number (a StatusText). */
  status?: React.ReactNode;
  /** One gray line under the number: "Apex Fabrication · Due Jan 18, 2027". Record numbers in it are RecordLinks. */
  description?: React.ReactNode;
  /** The full page. Shows "Open full page" and a small new-tab icon beside it. */
  href?: string;
  /**
   * Called on a plain click of "Open full page", so a router can navigate (call `e.preventDefault()` and
   * `navigate(href)`). The new-tab icon always opens `href` in a new tab.
   */
  onOpenFullPage?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  /** The record's three-dot menu (`<ActionMenu variant="record" … />`), last in the header. */
  actions?: React.ReactNode;
  /** Shows "Back" above the kind, when this pop-up was opened from another record's pop-up. */
  onBack?: () => void;
  /** Explicit return target for a menu or externally controlled preview. */
  returnFocus?: React.RefObject<HTMLElement | null>;
  /** Buttons at the bottom right, if the pop-up has any (most do not). */
  footer?: React.ReactNode;
  /** The key facts (`RecordDialogFacts`) and anything else: lines, a short table. */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Dec 4 rule, the only version: a record number opens this pop-up, 768px wide, with the kind in small gray,
 * the number as the title, its status, "Open full page" and the actions menu, then the record's key facts.
 * It replaces the record side panel (Lincoln lives in ChatColumn).
 */
export function RecordDialog({
  open,
  onOpenChange,
  kind,
  number,
  status,
  description,
  href,
  onOpenFullPage,
  actions,
  onBack,
  returnFocus,
  footer,
  children,
  className,
}: RecordDialogProps) {
  const labels = useKitLabels();
  const opener = React.useRef<HTMLElement | null>(null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        className={className}
        data-record-dialog=""
        onOpenAutoFocus={() => {
          opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={(e) => {
          const target = returnFocus?.current ?? opener.current;
          if (target?.isConnected && target !== document.body) {
            e.preventDefault();
            target.focus({ preventScroll: true });
          }
        }}
      >
        <DialogHeader className="gap-0">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="-ml-1 mb-1.5 inline-flex w-fit items-center gap-1 rounded-sm px-1 text-xs text-fg-3 outline-none transition-colors duration-150 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              {labels.back}
            </button>
          ) : null}
          <div className="text-2xs font-semibold text-fg-3">{kind}</div>
          <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
            <DialogTitle className="tabular-nums">{number}</DialogTitle>
            {status != null ? <span className="text-sm text-fg-2">{status}</span> : null}
            {href || actions ? (
              <div className="ml-auto flex items-center gap-2">
                {href ? (
                  <>
                    <TextLink href={href} onClick={onOpenFullPage} className="whitespace-nowrap text-xs font-medium">
                      {labels.openFullPage}
                    </TextLink>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={labels.openFullPageInNewTab}
                      className="inline-flex size-6 items-center justify-center rounded-sm text-fg-3 outline-none transition-colors duration-150 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
                    </a>
                  </>
                ) : null}
                {actions}
              </div>
            ) : null}
          </div>
          {description != null ? <DialogDescription className="mt-1">{description}</DialogDescription> : null}
        </DialogHeader>
        {children != null ? <DialogBody className="pb-6 text-fg">{children}</DialogBody> : null}
        {footer != null ? <DialogFooter>{footer}</DialogFooter> : null}
      </DialogContent>
    </Dialog>
  );
}
RecordDialog.displayName = "RecordDialog";

export interface RecordFact {
  label: React.ReactNode;
  /** Missing values are the gray dash (EmptyValue). */
  value: React.ReactNode;
}

export interface RecordDialogFactsProps extends React.HTMLAttributes<HTMLDListElement> {
  facts: RecordFact[];
  /** Facts across (4 by default; 2 on a phone). */
  columns?: 2 | 3 | 4;
}

const columnClass = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4" } as const;

/** The key facts in a record pop-up: small gray labels over 14px values, four across. */
export const RecordDialogFacts = React.forwardRef<HTMLDListElement, RecordDialogFactsProps>(
  ({ facts, columns = 4, className, ...props }, ref) => (
    <dl ref={ref} className={cn("grid grid-cols-2 gap-x-6 gap-y-2.5", columnClass[columns], className)} {...props}>
      {facts.map((fact, i) => (
        <div key={i} className="min-w-0">
          <dt className="text-2xs font-medium text-fg-3">{fact.label}</dt>
          <dd className="mt-0.5 truncate text-sm text-fg">{fact.value}</dd>
        </div>
      ))}
    </dl>
  ),
);
RecordDialogFacts.displayName = "RecordDialogFacts";
