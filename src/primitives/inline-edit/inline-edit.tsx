"use client";

import { forwardRef, useId, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Input, type InputProps } from "../input/input";

export interface InlineEditProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value" | "children" | "prefix"> {
  /** What the value reads as at rest ("$42.50", "12,400 lbs"). */
  children: ReactNode;
  /** The text the box starts with when clicked ("42.50"). */
  value: string;
  /** Enter or clicking away keeps the typed text; Esc puts it back without calling this. */
  onCommit: (text: string) => void;
  /** Accessible name of the value and the box ("Price per cwt for M410074"). */
  label: string;
  /** Before the box while editing ("$"). */
  prefix?: ReactNode;
  /** After the box while editing: the unit ("/cwt"). */
  suffix?: ReactNode;
  /** Invalid values never commit. By default Enter or blur restores the saved value. */
  validate?: (text: string) => boolean;
  /** When provided, retain invalid edits to allow a correction or Escape. */
  validationMessage?: string;
  /** Numbers sit right in the box. */
  align?: "left" | "right";
  inputMode?: InputProps["inputMode"];
  /** Width of the box while editing. */
  inputClassName?: string;
}

/**
 * Editing a value where it is shown (ERP picks, Dec 20): the value has a dotted underline; a click
 * turns it into a small box. For a saved figure that may still be corrected, such as a price on an
 * invoice. Lines being typed in keep their boxes open instead.
 */
export const InlineEdit = forwardRef<HTMLButtonElement, InlineEditProps>(
  (
    {
      className,
      children,
      value,
      onCommit,
      label,
      prefix,
      suffix,
      validate,
      validationMessage,
      align = "right",
      inputMode = "decimal",
      inputClassName,
      disabled,
      onClick,
      ...props
    },
    ref,
  ) => {
    const hintId = useId();
    const [draft, setDraft] = useState<string | null>(null);

    if (draft == null) {
      return (
        <button
          ref={ref}
          type="button"
          title={label}
          aria-label={label}
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            onClick?.(e);
            if (!e.defaultPrevented) setDraft(value);
          }}
          className={cn(
            "rounded-sm px-1 tabular-nums text-fg underline decoration-dotted underline-offset-[3px]",
            "transition-colors duration-150 hover:bg-surface-2",
            "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            "disabled:pointer-events-none disabled:no-underline",
            className,
          )}
          {...props}
        >
          {children}
        </button>
      );
    }

    const bad = validate ? !validate(draft) : false;
    const commit = () => {
      if (bad && validationMessage) return;
      if (!bad && draft !== value) onCommit(draft);
      setDraft(null);
    };
    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        // Enter keeps the value; its default must not also press a button the commit may open.
        e.preventDefault();
        commit();
      }
      if (e.key === "Escape") {
        // Escape only cancels this edit. The pop-up around it leaves the key alone (`data-ls-own-escape`).
        e.preventDefault();
        e.stopPropagation();
        setDraft(null);
      }
    };

    return (
      <span className="inline-flex flex-wrap items-center gap-1" data-ls-own-escape="" onClick={(e) => e.stopPropagation()}>
        {prefix}
        <Input
          autoFocus
          size="sm"
          aria-label={label}
          aria-invalid={bad || undefined}
          aria-describedby={bad && validationMessage ? hintId : undefined}
          inputMode={inputMode}
          align={align}
          value={draft}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={onKeyDown}
          className={cn("w-24 px-1.5", inputClassName)}
        />
        {suffix != null && <span className="text-xs text-fg-3">{suffix}</span>}
        {bad && validationMessage && (
          <span id={hintId} role="alert" className="basis-full text-xs text-danger">
            {validationMessage}
          </span>
        )}
      </span>
    );
  },
);
InlineEdit.displayName = "InlineEdit";
