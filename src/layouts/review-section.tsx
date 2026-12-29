import type { ReactNode } from "react";
import { Notice } from "../primitives/notice/notice";
import "./review-section.css";

export function ReviewSection({ title, action, children, className }: { className?: string; title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className={["ls-review-section", className].filter(Boolean).join(" ")}>
      <div className="ls-review-heading">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export type ReviewIssueSeverity = "warning" | "error";

/** One visible severity per message or group. Leave the action, urgency
 * (alert/status) and blocking behavior with the review that owns it. */
export function ReviewIssueLabel({ severity, count = 1, label, inline = false, children, role }: {
  severity: ReviewIssueSeverity;
  count?: number;
  label?: ReactNode;
  /** Supplying a message groups it with the severity in a kit Notice. */
  children?: ReactNode;
  role?: "alert" | "status";
  inline?: boolean;
}) {
  if (count < 1) return null;
  const text = severity === "error"
    ? count === 1 ? "Error" : "Errors"
    : count === 1 ? "Warning" : "Warnings";
  const heading = (
    <strong data-review-issue={severity} data-inline={inline || undefined}>
      {label ?? text}{inline && <span aria-hidden="true"> · </span>}
    </strong>
  );
  if (children == null) return heading;
  return (
    <Notice tone={severity === "error" ? "danger" : "warn"} role={role}>
      {heading}{children}
    </Notice>
  );
}
