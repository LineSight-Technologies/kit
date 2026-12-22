"use client";

import type { ReactNode } from "react";
import { ReviewSection } from "../review-section";
import "./option-review.css";

export { ReviewIssueLabel, type ReviewIssueSeverity } from "../review-section";

/** One page envelope, including the existing host's header and feedback area.
 * Keep related navigation outside the inner grid so switching owners does not
 * create a second page or a nested sidebar. */
export function ReviewPage({ heading, feedback, children }: {
  heading: ReactNode;
  feedback?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="ls-review-page task-design-page live-task-review">
      <div className="task-design">
        {heading}
        {feedback}
        {children}
      </div>
    </div>
  );
}

export function ReviewBody({ children, source, sourceLayout }: {
  children: ReactNode;
  source?: ReactNode;
  /** Keep the email next to a sales order when the workspace also has a decision list. */
  sourceLayout?: "order";
}) {
  return (
    <div className="task-decision-grid" data-source-layout={source != null ? sourceLayout : undefined} style={source == null ? { gridTemplateColumns: "minmax(0, 1fr)" } : undefined}>
      <div className="ls-review-body">{children}</div>
      {source}
    </div>
  );
}

/** The page host owns navigation, related decisions and live state. A consumer
 * supplies its existing sections in named positions, including any continuation
 * after a decision. Fragments preserve host spacing, forms and container queries. */
export interface OptionReviewProps {
  summary: ReactNode;
  notices?: ReactNode;
  options: ReactNode;
  followUp?: ReactNode;
}

export function OptionReview({ summary, notices, options, followUp }: OptionReviewProps) {
  return (
    <>
      {summary}
      {notices}
      {options}
      {followUp}
    </>
  );
}

export interface OptionFact {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  warning?: boolean;
}

type SummaryProps = {
  facts: readonly OptionFact[];
  children?: ReactNode;
} & (
  | { variant: "requirement"; title: string }
  | { variant: "compact"; disclosure?: ReactNode; note?: ReactNode }
);

export function OptionSummary(props: SummaryProps) {
  if (props.variant === "compact") {
    return (
      <div className="ls-option-compact shipping-load">
        <div className="ls-option-overview">
          <dl className="ls-option-facts shipping-facts schedule-facts">
            {props.facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {props.disclosure}
        </div>
        {props.note && <p className="ls-option-note">{props.note}</p>}
        {props.children}
      </div>
    );
  }
  return (
    <ReviewSection className="ls-option-section" title={props.title}>
      <div className="purchase-need">
        {props.facts.map(({ label, value, detail, warning }) => (
          <div key={label}>
            <small>{label}</small>
            <strong data-warning={warning || undefined}>{value}</strong>
            {detail != null && <span>{detail}</span>}
          </div>
        ))}
      </div>
      {props.children}
    </ReviewSection>
  );
}

export interface OptionColumn {
  label: string;
  hidden?: boolean;
}

export interface OptionCell {
  value: ReactNode;
  detail?: ReactNode;
  annotation?: ReactNode;
}

type Five<T> = readonly [T, T, T, T, T];

export interface ReviewOption {
  id: string;
  cells: Five<OptionCell>;
}

type ListBase = {
  title: string;
  action?: ReactNode;
  empty?: ReactNode;
  footer?: ReactNode;
};

type Choices = ListBase & {
  label: string;
  columns: Five<string>;
  rows: readonly ReviewOption[];
  alternative?: ReactNode;
} & (
  | { mode: "single"; name: string; selected?: string; onSelect: (id: string) => void; disabled?: boolean }
  | { mode: "managed"; marker: (id: string) => ReactNode; editor?: (id: string, index: number) => ReactNode }
);

type Table = ListBase & {
  mode: "table";
  id: string;
  columns: readonly OptionColumn[];
  showHeadings: boolean;
  children: ReactNode;
};

function cells(row: ReviewOption) {
  return row.cells.map(({ value, detail, annotation }, index) => (
    <span key={index}>
      <strong>{value}</strong>
      {annotation && <span className="ls-option-annotation">{annotation}</span>}
      {detail != null && <small>{detail}</small>}
    </span>
  ));
}

function ChoicesBody(props: Choices) {
  const Group = props.mode === "managed" ? "div" : "fieldset";
  return (
    <Group className="offer-list" aria-label={props.label} role={props.mode === "managed" ? "list" : undefined}>
      {props.rows.length > 0 ? (
        <div aria-hidden className="offer-row offer-head">
          <span />
          {props.columns.map((label) => <span key={label}>{label}</span>)}
        </div>
      ) : props.empty}
      {props.rows.map((row, index) => {
        if (props.mode === "managed") {
          return (
            <div className="offer-row" role="listitem" key={row.id}>
              <span className="lot-status" aria-hidden>{props.marker(row.id)}</span>
              {cells(row)}
              {props.editor?.(row.id, index)}
            </div>
          );
        }
        const selected = props.selected === row.id;
        return (
          <label key={row.id} className={selected ? "offer-row is-selected" : "offer-row"}>
            <input type="radio" name={props.name} checked={selected} disabled={props.disabled}
              onChange={() => props.onSelect(row.id)} />
            {cells(row)}
          </label>
        );
      })}
      {props.alternative}
    </Group>
  );
}

/** Group actions sit beside the title. Footer actions stay outside the selection
 * group. A native table retains its own column semantics and row controls. */
export function OptionList(props: Choices | Table) {
  return (
    <ReviewSection className="ls-option-section" title={props.title} action={props.action}>
      {props.mode !== "table" ? <ChoicesBody {...props} /> : props.empty || (
        <table id={props.id} aria-label={props.title} className="offer-list ls-option-table">
          <thead className={props.showHeadings ? undefined : "ls-option-visually-hidden"}>
            <tr className={props.showHeadings ? "offer-row offer-head" : undefined}>
              {props.columns.map(({ label, hidden }) => (
                <th key={label} scope="col">{hidden ? <span className="ls-option-visually-hidden">{label}</span> : label}</th>
              ))}
            </tr>
          </thead>
          <tbody>{props.children}</tbody>
        </table>
      )}
      {props.footer}
    </ReviewSection>
  );
}

/** Stable meaning and mobile placement for the four cells after a row heading.
 * The existing ERP processor and quote editors also target these class hooks. */
const columnClasses = {
  response: "shipping-response",
  estimate: "shipping-estimate",
  validity: "shipping-valid",
  amount: "shipping-rate",
} as const;

export function OptionTableCell({ column, children, id }: {
  column: keyof typeof columnClasses;
  children: ReactNode;
  id?: string;
}) {
  return <td id={id} className={columnClasses[column]}>{children}</td>;
}

export function OptionMobileLabel({ children }: { children: ReactNode }) {
  return <span className="shipping-mobile">{children} </span>;
}

interface TableRowProps {
  control?: ReactNode;
  heading: ReactNode;
  selected?: boolean;
  onSelect?: () => void;
  compact?: boolean;
  children: ReactNode;
}

/** A row may have an independent button, checkbox, link or editor. These
 * interactions must never also trigger the row's selection handler. */
export function OptionTableRow({ control, heading, selected, onSelect, compact, children }: TableRowProps) {
  return (
    <tr className={`offer-row${compact ? " inquiry-row" : ""}${selected ? " is-selected" : ""}`}
      data-selectable={onSelect ? "" : undefined}
      onClick={onSelect ? (event) => {
        if (!(event.target as Element).closest("button,input,label,a,textarea,select,summary,[role='button'],[contenteditable]")) {
          onSelect();
        }
      } : undefined}>
      <td className="shipping-pick">{control}</td>
      <th scope="row">{heading}</th>
      {children}
    </tr>
  );
}
