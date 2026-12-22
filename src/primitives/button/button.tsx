"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Spinner } from "../spinner/spinner";
import { useKitLabels } from "../../lib/labels";

/**
 * Shared by Button, IconButton and CopyButton so all stay identical in colour and state handling.
 * ERP values (Dec 20 picks): semibold words, 6px corners, presses down 1px, 40% when it cannot be pressed.
 */
export const buttonBaseClassName =
  "relative inline-flex select-none items-center justify-center whitespace-nowrap rounded-md text-sm font-semibold outline-none transition-colors duration-150 ease-ls-out focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:translate-y-px disabled:pointer-events-none disabled:opacity-40";

/** White with a thin gray border: every action that is not the main one (Cancel, Print, Export, Add line). */
const outlineClassName =
  "border border-line-strong bg-surface-card text-fg shadow-ls-1 hover:border-line-hover hover:bg-surface-2";

/**
 * The five kinds he picked: black (primary), white with a border (outline), no box (ghost), red (danger)
 * and amber (warn). Solid fills keep their colour in dark mode; their words stay light.
 */
export const buttonToneClassNames = {
  /** Black: the main action, one per screen. */
  primary: "bg-accent text-accent-fg shadow-ls-1 hover:bg-accent-hover",
  /** @deprecated The beige fill is gone. Renders as `outline`; use `outline`. */
  secondary: outlineClassName,
  /** White with a border: every other action. */
  outline: outlineClassName,
  /** No box: quiet actions (Clear, tools on a row). */
  ghost: "text-fg-2 hover:bg-surface-2 hover:text-fg",
  /** Red: the yes button that deletes, voids or cancels for good. Before the confirm, those actions are `outline`. */
  danger: "bg-danger text-fg-inverse hover:opacity-90",
  /** Amber: the yes button that goes past a warning ("Ship anyway"). */
  warn: "bg-warn text-fg-inverse hover:opacity-90",
} as const;

export type ButtonTone = keyof typeof buttonToneClassNames;

const solidVariantNames = Object.keys(buttonToneClassNames) as ButtonTone[];

/** Icon size per button size: 16px on desk, 20px on floor screens. */
export const buttonIconSizeClassName = {
  sm: "[&_svg]:size-4",
  md: "[&_svg]:size-4",
  lg: "[&_svg]:size-4",
  floor: "[&_svg]:size-5",
} as const;

export const buttonVariants = cva(cn(buttonBaseClassName, "gap-2"), {
  variants: {
    variant: {
      ...buttonToneClassNames,
      /**
       * @deprecated Links drawn as buttons follow the button kinds now; words that take you somewhere are a
       * `TextLink`. Kept rendering as the text-link look (orange words, underlined when pointed at).
       */
      link: "font-normal text-link underline-offset-2 hover:text-link-hover hover:underline active:translate-y-0",
    },
    size: {
      /** 32px: table bars, rows, cards. 36px tall under 1024px wide, for a finger. */
      sm: "px-3 text-xs",
      /** 36px: pages and pop-ups. 44px tall under 1024px wide, for a finger. */
      md: "px-4",
      /** 44px: the work order builder and dock footers. */
      lg: "px-6 text-base",
      /** 56px: floor screens and the scanner (16px words, 20px icons). */
      floor: "px-6 text-base",
    },
    fullWidth: {
      true: "w-full",
    },
  },
  // Heights live here, not on `size`, so `link` never carries one (it sits inline with text).
  compoundVariants: [
    { variant: solidVariantNames, size: "sm", className: "h-control-sm max-lg:min-h-9" },
    { variant: solidVariantNames, size: "md", className: "h-control max-lg:min-h-11" },
    { variant: solidVariantNames, size: "lg", className: "h-11" },
    { variant: solidVariantNames, size: "floor", className: "h-control-floor-lg" },
    { variant: "link", className: "h-auto px-0" },
  ],
  defaultVariants: { variant: "primary", size: "md" },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render the child element (e.g. a router `Link`) with button styling. Icons and `loading` are ignored. */
  asChild?: boolean;
  /**
   * Working: a spinner takes the icon's place, the words change to `loadingText`, the button is disabled and
   * sets `aria-busy`.
   */
  loading?: boolean;
  /** The words while `loading`, saying what is happening: "Saving…", "Voiding…". Defaults to the label. */
  loadingText?: React.ReactNode;
  /** A lucide icon. Sized automatically (16px; 20px at the floor sizes). */
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

const iconSlotClassName = "inline-flex shrink-0 items-center justify-center";

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      asChild = false,
      loading = false,
      loadingText,
      disabled,
      leadingIcon,
      trailingIcon,
      children,
      type,
      ...props
    },
    ref,
  ) => {
    const labels = useKitLabels();
    const iconSize = buttonIconSizeClassName[size ?? "md"];
    // Working is not "cannot be pressed": the busy button keeps its full colour (Dec 20 pick).
    const classes = cn(buttonVariants({ variant, size, fullWidth }), iconSize, loading && "disabled:opacity-100", className);

    if (asChild) {
      return (
        <Slot ref={ref} className={classes} aria-busy={loading || undefined} data-loading={loading || undefined} {...props}>
          {children}
        </Slot>
      );
    }

    const floor = size === "floor";

    return (
      <button
        ref={ref}
        type={type ?? "button"}
        className={classes}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        data-loading={loading || undefined}
        {...props}
      >
        {loading ? (
          <Spinner size={floor ? "floor" : "md"} label={labels.working} />
        ) : leadingIcon != null ? (
          <span aria-hidden="true" className={iconSlotClassName}>
            {leadingIcon}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-2">
          {loading && loadingText != null ? loadingText : children}
          {trailingIcon != null && !loading ? (
            <span aria-hidden="true" className={iconSlotClassName}>
              {trailingIcon}
            </span>
          ) : null}
        </span>
      </button>
    );
  },
);
Button.displayName = "Button";
