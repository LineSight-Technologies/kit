"use client";

import * as React from "react";
import * as MenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Slot } from "@radix-ui/react-slot";
import { ArrowLeft, Bell, ChevronRight, ChevronsLeft, ChevronsRight, LifeBuoy, Menu, MessageSquare, MoreHorizontal, PanelLeft, Search, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";
import { Count } from "../../primitives/count/count";
import { IconButton, type IconButtonProps } from "../../primitives/icon-button/icon-button";
import { Tooltip, TooltipProvider } from "../../primitives/tooltip/tooltip";
import { Toaster } from "../../primitives/toast/toast";
import { Sheet, SheetContent, SheetTitle } from "../../primitives/sheet/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  menuItemClass,
} from "../../primitives/dropdown-menu/dropdown-menu";
import { areaDotClassName, type PageArea } from "../page/page";

// ---------------------------------------------------------------------------------------------
// AppShell: the one frame per app (Dec 20 picks). The beige menu column (208px, folds to a 56px
// strip), Lincoln's chat column beside the page when open, then the page: the 64px top bar, the
// scrolling <main>. Below 1024px: the white phone top bar, the menu drawer, and below 768px the
// bottom tab bar. Mounts TooltipProvider and Toaster once; owns the folded / drawer / chat state.
// ---------------------------------------------------------------------------------------------

export const SIDEBAR_STORAGE_KEY = "ls:sidebar-collapsed";
const DESKTOP_QUERY = "(min-width: 1024px)";

export type AppShellLayout = "auto" | "mobile";

export interface AppShellContextValue {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  /** `auto` follows the lg breakpoint (1024px); `mobile` always shows the phone layout. */
  layout: AppShellLayout;
  /** Lincoln's chat column is open beside the page. */
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
}

const AppShellContext = React.createContext<AppShellContextValue | null>(null);

/** Collapsed / drawer state of the surrounding `AppShell`. Throws outside one. */
export function useAppShell(): AppShellContextValue {
  const ctx = React.useContext(AppShellContext);
  if (!ctx) throw new Error("useAppShell must be used inside <AppShell>");
  return ctx;
}

/** Same as `useAppShell`, but `null` when there is no shell (patterns that work with or without one). */
export function useAppShellOptional(): AppShellContextValue | null {
  return React.useContext(AppShellContext);
}

function readStored(key: string): boolean | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? null : raw === "1";
  } catch {
    return null;
  }
}

function writeStored(key: string, value: boolean) {
  try {
    window.localStorage.setItem(key, value ? "1" : "0");
  } catch {
    /* storage unavailable (private mode, SSR) — state still works in memory */
  }
}

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /** A `Sidebar`. */
  sidebar: React.ReactNode;
  /** A `CommandMenu`, mounted once here so ⌘K works everywhere. */
  commandMenu?: React.ReactNode;
  /** Initial collapsed state before (or without) a stored value. */
  defaultCollapsed?: boolean;
  /** localStorage key for the collapsed state. `null` disables persistence. */
  storageKey?: string | null;
  /** `mobile` forces the drawer layout regardless of viewport width. */
  layout?: AppShellLayout;
  /** Mount the kit `Toaster`. Turn off only if the app already mounts one. */
  toaster?: boolean;
  /** A `TopBar`: the 64px bar over the page from 1024px up. */
  topBar?: React.ReactNode;
  /** A `MobileTopBar` for phones and tablets. Without one, a plain strip holds the menu button. */
  mobileTopBar?: React.ReactNode;
  /** A `MobileTabBar`: four tabs and More along the bottom of phones. */
  tabBar?: React.ReactNode;
  /** A `ChatColumn`: Lincoln, beside the page while open. */
  chat?: React.ReactNode;
  /** The help button (`HelpButton`), bottom right. */
  help?: React.ReactNode;
  /** Chat open at first (uncontrolled). */
  defaultChatOpen?: boolean;
  /** Controlled chat state. */
  chatOpen?: boolean;
  onChatOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export const AppShell = React.forwardRef<HTMLDivElement, AppShellProps>(
  (
    {
      sidebar,
      commandMenu,
      defaultCollapsed = false,
      storageKey = SIDEBAR_STORAGE_KEY,
      layout = "auto",
      toaster = true,
      topBar,
      mobileTopBar,
      tabBar,
      chat,
      help,
      defaultChatOpen = false,
      chatOpen: chatOpenProp,
      onChatOpenChange,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const [collapsed, setCollapsedState] = React.useState(defaultCollapsed);
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const [chatOpenState, setChatOpenState] = React.useState(defaultChatOpen);
    const chatOpen = chatOpenProp ?? chatOpenState;
    const setChatOpen = React.useCallback(
      (next: boolean) => {
        setChatOpenState(next);
        onChatOpenChange?.(next);
      },
      [onChatOpenChange],
    );

    // Read after mount so server and first client render agree.
    React.useEffect(() => {
      if (!storageKey) return;
      const stored = readStored(storageKey);
      if (stored !== null) setCollapsedState(stored);
    }, [storageKey]);

    const setCollapsed = React.useCallback(
      (next: boolean) => {
        setCollapsedState(next);
        if (storageKey) writeStored(storageKey, next);
      },
      [storageKey],
    );

    const value = React.useMemo<AppShellContextValue>(
      () => ({ collapsed, setCollapsed, mobileOpen, setMobileOpen, layout, chatOpen, setChatOpen }),
      [collapsed, setCollapsed, mobileOpen, layout, chatOpen, setChatOpen],
    );

    return (
      <AppShellContext.Provider value={value}>
        <TooltipProvider>
          <div
            ref={ref}
            data-collapsed={collapsed || undefined}
            data-chat-open={chatOpen || undefined}
            data-layout={layout}
            className={cn("flex h-dvh w-full overflow-hidden bg-surface text-fg", className)}
            {...props}
          >
            {sidebar}
            {chat}
            <div className="flex min-w-0 flex-1 flex-col">
              {mobileTopBar ?? (
                <div
                  className={cn(
                    "flex h-12 shrink-0 items-center border-b border-line bg-surface px-3",
                    layout === "auto" && "lg:hidden",
                  )}
                >
                  <SidebarTrigger mode="drawer" />
                </div>
              )}
              {topBar}
              <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">{children}</main>
              {tabBar}
            </div>
            {help}
            {commandMenu}
            {toaster ? <Toaster /> : null}
          </div>
        </TooltipProvider>
      </AppShellContext.Provider>
    );
  },
);
AppShell.displayName = "AppShell";

// ---------------------------------------------------------------------------------------------
// Sidebar
// ---------------------------------------------------------------------------------------------

interface SidebarContextValue {
  collapsed: boolean;
  /** Rendered inside the mobile drawer: always expanded, closes on navigation. */
  inDrawer: boolean;
}
const SidebarContext = React.createContext<SidebarContextValue>({ collapsed: false, inDrawer: false });

/** `{ collapsed, inDrawer }` of the surrounding `Sidebar`, for brand and footer slots that adapt to the rail. */
export function useSidebar(): SidebarContextValue {
  return React.useContext(SidebarContext);
}

/** Items in a collapsed `SidebarGroup` render as menu rows instead of nav rows. */
const GroupMenuContext = React.createContext(false);

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  /** Logo slot, top. */
  brand: React.ReactNode;
  /** Shown instead of `brand` on the collapsed rail (a logo mark). Defaults to `brand`. */
  mark?: React.ReactNode;
  /** Nav: `SidebarNav`, `SidebarGroup`, `SidebarSeparator`. */
  children: React.ReactNode;
  /** User menu slot, bottom. */
  footer?: React.ReactNode;
  /** Opens the top-bar search. The folded strip shows a search icon for it (the open menu has none: the top bar holds the one box). */
  onSearch?: () => void;
}

function SidebarFrame({
  brand,
  mark,
  footer,
  onSearch,
  children,
  collapsed,
  inDrawer,
  onClose,
}: Pick<SidebarProps, "brand" | "mark" | "footer" | "onSearch" | "children"> & {
  collapsed: boolean;
  inDrawer: boolean;
  onClose?: () => void;
}) {
  const labels = useKitLabels();
  return (
    <SidebarContext.Provider value={{ collapsed, inDrawer }}>
      <div className={cn("flex h-16 shrink-0 items-center gap-2", collapsed ? "justify-center px-0" : inDrawer ? "pl-5 pr-2" : "px-4")}>
        {collapsed ? (
          <div className="flex items-center justify-center">{mark ?? brand}</div>
        ) : (
          <>
            <div className="flex min-w-0 flex-1 items-center">{brand}</div>
            {inDrawer ? (
              <button type="button" aria-label={labels.closeNavigation} onClick={onClose} className={cn(phoneButtonClassName, "text-fg-3")}>
                <X aria-hidden="true" className="size-5" />
              </button>
            ) : null}
          </>
        )}
      </div>
      {collapsed && onSearch ? (
        <div className="shrink-0 px-2 pb-2">
          <button
            type="button"
            aria-label={labels.search}
            onClick={onSearch}
            className="flex h-8 w-full items-center justify-center rounded-lg text-fg-3 outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2"
          >
            <Search aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : null}
      <div className={cn("flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden py-1", collapsed ? "px-2" : "px-3")}>
        {children}
      </div>
      {inDrawer ? null : (
        <div className={cn("shrink-0 py-3", collapsed ? "px-2" : "px-3")}>
          <SidebarCollapseButton />
        </div>
      )}
      {footer ? <div className={cn("shrink-0 border-t border-line p-2", collapsed && "flex justify-center px-2")}>{footer}</div> : null}
    </SidebarContext.Provider>
  );
}

export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  ({ brand, mark, footer, onSearch, children, className, ...props }, ref) => {
    const shell = useAppShell();
    const labels = useKitLabels();
    const desktopHidden = shell.layout === "mobile";

    return (
      <>
        <aside
          ref={ref}
          data-collapsed={shell.collapsed || undefined}
          className={cn(
            "h-full shrink-0 flex-col border-r border-line bg-surface-2 transition-[width] duration-200 ease-ls-out",
            desktopHidden ? "hidden" : "hidden lg:flex",
            shell.collapsed ? "w-rail" : "w-sidebar",
            className,
          )}
          {...props}
        >
          <SidebarFrame brand={brand} mark={mark} footer={footer} onSearch={onSearch} collapsed={shell.collapsed} inDrawer={false}>
            {children}
          </SidebarFrame>
        </aside>
        <Sheet open={shell.mobileOpen} onOpenChange={shell.setMobileOpen}>
          <SheetContent side="left" size="sm" className="w-[86%] max-w-80 bg-surface-2 p-0 sm:w-[86%]">
            <SheetTitle className="sr-only">{labels.navigation}</SheetTitle>
            <SidebarFrame brand={brand} mark={mark} footer={footer} collapsed={false} inDrawer onClose={() => shell.setMobileOpen(false)}>
              {children}
            </SidebarFrame>
          </SheetContent>
        </Sheet>
      </>
    );
  },
);
Sidebar.displayName = "Sidebar";

// ---------------------------------------------------------------------------------------------
// SidebarNav / SidebarItem / SidebarGroup / SidebarSeparator / SidebarTrigger
// ---------------------------------------------------------------------------------------------

export interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  /** Accessible name of the landmark. */
  label?: string;
}

export const SidebarNav = React.forwardRef<HTMLElement, SidebarNavProps>(({ className, label, ...props }, ref) => {
  const labels = useKitLabels();
  return <nav ref={ref} aria-label={label ?? labels.mainNavigation} className={cn("flex flex-col gap-0.5", className)} {...props} />;
});
SidebarNav.displayName = "SidebarNav";

/** ERP values (Dec 20 picks): 13px words, 32px rows, 8px corners. */
export const sidebarItemClassName =
  "group flex h-8 w-full select-none items-center gap-2.5 rounded-lg px-2.5 text-left text-label font-medium outline-none transition-colors duration-150 " +
  "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2 " +
  "disabled:pointer-events-none disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0";

/** The current page: bold on a light gray tint. No colored bar: area color is the band and the dot only. */
const sidebarItemStateClassName = {
  active: "bg-accent-soft font-semibold text-fg",
  inactive: "text-fg-2 hover:bg-surface-3 hover:text-fg",
} as const;

/** In the phone drawer every row is 44px tall, for a finger. */
const sidebarItemDrawerClassName = "h-11 gap-3 px-3 text-base [&>svg]:size-5";

/** 44px square: every button in the phone bars. */
const phoneButtonClassName =
  "flex size-11 shrink-0 items-center justify-center rounded-lg text-fg-2 outline-none transition-colors duration-150 hover:bg-surface-2 active:bg-surface-2 focus-visible:ring-2 focus-visible:ring-focus";

export interface SidebarItemProps extends Omit<React.HTMLAttributes<HTMLElement>, "onClick" | "onSelect"> {
  /** One lucide icon. */
  icon: React.ReactNode;
  label: string;
  /** Renders an `<a>`. For router links use `asChild` with the Link as the child. */
  href?: string;
  /** The single child (e.g. a router `Link`) becomes the element; its children are replaced by the icon, label and count. */
  asChild?: boolean;
  active?: boolean;
  /** Tabular count, right-aligned. Hidden on the collapsed rail. */
  count?: number;
  /** The count is things waiting for you: drawn as the orange number. */
  attention?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  disabled?: boolean;
}

export const SidebarItem = React.forwardRef<HTMLElement, SidebarItemProps>(
  ({ icon, label, href, asChild = false, active = false, count, attention = false, onClick, disabled, className, children, ...props }, ref) => {
    const shell = useAppShellOptional();
    const { collapsed, inDrawer } = useSidebar();
    const inMenu = React.useContext(GroupMenuContext);
    const iconOnly = collapsed && !inMenu;

    const handleClick: React.MouseEventHandler<HTMLElement> = (e) => {
      onClick?.(e);
      if (inDrawer && shell && !e.defaultPrevented) shell.setMobileOpen(false);
    };

    const countNode =
      count === undefined ? null : attention ? (
        <Count count={count} waiting className="ml-auto" />
      ) : (
        <span data-count="" className="ml-auto text-xs tabular-nums text-fg-3">
          {count.toLocaleString("en-US")}
        </span>
      );

    const inner = iconOnly ? (
      <>
        {icon}
        <span className="sr-only">{label}</span>
      </>
    ) : (
      <>
        {icon}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {countNode}
      </>
    );

    const shared = {
      "aria-current": active ? ("page" as const) : undefined,
      "data-active": active || undefined,
      onClick: handleClick,
      ...props,
    };

    // Collapsed group flyout: the item is a menu row.
    if (inMenu) {
      const rowClass = cn(menuItemClass, active && "bg-accent-soft font-semibold text-fg", className);
      if (asChild) {
        const child = React.Children.only(children) as React.ReactElement;
        return (
          <MenuPrimitive.Item ref={ref as React.Ref<HTMLDivElement>} asChild disabled={disabled} className={rowClass} {...shared}>
            {React.cloneElement(child, undefined, inner)}
          </MenuPrimitive.Item>
        );
      }
      if (href) {
        return (
          <MenuPrimitive.Item ref={ref as React.Ref<HTMLDivElement>} asChild disabled={disabled} className={rowClass} {...shared}>
            <a href={href}>{inner}</a>
          </MenuPrimitive.Item>
        );
      }
      return (
        <MenuPrimitive.Item ref={ref as React.Ref<HTMLDivElement>} disabled={disabled} className={rowClass} {...shared}>
          {inner}
        </MenuPrimitive.Item>
      );
    }

    const classes = cn(
      sidebarItemClassName,
      active ? sidebarItemStateClassName.active : sidebarItemStateClassName.inactive,
      iconOnly && "w-10 justify-center px-0",
      inDrawer && sidebarItemDrawerClassName,
      disabled && "pointer-events-none opacity-50",
      className,
    );

    let element: React.ReactElement;
    if (asChild) {
      const child = React.Children.only(children) as React.ReactElement;
      element = (
        <Slot ref={ref} className={classes} aria-disabled={disabled || undefined} {...shared}>
          {React.cloneElement(child, undefined, inner)}
        </Slot>
      );
    } else if (href) {
      element = (
        <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={classes} aria-disabled={disabled || undefined} {...shared}>
          {inner}
        </a>
      );
    } else {
      element = (
        <button ref={ref as React.Ref<HTMLButtonElement>} type="button" className={classes} disabled={disabled} {...shared}>
          {inner}
        </button>
      );
    }

    return iconOnly ? (
      <Tooltip content={label} side="right">
        {element}
      </Tooltip>
    ) : (
      element
    );
  },
);
SidebarItem.displayName = "SidebarItem";

export interface SidebarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  /** The area's paint for the small dot before the label. */
  area?: PageArea;
  /** Icon for the collapsed rail, where the group becomes one icon with a flyout. */
  icon: React.ReactNode;
  defaultOpen?: boolean;
  /** Persist open/closed in localStorage under this key. */
  storageKey?: string;
  children: React.ReactNode;
}

export const SidebarGroup = React.forwardRef<HTMLDivElement, SidebarGroupProps>(
  ({ label, area, icon, defaultOpen = true, storageKey, children, className, ...props }, ref) => {
    const { collapsed, inDrawer } = useSidebar();
    const dot = area ? <span aria-hidden="true" data-area-dot={area} className={cn("size-2 shrink-0 rounded-full", areaDotClassName[area])} /> : null;
    const id = React.useId();
    const [open, setOpenState] = React.useState(defaultOpen);

    React.useEffect(() => {
      if (!storageKey) return;
      const stored = readStored(storageKey);
      if (stored !== null) setOpenState(stored);
    }, [storageKey]);

    const setOpen = (next: boolean) => {
      setOpenState(next);
      if (storageKey) writeStored(storageKey, next);
    };

    if (collapsed) {
      return (
        <div ref={ref} className={cn("flex justify-center", className)} {...props}>
          <DropdownMenu>
            <Tooltip content={label} side="right">
              <DropdownMenuTrigger
                className={cn(sidebarItemClassName, sidebarItemStateClassName.inactive, "w-10 justify-center px-0 data-[state=open]:bg-surface-3 data-[state=open]:text-fg")}
                aria-label={label}
              >
                {icon}
              </DropdownMenuTrigger>
            </Tooltip>
            <DropdownMenuContent side="right" align="start" sideOffset={10} className="min-w-48">
              <DropdownMenuLabel className="flex items-center gap-2">
                {dot}
                {label}
              </DropdownMenuLabel>
              <GroupMenuContext.Provider value={true}>{children}</GroupMenuContext.Provider>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    }

    return (
      <div ref={ref} className={cn("flex flex-col gap-0.5", className)} {...props}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className={cn(
            "flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-label font-medium text-fg-3 outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2",
            inDrawer && "h-10 px-3 text-sm",
          )}
        >
          {dot}
          <span className="min-w-0 flex-1 truncate text-left">{label}</span>
          <ChevronRight aria-hidden="true" className={cn("size-3.5 shrink-0 opacity-60 transition-transform duration-150 ease-ls-out", open && "rotate-90")} />
        </button>
        {open ? (
          <div id={id} className="flex flex-col gap-0.5">
            {children}
          </div>
        ) : null}
      </div>
    );
  },
);
SidebarGroup.displayName = "SidebarGroup";

export type SidebarSeparatorProps = React.HTMLAttributes<HTMLDivElement>;

export const SidebarSeparator = React.forwardRef<HTMLDivElement, SidebarSeparatorProps>(({ className, ...props }, ref) => (
  <div ref={ref} role="separator" aria-orientation="horizontal" className={cn("my-1 h-px shrink-0 bg-line", className)} {...props} />
));
SidebarSeparator.displayName = "SidebarSeparator";

export interface SidebarTriggerProps extends Omit<IconButtonProps, "label" | "children"> {
  label?: string;
  /** `auto` collapses on md and up and opens the drawer below it. */
  mode?: "auto" | "collapse" | "drawer";
}

/** PanelLeft control: collapses the sidebar on desktop, opens the drawer on mobile. */
export const SidebarTrigger = React.forwardRef<HTMLButtonElement, SidebarTriggerProps>(
  ({ label, mode = "auto", onClick, variant = "ghost", className, ...props }, ref) => {
    const shell = useAppShell();
    const labels = useKitLabels();
    const resolve = () => {
      if (mode !== "auto") return mode;
      if (shell.layout === "mobile") return "drawer";
      return typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches ? "collapse" : "drawer";
    };
    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
      onClick?.(e);
      if (e.defaultPrevented) return;
      if (resolve() === "collapse") shell.setCollapsed(!shell.collapsed);
      else shell.setMobileOpen(!shell.mobileOpen);
    };
    const name = label ?? (mode === "drawer" ? labels.openNavigation : shell.collapsed ? labels.expandSidebar : labels.collapseSidebar);
    return (
      <IconButton
        ref={ref}
        variant={variant}
        label={name}
        aria-expanded={mode === "drawer" ? shell.mobileOpen : !shell.collapsed}
        className={cn("text-fg-2", className)}
        onClick={handleClick}
        {...props}
      >
        <PanelLeft />
      </IconButton>
    );
  },
);
SidebarTrigger.displayName = "SidebarTrigger";

// ---------------------------------------------------------------------------------------------
// SidebarCollapseButton: "Collapse" at the foot of the menu (ERP). Folded, a single arrow.
// ---------------------------------------------------------------------------------------------

export const SidebarCollapseButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, onClick, ...props }, ref) => {
    const shell = useAppShell();
    const labels = useKitLabels();
    const collapsed = shell.collapsed;
    const name = collapsed ? labels.expandSidebar : labels.collapseSidebar;
    return (
      <button
        ref={ref}
        type="button"
        aria-label={name}
        aria-expanded={!collapsed}
        title={name}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) shell.setCollapsed(!collapsed);
        }}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-lg py-1.5 text-label text-fg-3 outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-fg focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2",
          collapsed ? "justify-center px-0" : "px-2.5",
          className,
        )}
        {...props}
      >
        {collapsed ? <ChevronsRight aria-hidden="true" className="size-4" /> : <ChevronsLeft aria-hidden="true" className="size-4" />}
        {collapsed ? null : <span aria-hidden="true">{labels.collapse}</span>}
      </button>
    );
  },
);
SidebarCollapseButton.displayName = "SidebarCollapseButton";

// ---------------------------------------------------------------------------------------------
// SidebarChatItem: the "Chat" row. Opens Lincoln's column beside the page; chosen while open.
// ---------------------------------------------------------------------------------------------

export type SidebarChatItemProps = Omit<SidebarItemProps, "icon" | "label" | "active" | "href" | "asChild"> & {
  icon?: React.ReactNode;
  label?: string;
};

export const SidebarChatItem = React.forwardRef<HTMLElement, SidebarChatItemProps>(
  ({ icon = <MessageSquare />, label, onClick, ...props }, ref) => {
    const shell = useAppShell();
    const labels = useKitLabels();
    return (
      <SidebarItem
        ref={ref}
        icon={icon}
        label={label ?? labels.chat}
        active={shell.chatOpen}
        aria-pressed={shell.chatOpen}
        aria-current={undefined}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) shell.setChatOpen(!shell.chatOpen);
        }}
        {...props}
      />
    );
  },
);
SidebarChatItem.displayName = "SidebarChatItem";

// ---------------------------------------------------------------------------------------------
// TopBar: 64px across the top of the page from 1024px up. The one search box at the left;
// actions, the bell and the profile circle at the right.
// ---------------------------------------------------------------------------------------------

export interface TopBarProps extends React.HTMLAttributes<HTMLElement> {
  /** A `TopBarSearch`. */
  search?: React.ReactNode;
  /** Right side: "New order from email", `NotificationBell`, `ProfileMenu`. */
  actions?: React.ReactNode;
}

export const TopBar = React.forwardRef<HTMLElement, TopBarProps>(({ search, actions, className, children, ...props }, ref) => {
  const shell = useAppShellOptional();
  const hidden = shell?.layout === "mobile";
  return (
    <header
      ref={ref}
      data-top-bar=""
      className={cn(
        "h-16 shrink-0 items-center gap-4 border-b border-line bg-surface px-6 xl:px-10",
        hidden ? "hidden" : shell ? "hidden lg:flex" : "flex",
        className,
      )}
      {...props}
    >
      {search}
      {children}
      {actions ? <div className="ml-auto flex shrink-0 items-center gap-3">{actions}</div> : null}
    </header>
  );
});
TopBar.displayName = "TopBar";

export interface TopBarSearchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** The words in the box. */
  label?: string;
  /** The key that opens it, shown at the right of the box. `null` hides it. */
  shortcut?: string | null;
  /** `box` in the top bar; `icon` (44px) in the phone bar. */
  variant?: "box" | "icon";
}

/**
 * The one search box: pages, records and questions for Lincoln. A button that opens the command menu; the
 * phone bar and the folded menu use its icon.
 */
export const TopBarSearch = React.forwardRef<HTMLButtonElement, TopBarSearchProps>(
  ({ label: labelProp, shortcut = "⌘K", variant = "box", className, ...props }, ref) => {
    const labels = useKitLabels();
    const label = labelProp ?? labels.searchOrAsk;
    if (variant === "icon") {
      return (
        <button ref={ref} type="button" aria-label={label} className={cn(phoneButtonClassName, "text-fg-3", className)} {...props}>
          <Search aria-hidden="true" className="size-5" />
        </button>
      );
    }
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          "relative flex h-11 w-full min-w-0 max-w-[42rem] flex-1 items-center gap-3 rounded-lg border border-line-strong bg-surface-card pl-4 pr-3 text-sm text-fg-3 shadow-ls-1 outline-none transition-[border-color,box-shadow] duration-150",
          "hover:border-line-hover hover:shadow-ls-2 focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus",
          className,
        )}
        {...props}
      >
        <Search aria-hidden="true" className="size-5 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-left">{label}</span>
        {shortcut ? (
          <kbd aria-hidden="true" className="shrink-0 rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-xs font-medium text-fg-3">
            {shortcut}
          </kbd>
        ) : null}
      </button>
    );
  },
);
TopBarSearch.displayName = "TopBarSearch";

// ---------------------------------------------------------------------------------------------
// NotificationBell
// ---------------------------------------------------------------------------------------------

export interface NotificationBellProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Unread notifications: the orange number in the corner. Hidden at 0, "99+" above 99. */
  count?: number;
  label?: string;
  /** `desk`: a 36px circle. `phone`: a 44px square. */
  size?: "desk" | "phone";
}

export const NotificationBell = React.forwardRef<HTMLButtonElement, NotificationBellProps>(
  ({ count = 0, label: labelProp, size = "desk", className, ...props }, ref) => {
    const labels = useKitLabels();
    const label = labelProp ?? labels.notifications;
    return (
      <button
        ref={ref}
        type="button"
        aria-label={count > 0 ? labels.unread(label, count) : label}
        className={cn(
          "relative flex shrink-0 items-center justify-center text-fg-3 outline-none transition-colors duration-150 hover:bg-surface-2 hover:text-fg data-[state=open]:bg-surface-2 focus-visible:ring-2 focus-visible:ring-focus",
          size === "phone" ? "size-11 rounded-lg" : "size-9 rounded-full",
          className,
        )}
        {...props}
      >
        <Bell aria-hidden="true" className="size-5" />
        <Count count={count} corner aria-hidden="true" />
      </button>
    );
  },
);
NotificationBell.displayName = "NotificationBell";

// ---------------------------------------------------------------------------------------------
// ProfileButton / ProfileMenu: the 36px black circle with the person's initials.
// ---------------------------------------------------------------------------------------------

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = parts[0]![0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]![0] ?? "") : "";
  return (first + last).toUpperCase();
}

export interface ProfileButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** The person's name: the circle shows the initials. */
  name: string;
}

export const ProfileButton = React.forwardRef<HTMLButtonElement, ProfileButtonProps>(({ name, className, ...props }, ref) => {
  const labels = useKitLabels();
  return (
    <button
      ref={ref}
      type="button"
      aria-label={labels.account(name)}
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-fg outline-none transition-colors duration-150 hover:bg-accent-hover data-[state=open]:bg-accent-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true">{initialsOf(name)}</span>
    </button>
  );
});
ProfileButton.displayName = "ProfileButton";

export interface ProfileMenuProps {
  name: string;
  email?: string;
  /** The menu rows: language, light or dark, account settings, sign out (`DropdownMenuItem`s). */
  children: React.ReactNode;
  className?: string;
}

/** The profile circle and its menu: name and e-mail at the top, then the rows passed in. */
export function ProfileMenu({ name, email, children, className }: ProfileMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ProfileButton name={name} className={className} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-56">
        <div className="flex flex-col px-2 py-1.5">
          <span className="truncate text-sm font-semibold text-fg">{name}</span>
          {email ? <span className="truncate text-xs text-fg-3">{email}</span> : null}
        </div>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ---------------------------------------------------------------------------------------------
// MobileTopBar: the white bar on phones and tablets. Back, menu, the section's name, then the
// search icon, bell and profile. Every button 44px.
// ---------------------------------------------------------------------------------------------

export interface MobileTopBarProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The section's name: "Sales Orders". */
  title: React.ReactNode;
  /** Its area's paint, as a small square before the name. */
  area?: PageArea;
  /** Shows a back arrow first. */
  onBack?: () => void;
  /** Right side: `TopBarSearch variant="icon"`, `NotificationBell size="phone"`, `ProfileMenu`. */
  actions?: React.ReactNode;
}

export const MobileTopBar = React.forwardRef<HTMLElement, MobileTopBarProps>(
  ({ title, area, onBack, actions, className, ...props }, ref) => {
    const shell = useAppShellOptional();
    const labels = useKitLabels();
    return (
      <header
        ref={ref}
        data-mobile-top-bar=""
        className={cn(
          "z-sticky shrink-0 border-b border-line bg-surface-card text-fg",
          shell?.layout !== "mobile" && "lg:hidden",
          className,
        )}
        {...props}
      >
        <div className="flex h-14 items-center gap-1 px-2">
          {onBack ? (
            <button type="button" aria-label={labels.back} onClick={onBack} className={phoneButtonClassName}>
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
          ) : null}
          <button
            type="button"
            aria-label={labels.openNavigation}
            aria-expanded={shell?.mobileOpen ?? false}
            onClick={() => shell?.setMobileOpen(true)}
            className={phoneButtonClassName}
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>
          {area ? <span aria-hidden="true" data-area-dot={area} className={cn("mr-1.5 size-2.5 shrink-0 rounded-sm", areaDotClassName[area])} /> : null}
          <span className="min-w-0 truncate font-display text-base font-semibold tracking-ls-tight">{title}</span>
          {actions ? <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div> : null}
        </div>
      </header>
    );
  },
);
MobileTopBar.displayName = "MobileTopBar";

// ---------------------------------------------------------------------------------------------
// MobileTabBar / MobileTab: four tabs and More along the bottom of phones.
// ---------------------------------------------------------------------------------------------

export interface MobileTabBarProps extends React.HTMLAttributes<HTMLElement> {
  /** Four `MobileTab`s. */
  children: React.ReactNode;
  /** Adds "More" last, which opens the menu drawer. */
  more?: boolean;
}

const mobileTabClassName =
  "flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-2xs font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus [&>svg]:size-5";

export const MobileTabBar = React.forwardRef<HTMLElement, MobileTabBarProps>(({ more = true, className, children, ...props }, ref) => {
  const shell = useAppShellOptional();
  const labels = useKitLabels();
  return (
    <nav
      ref={ref}
      aria-label={labels.tabs}
      className={cn("flex shrink-0 border-t border-line bg-surface-card", shell?.layout !== "mobile" && "md:hidden", className)}
      {...props}
    >
      {children}
      {more ? (
        <button
          type="button"
          aria-expanded={shell?.mobileOpen ?? false}
          onClick={() => shell?.setMobileOpen(true)}
          className={cn(mobileTabClassName, shell?.mobileOpen ? "text-fg" : "text-fg-3")}
        >
          <MoreHorizontal aria-hidden="true" />
          {labels.more}
        </button>
      ) : null}
    </nav>
  );
});
MobileTabBar.displayName = "MobileTabBar";

export interface MobileTabProps extends Omit<React.HTMLAttributes<HTMLElement>, "onClick"> {
  icon: React.ReactNode;
  label: string;
  href?: string;
  /** The single child (a router `Link`) becomes the element. */
  asChild?: boolean;
  active?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export const MobileTab = React.forwardRef<HTMLElement, MobileTabProps>(
  ({ icon, label, href, asChild = false, active = false, className, children, ...props }, ref) => {
    const classes = cn(mobileTabClassName, active ? "text-fg" : "text-fg-3", className);
    const inner = (
      <>
        {icon}
        <span className="max-w-full truncate">{label}</span>
      </>
    );
    const shared = { "aria-current": active ? ("page" as const) : undefined, className: classes, ...props };
    if (asChild) {
      const child = React.Children.only(children) as React.ReactElement;
      return (
        <Slot ref={ref} {...shared}>
          {React.cloneElement(child, undefined, inner)}
        </Slot>
      );
    }
    if (href) {
      return (
        <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} {...shared}>
          {inner}
        </a>
      );
    }
    return (
      <button ref={ref as React.Ref<HTMLButtonElement>} type="button" {...shared}>
        {inner}
      </button>
    );
  },
);
MobileTab.displayName = "MobileTab";

// ---------------------------------------------------------------------------------------------
// ChatColumn: Lincoln in a column between the menu and the page (380px, 440px from 1280px). The
// page moves over and stays usable. Below 1024px it covers the screen. The one side panel the ERP
// keeps besides scheduling.
// ---------------------------------------------------------------------------------------------

export interface ChatColumnProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  /** Header buttons before Close: "New chat". */
  actions?: React.ReactNode;
  /** Pinned under the messages: the box to type in. */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const ChatColumn = React.forwardRef<HTMLElement, ChatColumnProps>(
  ({ title, actions, footer, className, children, ...props }, ref) => {
    const shell = useAppShell();
    const labels = useKitLabels();
    const id = React.useId();
    if (!shell.chatOpen) return null;
    const docked = shell.layout !== "mobile";
    return (
      <aside
        ref={ref}
        aria-labelledby={`${id}-title`}
        data-chat-column=""
        className={cn(
          "fixed inset-0 z-sheet flex flex-col bg-surface",
          docked && "lg:static lg:inset-auto lg:z-auto lg:w-[380px] lg:shrink-0 lg:border-r lg:border-line xl:w-[440px]",
          className,
        )}
        {...props}
      >
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-line pl-5 pr-3">
          <h2 id={`${id}-title`} className="min-w-0 flex-1 truncate font-display text-base font-semibold text-fg">
            {title ?? labels.lincoln}
          </h2>
          {actions}
          <IconButton label={labels.closeChat} tooltip={false} onClick={() => shell.setChatOpen(false)} className="text-fg-3">
            <X />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <div className="shrink-0 border-t border-line p-3">{footer}</div> : null}
      </aside>
    );
  },
);
ChatColumn.displayName = "ChatColumn";

// ---------------------------------------------------------------------------------------------
// HelpButton: 44px round, bottom right. Stays here for now; where it goes is being redesigned.
// ---------------------------------------------------------------------------------------------

export interface HelpButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label?: string;
  /** Someone is helping right now: the button turns black. */
  active?: boolean;
}

export const HelpButton = React.forwardRef<HTMLButtonElement, HelpButtonProps>(
  ({ label: labelProp, active = false, className, ...props }, ref) => {
    const labels = useKitLabels();
    const label = labelProp ?? labels.getHelp;
    return (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        title={label}
        data-active={active || undefined}
        className={cn(
          "fixed bottom-4 right-4 z-sticky flex size-11 items-center justify-center rounded-full border shadow-ls-2 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface max-md:bottom-20",
          active ? "border-accent bg-accent text-accent-fg" : "border-line bg-surface text-fg-3 hover:text-fg",
          className,
        )}
        {...props}
      >
        <LifeBuoy aria-hidden="true" className="size-5" />
      </button>
    );
  },
);
HelpButton.displayName = "HelpButton";
