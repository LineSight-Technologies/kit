"use client";

import * as React from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "../../lib/cn";
import { StatusBadge } from "../../primitives/badge/status";
import { useKitLabels } from "../../lib/labels";

// ---------------------------------------------------------------------------------------------
// Areas: each area of the app has a paint. It shows in two places only: the page-title band (13%)
// and the dot beside the area in the menu.
// ---------------------------------------------------------------------------------------------

export const PAGE_AREAS = ["overview", "sales", "production", "materials", "logistics", "finance", "system"] as const;
export type PageArea = (typeof PAGE_AREAS)[number];

/** The header band's tint. Literal class names so every consumer's Tailwind sees them. */
export const areaBandClassName: Record<PageArea, string> = {
  overview: "bg-area-overview-band",
  sales: "bg-area-sales-band",
  production: "bg-area-production-band",
  materials: "bg-area-materials-band",
  logistics: "bg-area-logistics-band",
  finance: "bg-area-finance-band",
  system: "bg-area-system-band",
};

/** The menu dot. */
export const areaDotClassName: Record<PageArea, string> = {
  overview: "bg-area-overview",
  sales: "bg-area-sales",
  production: "bg-area-production",
  materials: "bg-area-materials",
  logistics: "bg-area-logistics",
  finance: "bg-area-finance",
  system: "bg-area-system",
};

// ---------------------------------------------------------------------------------------------
// Page: the content frame. Lists run the full page width; record and form pages sit in a centered
// 1024px column.
// ---------------------------------------------------------------------------------------------

export interface PageProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * `default`: up to the page width (lists run this wide). `record`: the centered 1024px column for record
   * and form pages. `full`: edge to edge.
   */
  width?: "default" | "record" | "full";
}

export const Page = React.forwardRef<HTMLDivElement, PageProps>(({ width = "default", className, ...props }, ref) => (
  <div
    ref={ref}
    data-width={width}
    className={cn(
      "flex w-full flex-col gap-4 px-6 py-6",
      width === "default" && "mx-auto max-w-page",
      width === "record" && "mx-auto max-w-record",
      className,
    )}
    {...props}
  />
));
Page.displayName = "Page";

// ---------------------------------------------------------------------------------------------
// PageHeader: the one-row band.
// ---------------------------------------------------------------------------------------------

export interface PageHeaderBack {
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /**
   * Accessible name. Defaults to the visible word, "Back". The link always reads "Back", never the
   * list's name: a record can be reached from a page that is not its list.
   */
  label?: string;
}

export interface PageHeaderCrumb {
  /** The list's name, e.g. "Sales Orders". A router `Link` may be passed here instead of `href`. */
  label: React.ReactNode;
  href?: string;
}

export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  /** The record's status, beside the title in plain words (StatusBadge). */
  status?: string;
  /** The rare marks that must jump out (HOT, TOLL), after the status. */
  badges?: React.ReactNode;
  /** One gray line under the title: the customer and the key facts. Record pages only. */
  meta?: React.ReactNode;
  /** Right-aligned; wraps under the title on narrow screens. */
  actions?: React.ReactNode;
  /** "← Back", small gray words above the band. */
  back?: PageHeaderBack;
  /** The list a record belongs to, before its title at the title's size: "Sales Orders / SO 10234". Hidden on phones. */
  path?: PageHeaderCrumb[];
  /** Whose paint tints the band. Defaults to `overview`. */
  area?: PageArea;
  /** `band`: the tinted one-row band every page opens with. `plain`: the same row without the tint (inside a pop-up). */
  variant?: "band" | "plain";
  /** Use comfortable for a full record page. Compact keeps the existing toolbar height. */
  density?: "compact" | "comfortable";
  /** A `TabsList` rendered under the band. */
  tabs?: React.ReactNode;
  /** Sticks to the top of the scroll area; grows a bottom hairline once content scrolls under it. */
  sticky?: boolean;
}

const backClassName =
  "-ml-1 inline-flex min-h-10 w-fit items-center gap-1.5 rounded-md px-1 text-sm font-medium text-fg-2 outline-none transition-colors duration-150 hover:text-fg " +
  "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:min-h-8 sm:text-label";

export const PageHeader = React.forwardRef<HTMLElement, PageHeaderProps>(
  (
    { title, status, badges, meta, actions, back, path, area = "overview", variant = "band", density = "compact", tabs, sticky = false, className, children, ...props },
    ref,
  ) => {
    const labels = useKitLabels();
    const comfortable = density === "comfortable" && variant === "band";
    // Use kit title tokens directly. Tailwind 3 hosts can have a different 3xl scale.
    const titleTextClassName = cn(
      "font-display tracking-ls-display",
      comfortable
        ? "min-w-0 max-w-full [overflow-wrap:anywhere] text-[length:var(--ls-text-3xl)] sm:text-[length:var(--ls-text-title-wide)] leading-[1.1]"
        : "text-2xl leading-tight",
    );
    const [stuck, setStuck] = React.useState(false);
    const sentinelRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
      if (!sticky || typeof IntersectionObserver === "undefined") return;
      const el = sentinelRef.current;
      if (!el) return;
      const io = new IntersectionObserver((entries) => setStuck(!(entries[0]?.isIntersecting ?? true)), { threshold: 0 });
      io.observe(el);
      return () => io.disconnect();
    }, [sticky]);

    const backInner = (
      <>
        <ArrowLeft aria-hidden="true" className="size-4 shrink-0 sm:size-3.5" />
        {labels.back}
      </>
    );
    const backControl = back ? (
      back.href ? (
        <a href={back.href} onClick={back.onClick} aria-label={back.label} data-action="page-back" className={backClassName}>
          {backInner}
        </a>
      ) : (
        <button type="button" onClick={back.onClick} aria-label={back.label} data-action="page-back" className={backClassName}>
          {backInner}
        </button>
      )
    ) : null;

    const crumbs =
      path && path.length > 0 ? (
        <nav
          aria-label={labels.pagePath}
          data-page-path=""
          className={cn("hidden shrink-0 font-medium sm:block", titleTextClassName)}
        >
          <ol className="flex flex-wrap items-baseline">
            {path.map((c, i) => (
              <li key={i} className={cn("flex items-baseline", comfortable && "min-w-0 max-w-full")}>
                {c.href ? (
                  <a href={c.href} className="text-fg-3 outline-none transition-colors duration-150 hover:text-fg focus-visible:underline">
                    {c.label}
                  </a>
                ) : (
                  <span className="text-fg-3 [&_a:hover]:text-fg [&_a]:transition-colors">{c.label}</span>
                )}
                <span aria-hidden="true" className="mx-[0.3em] text-fg-3">
                  /
                </span>
              </li>
            ))}
          </ol>
        </nav>
      ) : null;

    return (
      <>
        {sticky ? <div ref={sentinelRef} aria-hidden="true" className="h-px w-full -mt-px" /> : null}
        <header
          ref={ref}
          data-variant={variant}
          data-density={comfortable ? "comfortable" : "compact"}
          data-area={variant === "band" ? area : undefined}
          data-stuck={stuck || undefined}
          className={cn(
            "flex flex-col gap-1",
            // Page supplies 16px already. Keep 32px on phones and 40px on wider screens.
            comfortable && !sticky && "pb-4 sm:pb-6 print:pb-0",
            sticky && "sticky top-0 z-sticky -mx-6 -mt-6 bg-surface px-6 pb-2 pt-6 transition-colors duration-150",
            sticky && stuck && !tabs && "border-b border-line",
            className,
          )}
          {...props}
        >
          {backControl}
          <div
            data-band=""
            className={cn(
              "flex flex-wrap items-center",
              comfortable ? "gap-x-8 gap-y-4" : "gap-x-4 gap-y-2",
              variant === "band" && cn(
                "rounded-lg",
                comfortable ? "p-5 sm:px-8 sm:py-7" : "px-4 py-2.5 sm:px-5",
                areaBandClassName[area],
              ),
            )}
          >
            <div className={cn("flex min-w-0 flex-col", comfortable ? "max-w-full gap-2" : "gap-0.5")}>
              <div className="flex min-w-0 flex-wrap items-baseline">
                {crumbs}
                <h1 className={cn("min-w-0 font-semibold text-fg", titleTextClassName)}>{title}</h1>
                {status || badges ? (
                  <span
                    data-page-status=""
                    className={cn("flex items-center gap-2 self-center text-sm", comfortable ? "ms-3 min-w-0 flex-wrap" : "ml-3")}
                  >
                    {status ? <StatusBadge status={status} /> : null}
                    {badges}
                  </span>
                ) : null}
              </div>
              {meta ? <div className="text-sm text-fg-2">{meta}</div> : null}
            </div>
            {actions ? (
              <div
                className={cn(
                  "flex flex-wrap items-center gap-2",
                  comfortable ? "w-full min-w-0 max-w-full sm:ms-auto sm:w-auto" : "ml-auto",
                )}
              >
                {actions}
              </div>
            ) : null}
          </div>
          {children}
          {tabs ? <div className="pt-3">{tabs}</div> : null}
        </header>
      </>
    );
  },
);
PageHeader.displayName = "PageHeader";

// ---------------------------------------------------------------------------------------------
// PageSection: a titled region. Three looks:
//   plain  a section without a box: a thin line above it, then an 18px heading.
//   card   the white card: 16px title, its one button at the right, 8px to the content.
//   box    an outlined box inside a card or pop-up: beige outline, no fill.
// A card that holds a warning turns pale amber as a whole (tone="warn").
// ---------------------------------------------------------------------------------------------

export type PageSectionTone = "default" | "warn" | "danger";

/** Dark amber / dark red words on a tinted card, mixed from the tone and the text colour so dark mode follows. */
const toneWordsClassName: Record<Exclude<PageSectionTone, "default">, string> = {
  warn: "text-[color:color-mix(in_srgb,var(--ls-warn)_55%,var(--ls-fg))]",
  danger: "text-[color:color-mix(in_srgb,var(--ls-danger)_70%,var(--ls-fg))]",
};

const toneCardClassName: Record<PageSectionTone, string> = {
  default: "border-line bg-surface-card",
  warn: cn("border-warn-line bg-warn-soft", toneWordsClassName.warn),
  danger: cn("border-danger-line bg-danger-soft", toneWordsClassName.danger),
};

export interface PageSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  /** Right of the title. A card has one button or link here. */
  actions?: React.ReactNode;
  variant?: "plain" | "card" | "box";
  /** Card only. `warn`: the whole card turns pale amber (amber outline, pale fill, dark amber words). `danger`: the same in red, for a hard stop. */
  tone?: PageSectionTone;
  children: React.ReactNode;
}

export const PageSection = React.forwardRef<HTMLElement, PageSectionProps>(
  ({ title, actions, variant = "plain", tone = "default", className, children, ...props }, ref) => {
    const id = React.useId();
    const labelled = title ? `${id}-title` : undefined;
    const Heading = variant === "box" ? "h3" : "h2";
    const headingClassName =
      variant === "plain"
        ? "font-display text-lg font-semibold"
        : variant === "card"
          ? "font-display text-base font-semibold tracking-ls-tight"
          : "text-label font-semibold text-fg-3";
    const toned = variant === "card" && tone !== "default";
    return (
      <section
        ref={ref}
        data-section={variant}
        data-tone={toned ? tone : undefined}
        aria-labelledby={labelled}
        className={cn(
          "flex min-w-0 flex-col",
          variant === "plain" && "gap-1.5 border-t border-line pb-4 pt-4",
          variant === "card" && cn("gap-2 rounded-lg border p-6 shadow-ls-1", toneCardClassName[toned ? tone : "default"]),
          variant === "box" && "gap-2 rounded-lg border border-line p-4",
          className,
        )}
        {...props}
      >
        {title || actions ? (
          <div className={cn("flex flex-wrap items-center justify-between gap-x-3 gap-y-2", variant !== "box" && "min-h-8")}>
            {title ? (
              <Heading id={labelled} className={cn("flex min-w-0 items-center gap-2", !toned && variant !== "box" && "text-fg", headingClassName)}>
                {title}
              </Heading>
            ) : (
              <span />
            )}
            {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
          </div>
        ) : null}
        {children}
      </section>
    );
  },
);
PageSection.displayName = "PageSection";

// ---------------------------------------------------------------------------------------------
// PageGrid: sections side by side.
// ---------------------------------------------------------------------------------------------

export interface PageGridProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: 2 | 3;
}

export const PageGrid = React.forwardRef<HTMLDivElement, PageGridProps>(({ columns = 2, className, ...props }, ref) => (
  <div
    ref={ref}
    data-columns={columns}
    className={cn("grid grid-cols-1 gap-x-6 gap-y-4", columns === 2 ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3", className)}
    {...props}
  />
));
PageGrid.displayName = "PageGrid";
