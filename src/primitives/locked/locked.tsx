"use client";

import * as React from "react";
import { Lock } from "lucide-react";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";
import { defaultKitLabels, useKitLabels } from "../../lib/labels";

/**
 * The sentence a locked control gives, in English: "You don't have access to: approve bills". Inside a
 * component, `useKitLabels().noAccess(action)` gives it in the app's language.
 */
export function lockedReason(action: string): string {
  return defaultKitLabels.noAccess(action);
}

export interface LockedProps {
  /** What the control does, in the words after "You don't have access to:", e.g. "approve bills". */
  action: string;
  /** Locked when true (the default), so `locked={cannot("bills.approve")}` leaves the control alone when allowed. */
  locked?: boolean;
  /**
   * default (desk): the control stays in place, faded; pointing at it or tabbing to it shows a small black
   * lock and the sentence. floor: floor screens and the scanner cannot point without a tap, so the lock and
   * the sentence are always written on a line under the faded control.
   */
  size?: "default" | "floor";
  /** Stretch to the full width, for full-width buttons. */
  block?: boolean;
  className?: string;
  /** The control. On the desk it must be one element (it is disabled and made inert); on the floor, anything. */
  children: React.ReactNode;
}

/**
 * A control your role can't use: shown, but locked, so the screen reads the same for everyone and nobody
 * wonders where a button went. The server refuses the action regardless; this saves a round trip.
 *
 *   <Locked action="approve bills" locked={cannot("bills.approve")}><Button>Approve bill</Button></Locked>
 */
export const Locked = React.forwardRef<HTMLElement, LockedProps>(
  ({ action, locked = true, size = "default", block = false, className, children }, ref) => {
    const labels = useKitLabels();
    if (!locked) return <>{children}</>;
    const reason = labels.noAccess(action);

    if (size === "floor") {
      return (
        <div ref={ref as React.Ref<HTMLDivElement>} data-locked="" className={cn("flex flex-col gap-2.5", className)}>
          {/* A disabled fieldset covers every button inside it at once, so one added later is locked too. */}
          <fieldset disabled aria-disabled="true" className="m-0 min-w-0 border-0 p-0">
            {children}
          </fieldset>
          <p className="flex items-start gap-2 text-sm text-fg-3">
            <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{reason}</span>
          </p>
        </div>
      );
    }

    const inert = React.isValidElement(children)
      ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
          disabled: true,
          "aria-disabled": true,
          tabIndex: -1,
          onClick: undefined,
        })
      : children;

    return (
      <Tooltip
        content={
          <span className="flex items-start gap-2">
            <Lock aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            <span>{reason}</span>
          </span>
        }
      >
        <span
          ref={ref as React.Ref<HTMLSpanElement>}
          tabIndex={0}
          data-locked=""
          aria-label={reason}
          className={cn(
            "group/locked relative cursor-not-allowed rounded-md outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            block ? "flex w-full" : "inline-flex",
            className,
          )}
        >
          {/* Clicks never reach the control, even a link styled as a button. */}
          <span className={cn("pointer-events-none", block ? "flex w-full [&>*]:w-full" : "inline-flex")}>{inert}</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-1.5 -top-1.5 hidden size-4 items-center justify-center rounded-full bg-accent text-accent-fg shadow-ls-1 group-hover/locked:flex group-focus/locked:flex"
          >
            <Lock className="size-2.5" />
          </span>
        </span>
      </Tooltip>
    );
  },
);
Locked.displayName = "Locked";
