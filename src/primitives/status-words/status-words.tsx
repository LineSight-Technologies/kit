"use client";

import * as React from "react";
import { AlertTriangle, Ban, Check, Users, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { toneText } from "../../lib/tone";
import { useKitLabels } from "../../lib/labels";

/*
 * Status words (Dec 20 picks). His rule, Nov 17: "use chips and badges very sparsely. i hate them".
 * A state reads as words: gray for a plain fact, amber when someone may approve or go past it,
 * red for a hard stop, green only for a check that passed. Icons only where the words alone could be
 * missed by someone who cannot tell the colors apart: one icon per color.
 */

// ---------------------------------------------------------------------------------------------
// StateIcon
// ---------------------------------------------------------------------------------------------

/** The three colors that carry meaning. Blue (info) means nothing any more, so it has no icon. */
export type StateTone = "success" | "warn" | "danger";

const stateIcon = { success: Check, warn: AlertTriangle, danger: Ban } as const;

export interface StateIconProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  tone: StateTone;
  /** Accessible name. Without it the icon is hidden from assistive tech (the words beside it say it). */
  label?: string;
}

/** One icon per color: green tick for a passed check, amber triangle for look at this, red no-entry for a hard stop. */
export const StateIcon = React.forwardRef<SVGSVGElement, StateIconProps>(({ tone, label, className, ...props }, ref) => {
  const Icon = stateIcon[tone];
  return (
    <Icon
      ref={ref}
      data-tone={tone}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      className={cn("size-3.5 shrink-0", toneText[tone], className)}
      {...props}
    />
  );
});
StateIcon.displayName = "StateIcon";

// ---------------------------------------------------------------------------------------------
// CheckResult
// ---------------------------------------------------------------------------------------------

export type CheckOutcome = "pass" | "warn" | "fail";

const checkIcon = { pass: Check, warn: AlertTriangle, fail: X } as const;
const checkTone = { pass: "success", warn: "warn", fail: "danger" } as const;

export interface CheckResultProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** pass: it fits / the check passed. warn: it doesn't match, but you may still choose it. fail: it fails and blocks the work. */
  result: CheckOutcome;
}

/**
 * Whether a coil fits, or a check passed: colored words with a tick, a triangle or an ×. No chip.
 * `<CheckResult result="pass">Fits the order</CheckResult>`. Also books balanced, credit OK, customer matched.
 */
export const CheckResult = React.forwardRef<HTMLSpanElement, CheckResultProps>(({ result, className, children, ...props }, ref) => {
  const Icon = checkIcon[result];
  return (
    <span
      ref={ref}
      data-result={result}
      className={cn("inline-flex items-center gap-1 whitespace-nowrap font-medium", toneText[checkTone[result]], className)}
      {...props}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {children}
    </span>
  );
});
CheckResult.displayName = "CheckResult";

// ---------------------------------------------------------------------------------------------
// ProgressText
// ---------------------------------------------------------------------------------------------

export interface ProgressTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  done: number;
  total: number;
  /** Words after the numbers: "coils" → "2 of 5 coils". */
  unit?: string;
}

/**
 * How far along something is: "2 of 5 coils". Green when every one is in, amber while some are missing.
 * Never a bar. With nothing to count (total 0) the words stay gray.
 */
export const ProgressText = React.forwardRef<HTMLSpanElement, ProgressTextProps>(({ done, total, unit, className, ...props }, ref) => {
  const labels = useKitLabels();
  const state = total <= 0 ? "none" : done >= total ? "complete" : "short";
  return (
    <span
      ref={ref}
      data-progress={state}
      className={cn(
        "whitespace-nowrap tabular-nums",
        state === "none" ? "text-fg-2" : cn("font-medium", toneText[state === "complete" ? "success" : "warn"]),
        className,
      )}
      {...props}
    >
      {labels.progress(done, total, unit)}
    </span>
  );
});
ProgressText.displayName = "ProgressText";

// ---------------------------------------------------------------------------------------------
// FactList
// ---------------------------------------------------------------------------------------------

export type FactListProps = React.HTMLAttributes<HTMLSpanElement>;

/**
 * Facts about a record as gray words with dots between them: "Credit hold · PVC clear".
 * Plain strings read gray; pass a `StatusText tone="warn"` for a fact someone may need to act on.
 * Empty children are skipped, so `{job.pulled ? "Pulled" : null}` needs no extra check.
 */
export const FactList = React.forwardRef<HTMLSpanElement, FactListProps>(({ className, children, ...props }, ref) => {
  // Children.toArray already drops null, undefined and booleans; skip empty strings too.
  const items = React.Children.toArray(children).filter((c) => c !== "");
  return (
    <span ref={ref} className={cn("inline-flex flex-wrap items-center gap-x-1.5 text-fg-2", className)} {...props}>
      {items.map((item, i) => (
        <React.Fragment key={i}>
          {i > 0 ? (
            <span aria-hidden="true" className="text-fg-3">
              ·
            </span>
          ) : null}
          <span className="whitespace-nowrap">{item}</span>
        </React.Fragment>
      ))}
    </span>
  );
});
FactList.displayName = "FactList";

// ---------------------------------------------------------------------------------------------
// RefMarker
// ---------------------------------------------------------------------------------------------

export interface RefMarkerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The other number: a customer's or mill's reference, an old tag number. */
  value: React.ReactNode;
  /** Word before the number. */
  label?: string;
}

/**
 * Another number for the same thing, as gray words after LineSight's number: `SO 10234 · Ref 533`.
 * Takes the size of the text around it, so it also sits after a page title.
 */
export const RefMarker = React.forwardRef<HTMLSpanElement, RefMarkerProps>(({ value, label: labelProp, className, ...props }, ref) => {
  const labels = useKitLabels();
  const label = labelProp ?? labels.ref;
  return (
    <span ref={ref} className={cn("whitespace-nowrap font-normal text-fg-3", className)} {...props}>
      {"· "}
      {label ? `${label} ` : null}
      {value}
    </span>
  );
});
RefMarker.displayName = "RefMarker";

// ---------------------------------------------------------------------------------------------
// PresenceText
// ---------------------------------------------------------------------------------------------

export interface PresenceTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Who else has it open. */
  name?: string;
  /** Whole minutes since they opened it. Under a minute still reads "1 min". */
  minutes?: number;
  /** It is open in your own screen: reads "you", in gray. */
  mine?: boolean;
}

/**
 * Who else has this open: "Sam has this open · 4 min" in amber words with a people icon; your own reads
 * "you" in gray. A flag, not a lock. (He wants this whole idea redesigned later; this is today's look.)
 */
export const PresenceText = React.forwardRef<HTMLSpanElement, PresenceTextProps>(
  ({ name, minutes = 1, mine = false, className, title, ...props }, ref) => {
    const labels = useKitLabels();
    if (mine) {
      return (
        <span ref={ref} data-presence="mine" className={cn("whitespace-nowrap text-xs font-medium text-fg-3", className)} title={title} {...props}>
          {labels.you}
        </span>
      );
    }
    const time = labels.minutes(Math.max(1, Math.floor(minutes)));
    const words = labels.hasThisOpen(name ?? labels.someone);
    return (
      <span
        ref={ref}
        data-presence="other"
        title={title ?? `${words} · ${time}`}
        className={cn("inline-flex min-w-0 max-w-[15rem] items-center gap-1 whitespace-nowrap text-xs font-semibold", toneText.warn, className)}
        {...props}
      >
        <Users aria-hidden="true" className="size-3.5 shrink-0" />
        {/* In a narrow column the name gives way first; "· 4 min" always shows. */}
        <span className="min-w-0 truncate">{words}</span>
        <span className="shrink-0">{`· ${time}`}</span>
      </span>
    );
  },
);
PresenceText.displayName = "PresenceText";
