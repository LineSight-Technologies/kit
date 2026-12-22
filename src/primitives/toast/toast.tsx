"use client";

import * as React from "react";
import { Toaster as SonnerToaster, toast, type ToasterProps as SonnerToasterProps } from "sonner";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

export type ToasterProps = SonnerToasterProps;

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

/** Phones get the message at the top, where it is not under a thumb or the bottom tab bar. */
function usePhone() {
  const [phone, setPhone] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  return phone;
}

/**
 * Mount once, in the app shell. Dec 20 rule: no success pop-ups (the page shows what an action did, with a
 * `ResultLine` or the changed record). Errors stay: one at a time, a solid red box at the bottom right (top
 * on phones), with an X.
 */
function Toaster({ toastOptions, className, style, position, ...props }: ToasterProps) {
  const phone = usePhone();
  const labels = useKitLabels();
  return (
    <SonnerToaster
      position={position ?? (phone ? "top-center" : "bottom-right")}
      richColors={false}
      closeButton
      gap={8}
      offset={16}
      visibleToasts={1}
      className={cn("font-sans", className)}
      style={{ zIndex: "var(--ls-z-toast)", ...style } as React.CSSProperties}
      icons={{ close: <X className="size-4" aria-hidden="true" /> }}
      containerAriaLabel={labels.notifications}
      toastOptions={{
        duration: 6000,
        unstyled: true,
        closeButtonAriaLabel: labels.close,
        ...toastOptions,
        classNames: {
          toast: "relative flex w-[420px] max-w-[calc(100vw-2rem)] items-center gap-3 rounded-md p-6 pr-8 text-sm shadow-ls-3",
          // An error: the solid red box, white words, no icon.
          error: "bg-danger text-fg-inverse [&_[data-icon]]:hidden",
          // Anything else that still reaches the Toaster (sonner's own `toast()` called directly): the white card.
          default: "border border-line bg-surface-card text-fg",
          success: "border border-line bg-surface-card text-fg",
          info: "border border-line bg-surface-card text-fg",
          warning: "border border-line bg-surface-card text-fg",
          loading: "border border-line bg-surface-card text-fg",
          icon: "flex size-4 shrink-0 items-center justify-center",
          content: "flex min-w-0 flex-1 flex-col gap-0.5",
          title: "font-semibold",
          description: "opacity-90",
          actionButton: cn(
            "ml-2 inline-flex h-control-sm shrink-0 items-center rounded-md border border-line-strong bg-surface-card px-3 text-xs font-semibold text-fg transition-colors duration-150 hover:bg-surface-2",
            focusRing,
          ),
          cancelButton: cn(
            "ml-2 inline-flex h-control-sm shrink-0 items-center rounded-md px-3 text-xs font-semibold opacity-90 transition-opacity duration-150 hover:opacity-100",
            focusRing,
          ),
          closeButton: cn(
            "absolute right-2 top-2 inline-flex size-6 items-center justify-center rounded-md opacity-70 transition-opacity duration-150 hover:opacity-100",
            focusRing,
          ),
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
}
Toaster.displayName = "Toaster";

export interface NotifyOptions {
  /** A second line under the message: what to do about it ("Load 12 has no ship-to address."). */
  description?: string;
  /** One action, e.g. Retry. */
  action?: { label: string; onClick: () => void };
  /** Stable id to update a previous toast in place. */
  id?: string | number;
  duration?: number;
}

function toSonner(opts?: NotifyOptions) {
  if (!opts) return undefined;
  const { action, ...rest } = opts;
  return { ...rest, action: action ? { label: action.label, onClick: action.onClick } : undefined };
}

export interface NotifyPromiseMessages<T> {
  /** @deprecated Not shown: a busy button shows its own spinner and words. */
  loading?: string;
  /** @deprecated Not shown: the page shows what the action did. */
  success?: string | ((value: T) => string);
  error: string | ((error: unknown) => string);
}

/** A dropped (non-error) call: returns an empty id, so callers that keep the id still work. */
type DroppedNotify = (message: string, opts?: NotifyOptions) => string | number;
const dropped: DroppedNotify = () => "";

/**
 * Typed wrapper over sonner. Dec 20 rule: only `error` shows anything. The other calls are kept so existing
 * screens compile, and do nothing (as the ERP's toast() already drops every non-destructive message).
 */
export const notify = {
  /** Shows the solid red box. Name the problem in `message`, the fix in `description`. */
  error: (message: string, opts?: NotifyOptions) => toast.error(message, toSonner(opts)),
  /** @deprecated No success pop-ups: show the result on the page (`ResultLine`, the changed record). Does nothing. */
  success: dropped,
  /** @deprecated Information belongs on the page (a `Notice`). Does nothing. */
  info: dropped,
  /** @deprecated A warning a person may go past is an amber `Notice` or `NoticeLine` on the page. Does nothing. */
  warning: dropped,
  /** @deprecated A busy button shows its own spinner and "Saving…" (`Button loading loadingText`). Does nothing. */
  loading: dropped,
  /** Shows the error box if the promise rejects; returns the same promise. Loading and success are not shown. */
  promise: <T,>(promise: Promise<T>, messages: NotifyPromiseMessages<T>): Promise<T> => {
    promise.then(undefined, (e: unknown) => {
      toast.error(typeof messages.error === "function" ? messages.error(e) : messages.error);
    });
    return promise;
  },
  dismiss: (id?: string | number) => toast.dismiss(id),
};

export { Toaster, toast };
