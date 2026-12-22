"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ExternalLink as ExternalLinkIcon } from "lucide-react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";

const focusRing =
  "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

/** Dec 20 pick: orange words, underlined only when pointed at. Shared with Button's deprecated `link` variant. */
export const textLinkClassName = cn("text-link underline-offset-2 transition-colors duration-150 hover:text-link-hover hover:underline", focusRing);

/** Dec 20 pick: a record number is orange and always underlined (a faint line that darkens when pointed at). */
export const recordLinkClassName = cn(
  "text-link underline decoration-link/40 underline-offset-2 transition-colors duration-150 hover:decoration-link",
  focusRing,
);

export interface TextLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Render the child (a router `Link`) with the link look. */
  asChild?: boolean;
}

/**
 * Words that take you somewhere ("View all", "Settings"). Named TextLink so it does not collide with a
 * router's `Link`; wrap one with `asChild`.
 */
export const TextLink = React.forwardRef<HTMLAnchorElement, TextLinkProps>(({ asChild = false, className, ...props }, ref) => {
  const Comp = asChild ? Slot : "a";
  return <Comp ref={ref} className={cn(textLinkClassName, className)} {...props} />;
});
TextLink.displayName = "TextLink";

export interface RecordLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /**
   * Opens the record's pop-up (`RecordDialog`). Called on a plain click; ctrl / cmd / shift / middle click
   * follow `href` as usual, so a record can still be opened in a new tab.
   */
  onOpen?: () => void;
  /** Render the child (a router `Link`) with the record-link look. */
  asChild?: boolean;
}

/**
 * A record number (SO 10234, WO-07006, coil M410074) anywhere: page text, a table cell, a pop-up. Dec 4
 * rule: a click opens the record in a pop-up with "Open full page"; give `href` the full page too.
 */
export const RecordLink = React.forwardRef<HTMLAnchorElement, RecordLinkProps>(
  ({ asChild = false, onOpen, onClick, className, ...props }, ref) => {
    const Comp = asChild ? Slot : "a";
    return (
      <Comp
        ref={ref}
        data-record-link=""
        className={cn(recordLinkClassName, "tabular-nums", className)}
        onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
          onClick?.(e);
          if (e.defaultPrevented || !onOpen) return;
          if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          onOpen();
        }}
        {...props}
      />
    );
  },
);
RecordLink.displayName = "RecordLink";

export interface ExternalLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "target"> {
  /** Leave out the small new-tab icon (a link inside a sentence that already says where it goes). */
  hideIcon?: boolean;
}

/**
 * Leaves the app, opens a file or starts an e-mail: the text-link look with a small new-tab icon after the
 * words. Opens in a new tab (mailto: and tel: open in place).
 */
export const ExternalLink = React.forwardRef<HTMLAnchorElement, ExternalLinkProps>(
  ({ hideIcon = false, className, children, href, rel, ...props }, ref) => {
    const labels = useKitLabels();
    const inPlace = typeof href === "string" && /^(mailto|tel):/i.test(href);
    return (
      <a
        ref={ref}
        href={href}
        target={inPlace ? undefined : "_blank"}
        rel={inPlace ? rel : (rel ?? "noreferrer")}
        className={cn(textLinkClassName, "inline-flex items-center gap-1", className)}
        {...props}
      >
        {children}
        {hideIcon || inPlace ? null : <ExternalLinkIcon aria-hidden="true" className="size-3.5 shrink-0" />}
        {inPlace ? null : <span className="sr-only"> {labels.opensInNewTab}</span>}
      </a>
    );
  },
);
ExternalLink.displayName = "ExternalLink";
