"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../../lib/cn";
import { iconButtonVariants } from "../icon-button/icon-button";
import { useKitLabels } from "../../lib/labels";

export interface CopyButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "value" | "onCopy"> {
  /** The text put on the clipboard. */
  value: string;
  /** What is copied, for the accessible name: "Copy share link". */
  label?: string;
  /** `floor`: a 48px square. */
  size?: "md" | "floor";
  /** Called after the text is on the clipboard. */
  onCopy?: (value: string) => void;
}

/**
 * Dec 20 pick: a 36px white bordered square beside the field with only a copy icon; the icon turns into a
 * check for two seconds, so it confirms on the button itself with no success pop-up. Not for duplicating an
 * order line (a different job, a different icon).
 */
export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  ({ value, label: labelProp, size = "md", onCopy, onClick, className, type, ...props }, ref) => {
    const labels = useKitLabels();
    const label = labelProp ?? labels.copy;
    const [copied, setCopied] = React.useState(false);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    React.useEffect(() => () => clearTimeout(timer.current), []);

    const copy = async (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (e.defaultPrevented) return;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        return;
      }
      setCopied(true);
      onCopy?.(value);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    };

    return (
      <button
        ref={ref}
        type={type ?? "button"}
        aria-label={copied ? labels.copied : label}
        data-copied={copied ? "" : undefined}
        onClick={(e) => void copy(e)}
        className={cn(
          iconButtonVariants({ variant: "outline", size: size === "floor" ? "floor" : "md" }),
          size === "floor" && "size-12",
          className,
        )}
        {...props}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span aria-live="polite" className="sr-only">
          {copied ? labels.copied : ""}
        </span>
      </button>
    );
  },
);
CopyButton.displayName = "CopyButton";
