"use client";

import { cva, type VariantProps } from "class-variance-authority";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "../../lib/cn";
import { useFieldContext, useFieldControl } from "../field/field";
import { controlStateClasses } from "../input/input";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Two heights (ERP picks, Dec 20): `notes` is the 80px box for a reason, a line note, customer and
 * order notes; `message` is the 160px box for e-mails and messages. `floor` is the notes box with
 * 16px text. Every size grows with its content up to `maxRows`.
 */
export const textareaVariants = cva(
  "block w-full rounded-md border border-line-strong bg-surface-card px-3 py-2 text-fg placeholder:text-fg-3 transition-colors duration-150 hover:border-line-hover",
  {
    variants: {
      size: {
        notes: "min-h-20 text-base leading-5 md:text-sm",
        message: "min-h-40 text-base leading-5 md:text-sm",
        floor: "min-h-24 py-2.5 text-base leading-6",
      },
    },
    defaultVariants: { size: "notes" },
  },
);

type TextareaSize = NonNullable<VariantProps<typeof textareaVariants>["size"]>;

const DEFAULT_MIN_ROWS: Record<TextareaSize, number> = { notes: 3, message: 7, floor: 3 };

export interface TextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size">,
    VariantProps<typeof textareaVariants> {
  /** Height floor, in text rows. Defaults to the size's own height. */
  minRows?: number;
  /** Height cap, in text rows; the textarea scrolls past it. */
  maxRows?: number;
  /** Allow the manual resize handle. Off by default — the textarea grows on its own. */
  resize?: boolean;
  /**
   * A soft length limit. Near it (80%) a small gray count shows under the box; past it the count turns
   * red. Unlike `maxLength` it never stops the typing.
   */
  limit?: number;
}

const px = (value: string, fallback: number) => {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Grows with its content between `minRows` and `maxRows`. Browsers that support `field-sizing: content`
 * get it for free; the measurement effect below is the fallback and also enforces the cap everywhere.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { className, size: sizeProp, minRows: minRowsProp, maxRows = 10, resize = false, limit, onChange, value, defaultValue, ...props },
    ref,
  ) => {
    const inner = useRef<HTMLTextAreaElement>(null);
    useImperativeHandle(ref, () => inner.current as HTMLTextAreaElement);
    const aria = useFieldControl(props);
    const field = useFieldContext();
    const size: TextareaSize = sizeProp ?? (field?.size === "floor" ? "floor" : "notes");
    const minRows = minRowsProp ?? DEFAULT_MIN_ROWS[size];
    const [length, setLength] = useState(() => String(value ?? defaultValue ?? "").length);

    const fit = useCallback(() => {
      const el = inner.current;
      if (!el) return;
      const cs = window.getComputedStyle(el);
      // jsdom and "normal" line-height both fall back to the text-sm leading (20px).
      const line = px(cs.lineHeight, 20);
      const padding = px(cs.paddingTop, 8) + px(cs.paddingBottom, 8);
      const border = px(cs.borderTopWidth, 1) + px(cs.borderBottomWidth, 1);
      const min = line * minRows + padding + border;
      const max = line * maxRows + padding + border;
      el.style.height = "0px";
      const content = el.scrollHeight + border;
      const next = Math.min(Math.max(content, min), max);
      el.style.height = `${next}px`;
      el.style.overflowY = content > max ? "auto" : "hidden";
    }, [minRows, maxRows]);

    useIsoLayoutEffect(() => {
      fit();
    }, [fit, value, defaultValue]);

    useEffect(() => {
      if (value !== undefined) setLength(String(value).length);
    }, [value]);

    useEffect(() => {
      const el = inner.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(() => fit());
      ro.observe(el);
      return () => ro.disconnect();
    }, [fit]);

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(e);
      if (value === undefined) {
        setLength(e.target.value.length);
        fit();
      }
    };

    const box = (
      <textarea
        ref={inner}
        rows={minRows}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        data-size={size}
        className={cn(
          textareaVariants({ size }),
          controlStateClasses,
          resize ? "resize-y" : "resize-none",
          "[field-sizing:content]",
          className,
        )}
        {...props}
        {...aria}
      />
    );

    if (limit == null) return box;

    const near = length >= Math.floor(limit * 0.8);
    const over = length > limit;
    return (
      <div className="flex w-full flex-col gap-1">
        {box}
        {near && (
          <span
            data-over={over || undefined}
            className={cn("self-end text-xs leading-4 tabular-nums", over ? "text-danger" : "text-fg-3")}
          >
            {length}/{limit}
          </span>
        )}
      </div>
    );
  },
);
Textarea.displayName = "Textarea";
