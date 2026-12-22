"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { buttonBaseClassName, buttonToneClassNames } from "../button/button";
import { Spinner } from "../spinner/spinner";
import { Tooltip, type TooltipProps } from "../tooltip/tooltip";
import { useKitLabels } from "../../lib/labels";

/**
 * Dec 20 pick: a 16px gray icon in a 32px square with no border; a light beige square shows when pointed
 * at. Floor screens and the scanner put the same icon in a 44px square with a 20px icon.
 */
export const iconButtonVariants = cva(cn(buttonBaseClassName, "shrink-0 [&_svg]:size-4"), {
  variants: {
    variant: {
      ...buttonToneClassNames,
      /** The trash can that removes a line: gray, red only on the line you point at. */
      remove: "text-fg-3 hover:bg-surface-2 hover:text-danger",
    },
    size: {
      sm: "size-8",
      md: "size-9",
      lg: "size-10",
      /** 44px square, 20px icon: floor screens and the scanner. */
      floor: "size-11 [&_svg]:size-5",
    },
  },
  defaultVariants: { variant: "ghost", size: "sm" },
});

export interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "children">,
    VariantProps<typeof iconButtonVariants> {
  /** Accessible name. Becomes `aria-label` and, unless `tooltip={false}`, the tooltip text. */
  label: string;
  /** The icon (one lucide element). */
  children: React.ReactNode;
  /** Set `false` when the control sits somewhere a tooltip would be noise (e.g. inside another tooltip trigger). */
  tooltip?: boolean;
  tooltipSide?: TooltipProps["side"];
  /** Shown in the tooltip as a Kbd chip. */
  shortcut?: string;
  /** Shows a Spinner in place of the icon, disables the button, sets `aria-busy`. */
  loading?: boolean;
  /** Render the child element (e.g. a router `Link`) with icon-button styling. `loading` is ignored. */
  asChild?: boolean;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant,
      size,
      label,
      children,
      tooltip = true,
      tooltipSide,
      shortcut,
      loading = false,
      disabled,
      asChild = false,
      type,
      ...props
    },
    ref,
  ) => {
    const labels = useKitLabels();
    const classes = cn(iconButtonVariants({ variant, size }), loading && "disabled:opacity-100", className);

    const control = asChild ? (
      <Slot ref={ref} className={classes} aria-label={label} {...props}>
        {children}
      </Slot>
    ) : (
      <button
        ref={ref}
        type={type ?? "button"}
        className={classes}
        aria-label={label}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        data-loading={loading || undefined}
        {...props}
      >
        {loading ? <Spinner size={size === "floor" ? "floor" : "md"} label={labels.working} /> : children}
      </button>
    );

    if (!tooltip) return control;
    return (
      <Tooltip content={label} side={tooltipSide} shortcut={shortcut}>
        {control}
      </Tooltip>
    );
  },
);
IconButton.displayName = "IconButton";
