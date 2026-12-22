"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

/** Either side keeps at least this share of the width. */
const MIN = 20;
const MAX = 80;
const clamp = (n: number) => Math.max(MIN, Math.min(MAX, Math.round(n * 10) / 10));

function readSaved(key: string | undefined, fallback: number): number {
  if (!key) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const value = raw === null ? NaN : Number(raw);
    return value >= MIN && value <= MAX ? value : fallback;
  } catch {
    return fallback;
  }
}

export interface SplitPaneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  left: React.ReactNode;
  right: React.ReactNode;
  /** Names the grip for a screen reader: "Resize the lists". */
  label: string;
  /** Remembers the split in localStorage under this key. */
  storageKey?: string;
  /** Left side's share of the width, 20 to 80. */
  defaultSplit?: number;
}

/**
 * Two lists side by side with a grip between them (Plan Runs). Drag the grip to give one more room,
 * double-click for half each; arrow keys move it 2% (Shift 10%), Home and End go to the ends, Enter halves.
 * Below 768px the lists stack.
 */
export const SplitPane = React.forwardRef<HTMLDivElement, SplitPaneProps>(
  ({ left, right, label, storageKey, defaultSplit = 50, className, style, ...props }, ref) => {
    const box = React.useRef<HTMLDivElement | null>(null);
    const labels = useKitLabels();
    const [at, setAt] = React.useState(() => clamp(defaultSplit));
    const drag = React.useRef<{ id: number; offset: number; frame: number; start: number } | null>(null);

    React.useEffect(() => {
      if (storageKey) setAt(readSaved(storageKey, clamp(defaultSplit)));
    }, [storageKey, defaultSplit]);

    const save = (next: number) => {
      setAt(next);
      if (!storageKey) return;
      try {
        window.localStorage.setItem(storageKey, String(next));
      } catch {
        // Still moves with storage disabled.
      }
    };
    const shareAt = (x: number, offset: number) => {
      const r = box.current!.getBoundingClientRect();
      return r.width > 0 ? clamp(((x - offset - r.left) / r.width) * 100) : at;
    };
    const finish = (e: React.PointerEvent<HTMLDivElement>, cancel = false) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      cancelAnimationFrame(d.frame);
      if (cancel) setAt(d.start);
      else save(shareAt(e.clientX, d.offset));
    };

    const setRefs = (el: HTMLDivElement | null) => {
      box.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    };

    return (
      <div
        ref={setRefs}
        data-split={at}
        style={{ ...style, ["--split" as string]: String(at) }}
        className={cn(
          "grid grid-cols-1 items-start gap-6 md:gap-0 md:[grid-template-columns:calc((100%-1.5rem)*var(--split,50)/100)_1.5rem_minmax(0,1fr)]",
          className,
        )}
        {...props}
      >
        <div className="min-w-0">{left}</div>
        <div
          role="separator"
          aria-label={label}
          aria-orientation="vertical"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={Math.round(at)}
          title={labels.resizeHint}
          tabIndex={0}
          className="group relative hidden h-full cursor-col-resize touch-none select-none outline-none md:block"
          onPointerDown={(e) => {
            if (e.button !== 0 || drag.current || !box.current) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture?.(e.pointerId);
            const r = box.current.getBoundingClientRect();
            drag.current = { id: e.pointerId, offset: e.clientX - r.left - (r.width * at) / 100, frame: 0, start: at };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || d.id !== e.pointerId) return;
            cancelAnimationFrame(d.frame);
            const next = shareAt(e.clientX, d.offset);
            d.frame = requestAnimationFrame(() => setAt(next));
          }}
          onPointerUp={(e) => finish(e)}
          onLostPointerCapture={(e) => finish(e, true)}
          onPointerCancel={(e) => finish(e, true)}
          onDoubleClick={() => save(50)}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 10 : 2;
            if (e.key === "ArrowLeft") save(clamp(at - step));
            else if (e.key === "ArrowRight") save(clamp(at + step));
            else if (e.key === "Home") save(MIN);
            else if (e.key === "End") save(MAX);
            else if (e.key === "Enter") save(50);
            else return;
            e.preventDefault();
          }}
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 group-hover:bg-[color-mix(in_srgb,var(--ls-focus)_60%,transparent)] group-focus-visible:bg-focus group-active:bg-focus"
          />
          {/* In view wherever the lists are scrolled to. */}
          <span
            aria-hidden="true"
            className="sticky top-[50vh] mx-auto flex h-10 w-2.5 items-center justify-center rounded-full border border-line-strong bg-surface group-hover:border-focus group-focus-visible:border-focus"
          >
            <span className="h-5 w-0.5 rounded-full bg-fg-3 group-hover:bg-focus" />
          </span>
        </div>
        <div className="min-w-0">{right}</div>
      </div>
    );
  },
);
SplitPane.displayName = "SplitPane";
