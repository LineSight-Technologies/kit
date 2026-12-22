"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Mic, Square } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { Spinner } from "../spinner/spinner";
import { useKitLabels } from "../../lib/labels";

/**
 * Speaking into a field (ERP picks, Dec 20): a small round mic button beside a notes box that turns
 * orange while it records. The speech service lives in the app; this is only the button.
 */
export const dictationButtonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center rounded-full transition-colors duration-150",
    "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
    "disabled:pointer-events-none disabled:opacity-30",
  ],
  {
    variants: {
      state: {
        idle: "text-fg-2 hover:bg-surface-3",
        recording: "bg-focus/10 text-link",
        working: "text-fg-3",
      },
      size: {
        md: "size-8 [&_svg]:size-4",
        floor: "size-12 [&_svg]:size-5",
      },
    },
    defaultVariants: { state: "idle", size: "md" },
  },
);

export interface DictationButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">,
    VariantProps<typeof dictationButtonVariants> {
  /** What the mic fills in, as its accessible name: "Dictate your request". */
  label: string;
  /** The accessible name while recording. */
  stopLabel?: string;
}

export const DictationButton = forwardRef<HTMLButtonElement, DictationButtonProps>(
  ({ className, state, size, label, stopLabel, onMouseDown, disabled, ...props }, ref) => {
    const labels = useKitLabels();
    const recording = state === "recording";
    const working = state === "working";
    return (
      <button
        ref={ref}
        type="button"
        aria-label={recording ? (stopLabel ?? labels.stopDictation) : label}
        aria-pressed={recording}
        disabled={disabled || working}
        // Keep focus (and the caret) in the text box.
        onMouseDown={(e) => {
          e.preventDefault();
          onMouseDown?.(e);
        }}
        className={cn(dictationButtonVariants({ state, size }), className)}
        {...props}
      >
        {recording ? (
          <Square fill="currentColor" />
        ) : working ? (
          <Spinner size="sm" label={labels.working} />
        ) : (
          <Mic />
        )}
      </button>
    );
  },
);
DictationButton.displayName = "DictationButton";
