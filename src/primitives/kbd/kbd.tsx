"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";

/** A small gray key, as at the right of the top-bar search. */
export const kbdVariants = cva(
  "inline-flex h-5 min-w-5 select-none items-center justify-center whitespace-nowrap rounded-md border border-line bg-surface-2 px-1.5 font-sans text-2xs font-medium leading-none tabular-nums text-fg-3",
);

export type KbdProps = React.HTMLAttributes<HTMLElement>;

/** One key or chord, e.g. `⌘K`, `Esc`, `↵`. For a shortcut that differs by platform, use `KbdShortcut`. */
export const Kbd = React.forwardRef<HTMLElement, KbdProps>(({ className, ...props }, ref) => (
  <kbd ref={ref} className={cn(kbdVariants(), className)} {...props} />
));
Kbd.displayName = "Kbd";

export type KbdGroupProps = React.HTMLAttributes<HTMLSpanElement>;

/** A sequence of keys pressed one after another: `<KbdGroup><Kbd>G</Kbd><Kbd>O</Kbd></KbdGroup>`. */
export const KbdGroup = React.forwardRef<HTMLSpanElement, KbdGroupProps>(({ className, ...props }, ref) => (
  <span ref={ref} className={cn("inline-flex items-center gap-1", className)} {...props} />
));
KbdGroup.displayName = "KbdGroup";

// ---------------------------------------------------------------------------------------------
// KbdShortcut
// ---------------------------------------------------------------------------------------------

export type KbdPlatform = "mac" | "other";

const MAC_KEYS: Record<string, string> = { mod: "⌘", cmd: "⌘", ctrl: "⌃", shift: "⇧", alt: "⌥", option: "⌥", enter: "↵", return: "↵", esc: "Esc", escape: "Esc" };
const OTHER_KEYS: Record<string, string> = { mod: "Ctrl", cmd: "Ctrl", ctrl: "Ctrl", shift: "Shift", alt: "Alt", option: "Alt", enter: "↵", return: "↵", esc: "Esc", escape: "Esc" };

/** `"mod+k"` → `"⌘K"` on a Mac, `"Ctrl K"` on Windows. */
export function formatShortcut(keys: string, platform: KbdPlatform): string {
  const map = platform === "mac" ? MAC_KEYS : OTHER_KEYS;
  const parts = keys
    .split("+")
    .map((k) => k.trim())
    .filter(Boolean)
    .map((k) => map[k.toLowerCase()] ?? (k.length === 1 ? k.toUpperCase() : k));
  return parts.join(platform === "mac" ? "" : " ");
}

/** Best guess from the browser; "mac" on the server and before mount. */
export function detectPlatform(): KbdPlatform {
  if (typeof navigator === "undefined") return "mac";
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const name = nav.userAgentData?.platform || nav.platform || nav.userAgent || "";
  return /mac|iphone|ipad|ipod/i.test(name) ? "mac" : "other";
}

export interface KbdShortcutProps extends Omit<KbdProps, "children"> {
  /** Keys joined by "+", with `mod` for ⌘ on a Mac and Ctrl elsewhere: `"mod+k"`. */
  keys: string;
  /** Force one platform (tests, the catalog). Detected from the browser otherwise. */
  platform?: KbdPlatform;
}

/** A shortcut in the person's own keys: `<KbdShortcut keys="mod+k" />` reads ⌘K on a Mac and Ctrl K on Windows. */
export const KbdShortcut = React.forwardRef<HTMLElement, KbdShortcutProps>(({ keys, platform, ...props }, ref) => {
  // Detected after mount so server and first client render agree.
  const [detected, setDetected] = React.useState<KbdPlatform>("mac");
  React.useEffect(() => {
    if (!platform) setDetected(detectPlatform());
  }, [platform]);
  return (
    <Kbd ref={ref} {...props}>
      {formatShortcut(keys, platform ?? detected)}
    </Kbd>
  );
});
KbdShortcut.displayName = "KbdShortcut";
