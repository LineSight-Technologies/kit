"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { TONES, toneSoft, toneSolid, toneText, type Tone } from "../../lib/tone";
import { StateIcon, type StateTone } from "../status-words/status-words";
import { useKitLabels } from "../../lib/labels";

/*
 * Dec 20 picks. A status is words, not a pill (his rule, Nov 17: "use chips and badges very sparsely.
 * i hate them"). Badge stays for the few chips left: a filter that is on or a record attached to a chat
 * (the gray pill), and, through HotTag / TollTag / DeltaChip, the HOT and TOLL tags and a money difference.
 */

/** Outline look: hairline in the tone color, no fill. Neutral uses the strong line so it reads on paper. */
const toneOutline: Record<Tone, string> = Object.fromEntries(
  TONES.map((t) => [t, t === "neutral" ? "border-line-strong text-fg-2" : cn("border-current", toneText[t])]),
) as Record<Tone, string>;

/** Soft look. Neutral is the picked gray pill: beige fill, beige hairline, gray words in the normal weight. */
const toneSoftBadge: Record<Tone, string> = { ...toneSoft, neutral: "border border-line bg-surface-2 font-normal text-fg-2" };

const toneMaps = { soft: toneSoftBadge, solid: toneSolid, outline: toneOutline } as const;
type BadgeVariant = keyof typeof toneMaps;

const emptyTones = Object.fromEntries(TONES.map((t) => [t, ""])) as Record<Tone, string>;

export const badgeVariants = cva(
  "inline-flex shrink-0 select-none items-center whitespace-nowrap font-medium leading-none tabular-nums",
  {
    variants: {
      variant: { soft: "", solid: "", outline: "border bg-transparent" } satisfies Record<BadgeVariant, string>,
      tone: emptyTones,
      /** pill: a filter or an attached record. tag: a small square-cornered tag (HOT, TOLL, a money difference). */
      shape: { pill: "rounded-full", tag: "rounded-sm" },
      size: {
        sm: "h-5 gap-1 px-1.5 text-2xs",
        md: "h-6 gap-1.5 px-2.5 text-xs",
        /** Floor screens: 14px words, as the job flags on Run Jobs. */
        floor: "h-7 gap-1.5 px-2.5 text-sm",
      },
    },
    compoundVariants: [
      ...(Object.keys(toneMaps) as BadgeVariant[]).flatMap((variant) =>
        TONES.map((tone) => ({ variant, tone, className: toneMaps[variant][tone] })),
      ),
      { shape: "tag", size: "md", className: "px-1.5" },
      { shape: "tag", size: "floor", className: "px-2" },
    ],
    defaultVariants: { variant: "soft", tone: "neutral", shape: "pill", size: "md" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  /** Leading dot in the text color. Ignored with `asChild` (Slot takes one child). */
  dot?: boolean;
  /** Render the child element (e.g. a link) with badge styling. */
  asChild?: boolean;
  /** Adds an × at the end that calls this: a filter that is on, a record attached to a Lincoln chat. Ignored with `asChild`. */
  onRemove?: () => void;
  /** Accessible name of the ×. Defaults to "Remove". */
  removeLabel?: string;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, tone, shape, size, dot = false, asChild = false, onRemove, removeLabel, children, ...props }, ref) => {
    const labels = useKitLabels();
    const classes = cn(badgeVariants({ variant, tone, shape, size }), onRemove && !asChild && "pr-1.5", className);
    if (asChild) {
      return (
        <Slot ref={ref} className={classes} {...props}>
          {children}
        </Slot>
      );
    }
    return (
      <span ref={ref} className={classes} {...props}>
        {dot ? <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" /> : null}
        {children}
        {onRemove ? (
          <button
            type="button"
            aria-label={removeLabel ?? labels.remove}
            onClick={onRemove}
            className="inline-flex shrink-0 items-center justify-center rounded-full p-0.5 text-fg-3 outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus"
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        ) : null}
      </span>
    );
  },
);
Badge.displayName = "Badge";

// ---------------------------------------------------------------------------------------------
// Status registry
// ---------------------------------------------------------------------------------------------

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
