"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, Check } from "lucide-react";
import { cn } from "../../lib/cn";

/**
 * Dec 20 pick: a pale box with a thin border in the same colour and words only, no icon. Which colour follows
 * the colour rules: red for a hard stop, amber for what a person may go past (credit hold), gray for plain
 * information, green only for a passed check.
 */
export const noticeVariants = cva("flex items-start gap-3 rounded-lg border leading-snug", {
  variants: {
    tone: {
      // Dark words on the pale box (the pick's words are a dark shade of the box colour; the kit has no such
      // text token, and the tone colour itself is too light to read at 14px on its own pale fill).
      neutral: "border-neutral-line bg-neutral-soft text-fg-2",
      warn: "border-warn-line bg-warn-soft text-fg",
      danger: "border-danger-line bg-danger-soft text-fg",
      success: "border-success-line bg-success-soft text-fg",
    },
    size: {
      md: "px-3.5 py-2.5 text-sm",
      /** Floor screens and the scanner: 16px words. */
      floor: "px-4 py-3 text-base",
    },
  },
  defaultVariants: { tone: "neutral", size: "md" },
});

export type NoticeTone = NonNullable<VariantProps<typeof noticeVariants>["tone"]>;

export interface NoticeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof noticeVariants> {
  /** One button or link at the right ("Approve", "Open WO-07006"). */
  action?: React.ReactNode;
  /**
   * An icon before the words, in their color. A Notice has none by default (words only); pass one only when
   * it says something the words do not, like the lock on a step the person's role cannot take.
   */
  icon?: React.ReactNode;
}

/** A message on a page: "This invoice is void. It no longer counts toward the balance." */
export const Notice = React.forwardRef<HTMLDivElement, NoticeProps>(({ tone, size, action, icon, className, children, ...props }, ref) => (
  <div ref={ref} data-tone={tone ?? "neutral"} className={cn(noticeVariants({ tone, size }), className)} {...props}>
    {icon != null ? (
      <span
        aria-hidden="true"
        data-notice-icon=""
        className={cn("flex shrink-0", size === "floor" ? "mt-px [&>svg]:size-5" : "mt-0.5 [&>svg]:size-4")}
      >
        {icon}
      </span>
    ) : null}
    <div className="min-w-0 flex-1">{children}</div>
    {action != null ? <div className="-my-1 flex shrink-0 items-center gap-2">{action}</div> : null}
  </div>
));
Notice.displayName = "Notice";

export interface NoticeLineProps extends React.HTMLAttributes<HTMLParagraphElement> {
  /** `floor`: 16px words, 20px triangle. */
  size?: "md" | "floor";
}

/**
 * One amber line with a warning triangle, no box: something a person may go past, right where it applies
 * (mostly the work order builder: "Coil M410074 is 200 lbs short of the order").
 */
export const NoticeLine = React.forwardRef<HTMLParagraphElement, NoticeLineProps>(({ size = "md", className, children, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "flex items-start gap-1.5 text-warn",
      size === "floor" ? "text-base [&>svg]:mt-0.5 [&>svg]:size-5" : "text-xs [&>svg]:mt-px [&>svg]:size-3.5",
      className,
    )}
    {...props}
  >
    <AlertTriangle aria-hidden="true" className="shrink-0" />
    <span>{children}</span>
  </p>
));
NoticeLine.displayName = "NoticeLine";

export interface ResultLineProps extends React.HTMLAttributes<HTMLParagraphElement> {
  /** `failed`: a red line in the same place, with no icon. */
  failed?: boolean;
  /** `floor`: 16px words. */
  size?: "md" | "floor";
}

/**
 * Dec 20 pick: what an action did, written beside the button that did it, since there are no success
 * pop-ups. "✓ Route saved" in green; a failure is a red line in the same place. Use it for results the page
 * does not already show (an e-mail sent, a report sent).
 */
export const ResultLine = React.forwardRef<HTMLParagraphElement, ResultLineProps>(
  ({ failed = false, size = "md", className, children, ...props }, ref) => (
    <p
      ref={ref}
      role={failed ? "alert" : "status"}
      data-failed={failed ? "" : undefined}
      className={cn(
        "inline-flex items-center gap-1.5",
        failed ? "text-danger" : "text-success",
        size === "floor" ? "text-base [&>svg]:size-5" : "text-sm [&>svg]:size-4",
        className,
      )}
      {...props}
    >
      {failed ? null : <Check aria-hidden="true" className="shrink-0" />}
      <span>{children}</span>
    </p>
  ),
);
ResultLine.displayName = "ResultLine";
