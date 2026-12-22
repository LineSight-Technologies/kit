"use client";

import type { Key, ReactNode } from "react";
import { ChevronDown, Mail } from "lucide-react";
import "./quote-document.css";

/** The reviewer owns every value, edit, warning and pricing disclosure.
 * One column definition drives the headings, phone captions and detail spans. */
export interface QuoteLine {
  id: Key;
  number: number;
  material: ReactNode;
  dimensions: ReactNode;
  weight: ReactNode;
  suggested?: ReactNode;
  price: ReactNode;
  total: ReactNode;
  issue?: ReactNode;
  editor?: ReactNode;
  evidence?: { id: string; content: ReactNode };
}

type ValueColumn = "dimensions" | "weight" | "suggested" | "price" | "total";
export interface QuoteDocumentProps {
  header: ReactNode;
  linesLabel: string;
  columns: Record<"material" | Exclude<ValueColumn, "suggested">, string> & { suggested?: string };
  lines: readonly QuoteLine[];
  footer?: ReactNode;
}

export function QuoteDocument({ header, linesLabel, columns, lines, footer }: QuoteDocumentProps) {
  const values: ValueColumn[] = ["dimensions", "weight"];
  if (columns.suggested != null) values.push("suggested");
  values.push("price", "total");
  const span = values.length + 1;
  return (
    <section className="rfq-sheet" data-document-review="quote">
      {header}
      {lines.length > 0 && (
        <table className="rfq-lines" aria-label={linesLabel}>
          <thead>
            <tr>
              <th scope="col">{columns.material}</th>
              {values.map(key => <th key={key} scope="col">{columns[key]}</th>)}
            </tr>
          </thead>
          {lines.map(line => (
            <tbody key={line.id} data-quote-line={line.number}>
              <tr className="rfq-line">
                <th scope="row"><span className="rfq-line-no">{line.number}</span>{line.material}</th>
                {values.map(key => (
                  <td key={key}>
                    <span className="rfq-caption">{columns[key]}</span>
                    {line[key]}
                  </td>
                ))}
              </tr>
              {line.issue && <tr><td colSpan={span} className="rfq-under-cost">{line.issue}</td></tr>}
              {line.editor && <tr><td colSpan={span} className="rfq-evidence" data-line-editor>{line.editor}</td></tr>}
              {line.evidence && <tr><td colSpan={span} id={line.evidence.id} className="rfq-evidence">{line.evidence.content}</td></tr>}
            </tbody>
          ))}
        </table>
      )}
      {footer}
    </section>
  );
}

export function QuoteRequest({ label, expanded, children }: { label: string; expanded?: boolean; children: ReactNode }) {
  return (
    <details className="rfq-request group" open={expanded || undefined}>
      <summary className="flex w-fit cursor-pointer list-none items-center gap-2 rounded-md text-sm font-semibold">
        <Mail size={16} aria-hidden />
        {label}
        <ChevronDown size={16} className="group-open:rotate-180" aria-hidden />
      </summary>
      <div className="max-h-[60vh] min-w-0 grid gap-4 overflow-auto py-5">{children}</div>
    </details>
  );
}

export function QuoteHeading({ title, request, children }: {
  title: ReactNode;
  request?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <div className="rfq-heading">
        <h2 className="flex flex-wrap items-center gap-3 text-lg font-semibold">{title}</h2>
        {request}
      </div>
      <dl className="rfq-facts">{children}</dl>
    </>
  );
}

/** Pass the formatted amount, including any link to a related decision. */
export function QuoteSummary({ recipients, label, amount, children }: {
  recipients: ReactNode;
  label: string;
  amount: ReactNode;
  children?: ReactNode;
}) {
  return (
    <footer className="rfq-footer">
      <div className="rfq-recipients">{recipients}</div>
      <div data-rfq-total aria-live="polite" aria-atomic="true">
        <span>{label}</span>
        {amount}
      </div>
      {children}
    </footer>
  );
}
