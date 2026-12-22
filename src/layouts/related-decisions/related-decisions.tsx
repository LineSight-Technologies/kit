"use client";

import { forwardRef, useId, useRef, useState, type ReactNode, type HTMLAttributes } from "react";
import { ChevronDown, PanelRightClose, PanelRightOpen } from "lucide-react";
import "./related-decisions.css";

/** Keep the wrapper mounted so that eligibility changes never reset drafts.
 * Mount inside ReviewPage or another inline-size container. */
export const DecisionWorkspace = forwardRef<HTMLDivElement, Omit<HTMLAttributes<HTMLDivElement>, "className"> & { enabled: boolean }>(
  function DecisionWorkspace({ enabled, ...props }, ref) {
    return <div {...props} ref={ref} className={enabled ? "rfq-workspace" : undefined} />;
  }
);

export interface DecisionRailProps<T extends { key: string }> {
  items: T[];
  current?: T;
  active: string[];
  highlight: (keys: string[]) => void;
  toggle: (key: string) => void;
  overview: (item: T) => ReactNode;
  disabled: boolean;
  back?: ReactNode;
  explain?: ReactNode;
  evidence?: ReactNode;
  compact?: boolean;
  kind?: (item: T) => string;
  title: string;
  hideLabel: string;
  changes?: ReactNode;
}

/** Navigation only. The host owns eligibility, open reviews, drafts and effects. */
export function RelatedDecisionRail<T extends { key: string }>({
  items, current, active, highlight, toggle, overview, disabled,
  back, explain, evidence, compact, kind, title, hideLabel, changes,
}: DecisionRailProps<T>) {
  const [collapsed, collapse] = useState<boolean>();
  const [expanded, expand] = useState(false);
  const listId = useId();
  const rail = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const phoneToggle = useRef<HTMLButtonElement>(null);
  if (!items.length && !evidence) return null;
  const label = items.length ? title + ' (' + items.length + ')' : title;
  // Let the container choose its initial width. An explicit desktop
  // open/close then persists across peer reviews in this workspace.
  const auto = collapsed !== false && compact && !current;
  function setCollapsed(next: boolean) {
    collapse(next);
    requestAnimationFrame(() => {
      (next ? opener : rail).current?.focus({ preventScroll: true });
    });
  }
  return (
    <div
      className="rfq-side"
      data-collapsed={collapsed || undefined}
      data-compact={auto || undefined}
      data-open={expanded || undefined}
    >
      <div className="decision-access">
        {current && <div className="decision-compact-return">{back}</div>}
        <button
          ref={phoneToggle}
          type="button" className="decision-toggle" data-rail-toggle=""
          aria-expanded={expanded} aria-controls={listId}
          onClick={() => expand(!expanded)}
        >
          {label} <ChevronDown size={16} aria-hidden />
        </button>
        <button
          ref={opener}
          type="button" className="decision-expand" aria-controls={listId}
          aria-expanded={false} onClick={() => setCollapsed(false)}
        >
          <PanelRightOpen size={16} aria-hidden /> {label}
        </button>
      </div>
      <aside
        ref={rail}
        onKeyDown={e => {
          if (e.key !== 'Escape' || e.defaultPrevented) return;
          if (phoneToggle.current?.getClientRects().length) {
            expand(false);
            phoneToggle.current.focus();
          } else {
            setCollapsed(true);
          }
        }}
        id={listId}
        tabIndex={-1}
        data-dependencies
        aria-label={title}
      >
        {current && back}
        <div className="rfq-count">
          <button
            type="button" className="decision-collapse" aria-label={hideLabel}
            aria-controls={listId} aria-expanded={true} title={hideLabel}
            onClick={() => setCollapsed(true)}
          >
            <PanelRightClose size={17} aria-hidden />
          </button>
          <h2>{title}</h2>
          {changes}
        </div>
        <div className={items.length ? "rfq-list" : undefined}>
          {items.map((item) => (
            <button
              type="button"
              key={item.key}
              data-dependency={item.key}
              data-kind={kind?.(item) ?? item.key}
              data-emphasis={active.includes(item.key) ? '' : undefined}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') highlight([item.key]);
              }}
              onPointerLeave={() => highlight([])}
              onFocus={() => highlight([item.key])}
              onBlur={() => highlight([])}
              aria-current={item === current ? 'page' : undefined}
              disabled={disabled || current === item}
              onClick={() => {
                expand(false);
                toggle(item.key);
              }}
            >
              {overview(item)}
            </button>
          ))}
        </div>
        {evidence}
        {explain}
      </aside>
    </div>
  );
}
