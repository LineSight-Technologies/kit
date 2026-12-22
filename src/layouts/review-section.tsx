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
