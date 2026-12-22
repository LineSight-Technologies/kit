"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Count } from "../count/count";

type TabsVariant = "underline" | "pill";
type TabsSize = "default" | "floor";
const TabsVariantContext = React.createContext<{ variant: TabsVariant; size: TabsSize }>({ variant: "underline", size: "default" });

const Tabs = TabsPrimitive.Root;

/*
 * ERP values (Dec 20 picks). Every row of tabs is the underline row: 14px gray words, the chosen tab
 * semibold and black with a 2px line under it. The baseline is an inset 1px line rather than a border the
 * triggers overlap, so a long row scrolls sideways without also scrolling a pixel up and down.
 */
export const tabsListVariants = cva("flex max-w-full", {
  variants: {
    variant: {
      underline:
        "items-stretch gap-5 overflow-x-auto overflow-y-hidden text-fg-3 shadow-[inset_0_-1px_0_var(--ls-line)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      /**
       * @deprecated Views inside a card switch with the joined strip (chosen part black). `pill` now draws
       * that strip; it no longer draws the beige tray.
       */
      pill: "inline-flex w-fit items-stretch overflow-hidden rounded-md border border-line bg-surface-card",
    },
    size: {
      default: "",
      /** Floor screens: 48px row, 16px words. */
      floor: "",
    },
  },
  compoundVariants: [
    { variant: "underline", size: "default", className: "h-10" },
    { variant: "underline", size: "floor", className: "h-control-floor" },
    { variant: "pill", size: "default", className: "h-control-sm" },
    { variant: "pill", size: "floor", className: "h-control-floor" },
  ],
  defaultVariants: { variant: "underline", size: "default" },
});

export interface TabsListProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>,
    VariantProps<typeof tabsListVariants> {}

/** `underline` for every row of tabs. The variant and size flow to each TabsTrigger through context. */
const TabsList = React.forwardRef<React.ElementRef<typeof TabsPrimitive.List>, TabsListProps>(
  ({ className, variant, size, ...props }, ref) => {
    const resolved: TabsVariant = variant ?? "underline";
    const resolvedSize: TabsSize = size ?? "default";
    const ctx = React.useMemo(() => ({ variant: resolved, size: resolvedSize }), [resolved, resolvedSize]);
    return (
      <TabsVariantContext.Provider value={ctx}>
        <TabsPrimitive.List
          ref={ref}
          data-variant={resolved}
          data-size={resolvedSize}
          className={cn(tabsListVariants({ variant: resolved, size: resolvedSize }), className)}
          {...props}
        />
      </TabsVariantContext.Provider>
    );
  },
);
TabsList.displayName = "TabsList";

export const tabsTriggerVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap font-medium outline-none transition-colors duration-150 " +
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface " +
    "disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        underline:
          "border-b-2 border-transparent px-0.5 hover:text-fg data-[state=active]:border-accent data-[state=active]:font-semibold data-[state=active]:text-fg",
        /** @deprecated The joined strip: chosen part black. */
        pill: "border-l border-line px-3 text-fg-2 first:border-l-0 hover:text-fg data-[state=active]:bg-accent data-[state=active]:text-accent-fg",
      },
      size: {
        default: "[&_svg]:size-4",
        floor: "text-base [&_svg]:size-5",
      },
    },
    compoundVariants: [
      { variant: "underline", size: "default", className: "text-sm" },
      { variant: "pill", size: "default", className: "text-xs" },
      { variant: "pill", size: "floor", className: "px-5" },
    ],
    defaultVariants: { variant: "underline", size: "default" },
  },
);

export interface TabsTriggerProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  /** How many records sit behind the tab, written after the label in brackets: "Open (12)". */
  count?: number;
  /** The records behind this tab wait for the person ("To approve"): the count becomes an orange number. */
  attention?: boolean;
  icon?: React.ReactNode;
}

const TabsTrigger = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Trigger>, TabsTriggerProps>(
  ({ className, count, attention = false, icon, children, ...props }, ref) => {
    const { variant, size } = React.useContext(TabsVariantContext);
    return (
      <TabsPrimitive.Trigger ref={ref} className={cn(tabsTriggerVariants({ variant, size }), className)} {...props}>
        {icon}
        {children}
        {count !== undefined ? <Count count={count} waiting={attention} data-attention={attention ? "" : undefined} /> : null}
      </TabsPrimitive.Trigger>
    );
  },
);
TabsTrigger.displayName = "TabsTrigger";

export type TabsContentProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>;

const TabsContent = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Content>, TabsContentProps>(
  ({ className, ...props }, ref) => (
    <TabsPrimitive.Content ref={ref} className={cn("mt-5 outline-none", className)} {...props} />
  ),
);
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };
