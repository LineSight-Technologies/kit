import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/cn";
import { toneText, type Tone } from "../../lib/tone";
import { StateIcon, type StateTone } from "../status-words/status-words";
import type { BadgeProps } from "./badge";

/*
 * A record's status as words: the status map (which words, which color), StatusText and StatusBadge.
 * Deliberately NOT "use client", unlike badge.tsx (whose remove button reads its words from the labels
 * context). A Next.js server page registers its own statuses at import (`registerStatus`) and draws them
 * on the server; a function exported from a client file cannot be called there, and a client StatusText
 * would read the browser's map, which never saw those registrations. Nothing in this file may use a hook.
 */

export interface StatusDefinition {
  /**
   * What the words mean. warn: someone may approve it or go past it (amber). danger: a hard stop (red).
   * success: a check that passed or a match (green), never a finished state. Everything else reads as
   * plain gray words; info and accent are kept so old registrations still compile, and render gray.
   */
  tone: Tone;
  /** Display text. Defaults to the key in sentence case: `in_production` → "In production". */
  label?: string;
}

/** `"In Progress"`, `"in-progress"`, `" IN_PROGRESS "` → `"in_progress"`. */
export function normaliseStatus(status: string): string {
  return status
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

/** `"in_progress"` → `"In Progress"`. Kept for old callers; status labels now use `sentenceCaseStatus`. */
export function titleCaseStatus(status: string): string {
  return normaliseStatus(status)
    .split("_")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** `"IN_PRODUCTION"` → `"In production"`: the capital first letter the lists, filters and drop-downs use. */
export function sentenceCaseStatus(status: string): string {
  const words = normaliseStatus(status).split("_").filter(Boolean).join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const seed = (tone: Tone, keys: string[]) => Object.fromEntries(keys.map((k) => [k, { tone }])) as Record<string, StatusDefinition>;

/**
 * Statuses every LineSight app shares. Apps add their own with `registerStatus`.
 * Dec 20: open, planned, in production, paid, shipped, canceled and the like are plain gray words.
 * Amber only for what someone may approve or go past; red only for a hard stop; green only for a passed check.
 */
export const DEFAULT_STATUS_MAP: Record<string, StatusDefinition> = {
  ...seed("neutral", [
    "open", "active", "scheduled", "new", "planned", "ready", "queued", "quoted", "allocated", "draft",
    "in_progress", "running", "processing", "slitting", "in_production", "setting_up",
    "complete", "completed", "done", "shipped", "won", "approved", "delivered", "paid", "received", "invoiced", "success", "succeeded",
    "cancelled", "canceled", "lost", "void", "archived", "inactive", "closed", "unknown", "none", "disabled",
  ]),
  ...seed("success", ["passed", "matched", "balanced", "verified"]),
  ...seed("warn", [
    "pending", "on_hold", "hold", "credit_hold", "paused", "waiting", "waiting_for_approval", "awaiting_approval",
    "review", "in_review", "needs_review", "partial", "at_risk", "due_soon", "late", "overdue", "unmatched",
  ]),
  ...seed("danger", ["failed", "failure", "error", "blocked", "rejected", "declined", "needs_attention"]),
  // A source that spells it the British way still reads American on screen.
  cancelled: { tone: "neutral", label: "Canceled" },
};

const registry = new Map<string, StatusDefinition>(Object.entries(DEFAULT_STATUS_MAP));

/** Add or override statuses. Keys are normalized, so `"On Hold"` and `"on_hold"` are the same entry. */
export function registerStatus(map: Record<string, StatusDefinition>): void {
  for (const [key, def] of Object.entries(map)) registry.set(normaliseStatus(key), def);
}

/** Resolve a status string to a tone and label. Unknown statuses fall back to neutral with the raw text in sentence case. */
export function getStatus(status: string): Required<StatusDefinition> {
  const def = registry.get(normaliseStatus(status));
  return { tone: def?.tone ?? "neutral", label: def?.label ?? sentenceCaseStatus(status) };
}

/** The tone a status is drawn in: only success, warn and danger carry meaning; the rest are plain words. */
export function statusWordTone(tone: Tone): StateTone | "neutral" {
  return tone === "success" || tone === "warn" || tone === "danger" ? tone : "neutral";
}

// ---------------------------------------------------------------------------------------------
// StatusText
// ---------------------------------------------------------------------------------------------

export interface StatusTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Raw status from the record, looked up in the status map for its words and tone. */
  status?: string;
  /** Tone for free words (a flag, a fact); overrides the map's tone. */
  tone?: Tone;
  /**
   * Plain (neutral) words in the status gray, `text-fg-2`. Default true: a list row, a flag, a fact.
   * Pass false for a record's own Status field, where the words take the field value's color.
   */
  muted?: boolean;
  /** The color's icon before the words: tick (success), triangle (warn), no-entry sign (danger). None for gray. */
  icon?: boolean;
  /** Style the child element (a link) instead of a span. */
  asChild?: boolean;
}

/**
 * A status or a flag as plain words at the size of the text around it.
 * Gray for a plain state; amber (medium weight) when someone may approve or go past it; red for a hard
 * stop; green for a passed check.
 *
 *   <StatusText status={order.status} />                 // list row: "In production" in gray
 *   <StatusText status={order.status} muted={false} />   // the Status field on a record page
 *   <StatusText tone="warn">Waiting for approval</StatusText>
 */
export const StatusText = React.forwardRef<HTMLSpanElement, StatusTextProps>(
  ({ status, tone, muted = true, icon = false, asChild = false, className, children, ...props }, ref) => {
    const resolved = status != null ? getStatus(status) : null;
    const meaning = statusWordTone(tone ?? resolved?.tone ?? "neutral");
    const words = children ?? resolved?.label;
    const classes = cn(
      icon && meaning !== "neutral" && !asChild ? "inline-flex items-center gap-1" : null,
      "whitespace-nowrap",
      meaning === "neutral" ? (muted ? "font-normal text-fg-2" : null) : cn("font-medium", toneText[meaning]),
      className,
    );
    const data = { "data-status": status != null ? normaliseStatus(status) : undefined, "data-tone": meaning };
    if (asChild) {
      return (
        <Slot ref={ref} className={classes} {...data} {...props}>
          {children}
        </Slot>
      );
    }
    return (
      <span ref={ref} className={classes} {...data} {...props}>
        {icon && meaning !== "neutral" ? <StateIcon tone={meaning} /> : null}
        {words}
      </span>
    );
  },
);
StatusText.displayName = "StatusText";

// ---------------------------------------------------------------------------------------------
// StatusBadge
// ---------------------------------------------------------------------------------------------

export interface StatusBadgeProps extends Omit<BadgeProps, "tone" | "children" | "onRemove" | "removeLabel"> {
  /** Raw status from the record, e.g. `order.status`. */
  status: string;
}

/**
 * `<StatusBadge status={order.status} />`: a record's status in a list row, line, card or table cell.
 * Since Dec 20 it renders plain words (StatusText), not a pill: gray, amber, red or green by the map.
 *
 * Its `variant`, `shape`, `size` and `dot` props are deprecated: accepted for old callers and ignored,
 * because a status has no pill, no dot and takes the row's own size.
 */
export const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ status, variant: _variant, shape: _shape, size: _size, dot: _dot, ...props }, ref) => (
    <StatusText ref={ref} status={status} {...props} />
  ),
);
StatusBadge.displayName = "StatusBadge";
