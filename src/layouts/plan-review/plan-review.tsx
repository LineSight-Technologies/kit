"use client";

import { forwardRef, type ReactNode, type ButtonHTMLAttributes } from "react";
import { LockKeyhole } from "lucide-react";
import "./plan-review.css";

export type PlanReviewProps =
  | { variant: "production"; badge?: ReactNode; actions?: ReactNode; children: ReactNode }
  | { variant: "schedule"; label: string; overlays?: ReactNode; facts: ReactNode; constraint?: ReactNode;
      children: ReactNode; feedback?: ReactNode; actions?: ReactNode };

/** The same authorized controls appear at both ends of a long production
 * plan. Scheduling has one sticky action area beneath its placement board. */
export function PlanReview(props: PlanReviewProps) {
  if (props.variant === "schedule") {
    return (
      <section aria-label={props.label} data-plan-review="schedule">
        {props.overlays}
        {props.facts}
        {props.constraint}
        {props.children}
        {props.feedback}
        {props.actions && <div className="schedule-actions">{props.actions}</div>}
      </section>
    );
  }
  return (
    <div data-plan-review="production">
      {(props.actions || props.badge) && (
        <div data-plan-actions="top">{props.badge}{props.actions}</div>
      )}
      {props.children}
      {props.actions && <div data-plan-actions="bottom">{props.actions}</div>}
    </div>
  );
}

export function ProductionDetails({ summary, location, notices, children, documents }: {
  summary?: ReactNode;
  location?: ReactNode;
  notices?: ReactNode;
  children?: ReactNode;
  documents?: ReactNode;
}) {
  return (
    <div data-production-details>
      {summary}
      {location}
      {notices}
      {children}
      {documents && <div className="ls-plan-documents">{documents}</div>}
    </div>
  );
}

export function ProductionRun({ tag, first, material, setups }: {
  tag: string;
  first: boolean;
  material: ReactNode;
  setups: ReactNode;
}) {
  return (
    <section data-tooling-build={first || undefined} data-production-coil={tag}>
      {material}
      {setups}
    </section>
  );
}

export function PlanToolbar({ edit, primary, more }: {
  edit?: ReactNode;
  primary?: ReactNode;
  more?: ReactNode;
}) {
  return <div className="ls-plan-toolbar">{edit}{primary}{more}</div>;
}

export function ScheduleFacts({ due, availability, children }: {
  due: { label: string; value: ReactNode };
  availability: { label: string; value: ReactNode };
  children?: ReactNode;
}) {
  return (
    <dl className="schedule-facts">
      {[due, availability].map(({ label, value }) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
      {children}
    </dl>
  );
}

interface ScheduleBoardProps {
  label: string;
  lineLabel: string;
  lines: readonly string[];
  days: readonly string[];
  dayLabel: (day: string) => ReactNode;
  navigation: ReactNode;
  legend: { label: string; proposed: string; shifted: string; late: string; unchanged: string; reserved: string };
  action?: ReactNode;
  busy?: boolean;
  renderCell: (line: string, day: string) => ReactNode;
}

/** The owner builds its day index once and keeps pointer capture, projections
 * and keyboard editing. The ref identifies the same grid for hit testing. */
export const ScheduleBoard = forwardRef<HTMLDivElement, ScheduleBoardProps>(
  function ScheduleBoard({ label, lineLabel, lines, days, dayLabel, navigation, legend, action, busy, renderCell }, ref) {
    return (
      <>
        <div className="schedule-toolbar">
          {navigation}
          <div className="schedule-legend" role="group" aria-label={legend.label}>
            <span><i className="legend-proposed" />{legend.proposed}</span>
            <span><i className="legend-shifted" />{legend.shifted}</span>
            <span><i className="legend-late" />{legend.late}</span>
            <span><i />{legend.unchanged}</span>
            <span><LockKeyhole size={13} aria-hidden />{legend.reserved}</span>
          </div>
          {action}
        </div>
        <div className="suggestion-board" ref={ref} aria-label={label} aria-busy={busy}
          style={{ gridTemplateColumns: `minmax(58px, 0.36fr) repeat(${days.length}, minmax(0, 1fr))` }}>
          <div className="suggestion-heading">{lineLabel}</div>
          {days.map(day => <div className="suggestion-heading" key={day}>{dayLabel(day)}</div>)}
          {lines.map(line => (
            <div className="ls-plan-lane" key={line}>
              <div className="suggestion-lane">{line}</div>
              {days.map(day => (
                <div className="suggestion-cell" key={day} aria-label={line + " " + day} data-line={line} data-day={day}>
                  {renderCell(line, day)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </>
    );
  }
);

export function ScheduleRun({ number, warning, proposed, pending, shifted, reserved, interval, previous, children, ...button }:
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "type"> & {
    number: string;
    interval: ReactNode;
    previous?: ReactNode;
    proposed?: boolean;
    pending?: boolean;
    shifted?: boolean;
    reserved?: boolean;
    warning?: string;
  }) {
  const state = ["suggestion-slot", proposed && "proposed", pending && "pending", warning ? "late" : shifted && "shifted"];
  return (
    <button {...button} type="button" className={state.filter(Boolean).join(" ")}>
      {reserved && <LockKeyhole className="schedule-lock" aria-label="Reserved" size={15} />}
      <strong>{number}{warning && <span>{warning}</span>}</strong>
      <span>{interval}</span>
      {previous && <span className="schedule-was">{previous}</span>}
      {children}
    </button>
  );
}
