"use client";

import type { ReactNode } from "react";
import { QuoteDocument, type QuoteDocumentProps } from "./quote-document";
import { ReviewSection } from "../review-section";
import "./document-review.css";

export { QuoteComparison, QuoteHistoryGroup, QuoteHeading, QuoteRequest, QuoteSummary, type QuoteLine } from "./quote-document";
export { ReviewSection };

type Common = {
  action?: ReactNode;
  issues?: ReactNode;
  footer?: ReactNode;
};

export type DocumentReviewProps =
  | ({ variant: "quote" } & QuoteDocumentProps)
  | (Common & { variant: "order"; title: string; facts: ReactNode; linesTitle: ReactNode; lines: ReactNode })
  | (Common & { variant: "bill"; title: ReactNode; references?: ReactNode; coding?: ReactNode; details?: ReactNode; comparison: ReactNode; original: ReactNode; sourceLink: ReactNode });

/** Hosts supply live fields, validation and commands. A bill's original is
 * permanent evidence, independent of the optional Related Decisions list. */
export function DocumentReview(props: DocumentReviewProps) {
  if (props.variant === "quote") return <QuoteDocument {...props} />;
  const { title, action, issues, footer } = props;
  if (props.variant === "bill") {
    return (
      <>
        <div className="ls-document-source-link">{props.sourceLink}</div>
        <div className="ls-document-columns" data-document-review="bill">
          <section className="ls-document-proposal">
            <header>
              <div>
                <h2>{title}</h2>
                {props.references}
              </div>
              {action}
            </header>
            {props.coding}
            {issues}
            {props.comparison}
            {props.details}
            {footer}
          </section>
          {props.original}
        </div>
      </>
    );
  }
  return (
    <ReviewSection title={props.title} action={action}>
      <div className="order-summary" data-document-review="order">
        {props.facts}
        {issues}
        <h3 className="ls-document-lines-title">{props.linesTitle}</h3>
        <div className="ls-document-lines">{props.lines}</div>
        {footer}
      </div>
    </ReviewSection>
  );
}

export function DocumentLine({ number, title, detail, action, facts, children }: {
  number: number;
  title: ReactNode;
  detail?: ReactNode;
  action?: ReactNode;
  facts: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="ls-document-line" data-review-line={number}>
      <div className="ls-document-line-head">
        <div>
          <p>{title}</p>
          {detail && <p>{detail}</p>}
        </div>
        {action}
      </div>
      <div className="ls-document-line-facts">{facts}</div>
      {children}
    </div>
  );
}

export function DocumentActions({ value, note, actionsClassName, children }: {
  value?: { label: string; amount: ReactNode };
  note?: ReactNode;
  actionsClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="ls-document-actions">
      {note && <div className="ls-document-note">{note}</div>}
      <div className="ls-document-footer">
        {value && <div className="ls-document-value"><p>{value.label}</p><p>{value.amount}</p></div>}
        <div className={["ls-document-buttons", actionsClassName].filter(Boolean).join(" ")}>{children}</div>
      </div>
    </div>
  );
}

export function DocumentFacts({ items, compact }: { compact?: boolean; items: readonly [string, ReactNode][] }) {
  return (
    <dl className="ls-document-facts" data-compact={compact || undefined}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value == null || value === "" ? "—" : value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface ComparisonRow {
  label: string;
  expected: ReactNode;
  actual: ReactNode;
  delta: ReactNode;
  mismatch: boolean;
}

/** Amounts, rounding, missing values and mismatch thresholds belong to the owner. */
export function DocumentComparison({ columns, rows, mismatchClassName, compact }: {
  compact?: boolean;
  columns: readonly [string, string, string, string];
  rows: readonly ComparisonRow[];
  mismatchClassName?: string;
}) {
  return (
    <div className="ls-document-comparison overflow-x-auto" data-compact={compact || undefined}>
      <table>
        <thead>
          <tr>{columns.map(label => <th key={label} scope="col">{label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(({ label, expected, actual, delta, mismatch }) => (
            <tr key={label} data-mismatch={mismatch || undefined}>
              <th scope="row">{label}</th>
              <td>{expected}</td>
              <td className={mismatch ? mismatchClassName : undefined}>{actual}</td>
              <td className={mismatch ? mismatchClassName : undefined}>{delta}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
