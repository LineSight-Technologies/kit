import type { ReactNode } from "react";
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
export function ReviewIssueLabel({ severity, count = 1, label, inline = false }: {
  severity: ReviewIssueSeverity;
  count?: number;
  label?: string;
  inline?: boolean;
}) {
  if (count < 1) return null;
  const text = severity === "error"
    ? count === 1 ? "Error" : "Errors"
    : count === 1 ? "Warning" : "Warnings";
  return (
    <strong data-review-issue={severity} data-inline={inline || undefined}>
      {label ?? text}{inline && <span aria-hidden="true"> · </span>}
    </strong>
  );
}
