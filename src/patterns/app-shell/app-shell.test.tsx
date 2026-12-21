import * as React from "react";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Boxes, Factory, Home, LayoutDashboard, ListOrdered, Scissors } from "lucide-react";
import {
  AppShell,
  SIDEBAR_STORAGE_KEY,
  Sidebar,
  SidebarGroup,
  SidebarItem,
  SidebarNav,
  SidebarSeparator,
  SidebarTrigger,
  SidebarChatItem,
  TopBar,
  TopBarSearch,
  NotificationBell,
  ProfileButton,
  MobileTopBar,
  MobileTabBar,
  MobileTab,
  ChatColumn,
  HelpButton,
  useAppShell,
  type AppShellProps,
} from "./app-shell";

function Nav() {
  return (
    <>
      <SidebarNav>
        <SidebarItem icon={<LayoutDashboard />} label="Dashboard" href="/" active />
        <SidebarItem icon={<ListOrdered />} label="Orders" href="/orders" count={128} />
        <SidebarItem icon={<Boxes />} label="Inventory" onClick={() => {}} />
      </SidebarNav>
      <SidebarSeparator />
      <SidebarGroup label="Production" icon={<Factory />} storageKey="ls:test-group">
        <SidebarItem icon={<Scissors />} label="Slitters" href="/slitters" />
      </SidebarGroup>
    </>
  );
}

function App({ children, ...props }: Partial<AppShellProps>) {
  return (
    <AppShell toaster={false} storageKey={null} sidebar={<Sidebar brand={<span>LineSight</span>} footer={<span>M. Reyes</span>}><Nav /></Sidebar>} {...props}>
      {children ?? <h1>Orders</h1>}
    </AppShell>
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe("AppShell", () => {
  it("renders the sidebar landmark, the main region and nav items with active state and counts", () => {
    render(<App />);
    expect(screen.getByRole("main")).toContainElement(screen.getByRole("heading", { name: "Orders" }));
    const nav = screen.getByRole("navigation", { name: "Main" });
    const dashboard = within(nav).getByRole("link", { name: "Dashboard" });
    expect(dashboard).toHaveAttribute("aria-current", "page");
    expect(dashboard).toHaveClass("bg-accent-soft", "font-semibold", "h-8", "rounded-lg", "text-label");
    expect(dashboard).not.toHaveClass("shadow-ls-1");
    const orders = within(nav).getByRole("link", { name: /Orders/ });
    expect(orders).not.toHaveAttribute("aria-current");
    expect(orders).toHaveClass("text-fg-2");
    expect(orders.querySelector("[data-count]")).toHaveTextContent("128");
    expect(within(nav).getByRole("button", { name: "Inventory" })).toBeInTheDocument();
    expect(screen.getByRole("separator")).toBeInTheDocument();
    expect(screen.getByText("M. Reyes")).toBeInTheDocument();
  });

  it("collapses to the rail: icon-only items, counts hidden, group becomes a flyout menu", async () => {
    const user = userEvent.setup();
    render(<App />);
    const aside = screen.getByRole("complementary");
    expect(aside).toHaveClass("w-sidebar");
    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(aside).toHaveClass("w-rail");
    expect(aside).toHaveAttribute("data-collapsed");
    const orders = within(aside).getByRole("link", { name: "Orders" });
    expect(orders.querySelector("[data-count]")).toBeNull();
    expect(orders).toHaveClass("justify-center");
    // The group is now one icon that opens a menu holding its items.
    const groupTrigger = within(aside).getByRole("button", { name: "Production" });
    await user.click(groupTrigger);
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByText("Production")).toBeInTheDocument();
    const item = within(menu).getByRole("menuitem", { name: "Slitters" });
    expect(item.tagName).toBe("A");
    expect(item).toHaveAttribute("href", "/slitters");
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(aside).toHaveClass("w-sidebar");
  });

  it("persists the collapsed state under ls:sidebar-collapsed and reads it back on mount", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App storageKey={SIDEBAR_STORAGE_KEY} />);
    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(window.localStorage.getItem("ls:sidebar-collapsed")).toBe("1");
    unmount();
    render(<App storageKey={SIDEBAR_STORAGE_KEY} />);
    await waitFor(() => expect(screen.getByRole("complementary")).toHaveClass("w-rail"));
  });

  it("does not touch storage when storageKey is null, and honours defaultCollapsed", async () => {
    const user = userEvent.setup();
    render(<App defaultCollapsed />);
    expect(screen.getByRole("complementary")).toHaveClass("w-rail");
    await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(window.localStorage.getItem("ls:sidebar-collapsed")).toBeNull();
  });

  it("opens the mobile drawer from the trigger and closes it when an item is chosen", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    const drawer = await screen.findByRole("dialog", { name: "Navigation" });
    expect(drawer).toHaveAttribute("data-side", "left");
    await user.click(within(drawer).getByRole("button", { name: "Inventory" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("layout='mobile' hides the desktop sidebar and routes the trigger to the drawer", async () => {
    const user = userEvent.setup();
    render(<App layout="mobile" />);
    expect(screen.getByRole("complementary", { hidden: true })).toHaveClass("hidden");
    expect(screen.getByRole("complementary", { hidden: true })).not.toHaveClass("lg:flex");
    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(await screen.findByRole("dialog", { name: "Navigation" })).toBeInTheDocument();
  });

  it("exposes state through useAppShell and throws outside a shell", () => {
    function Probe() {
      const { collapsed, setCollapsed } = useAppShell();
      return (
        <button type="button" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? "collapsed" : "expanded"}
        </button>
      );
    }
    render(
      <App>
        <Probe />
      </App>,
    );
    const btn = screen.getByRole("button", { name: "expanded" });
    act(() => btn.click());
    expect(screen.getByRole("button", { name: "collapsed" })).toBeInTheDocument();
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(/inside <AppShell>/);
    spy.mockRestore();
  });
});

describe("SidebarGroup", () => {
  it("toggles its items with aria-expanded, rotates the chevron and remembers the state", async () => {
    const user = userEvent.setup();
    render(<App />);
    const header = screen.getByRole("button", { name: "Production" });
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(header.querySelector("svg")).toHaveClass("rotate-90");
    expect(screen.getByRole("link", { name: "Slitters" })).toBeInTheDocument();
    await user.click(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
    expect(header.querySelector("svg")).not.toHaveClass("rotate-90");
    expect(screen.queryByRole("link", { name: "Slitters" })).not.toBeInTheDocument();
    expect(window.localStorage.getItem("ls:test-group")).toBe("0");
  });
});

describe("SidebarItem", () => {
  it("renders the child element with asChild and forwards refs and className", () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <App>
        <SidebarNav label="Secondary">
          <SidebarItem ref={ref} asChild icon={<Boxes />} label="Coils" count={12} className="px-9">
            <a href="/coils" data-router-link="" />
          </SidebarItem>
        </SidebarNav>
      </App>,
    );
    const link = screen.getByRole("link", { name: /Coils/ });
    expect(link).toHaveAttribute("data-router-link");
    expect(link).toHaveClass("px-9");
    expect(link).not.toHaveClass("px-2.5");
    expect(link).toHaveTextContent("12");
    expect(ref.current).toBe(link);
  });

  it("disabled items are inert", () => {
    render(
      <App>
        <SidebarNav label="Secondary">
          <SidebarItem icon={<Boxes />} label="Archive" onClick={() => {}} disabled />
        </SidebarNav>
      </App>,
    );
    expect(screen.getByRole("button", { name: "Archive" })).toBeDisabled();
  });
});

describe("SidebarTrigger", () => {
  it("uses the viewport to pick collapse vs drawer in auto mode", async () => {
    const user = userEvent.setup();
    const original = window.matchMedia;
    window.matchMedia = ((q: string) => ({ ...original(q), matches: true })) as typeof window.matchMedia;
    render(
      <App>
        <SidebarTrigger />
      </App>,
    );
    const triggers = screen.getAllByRole("button", { name: "Collapse sidebar" });
    await user.click(triggers[triggers.length - 1]!);
    expect(screen.getByRole("complementary")).toHaveClass("w-rail");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    window.matchMedia = original;
  });
});

describe("Sidebar (Dec 20 picks)", () => {
  it("is the beige column, 208px folding to 56px, with Collapse at its foot", async () => {
    const user = userEvent.setup();
    render(<App />);
    const aside = screen.getByRole("complementary");
    expect(aside).toHaveClass("bg-surface-2", "border-r", "border-line", "w-sidebar", "hidden", "lg:flex");
    const collapse = within(aside).getByRole("button", { name: "Collapse sidebar" });
    expect(collapse).toHaveTextContent("Collapse");
    await user.click(collapse);
    expect(aside).toHaveClass("w-rail");
    expect(within(aside).getByRole("button", { name: "Expand sidebar" })).not.toHaveTextContent("Collapse");
  });

  it("an area group shows the area's dot before its name", () => {
    render(
      <App
        sidebar={
          <Sidebar brand={<span>LineSight</span>}>
            <SidebarGroup label="Sales" area="sales" icon={<ListOrdered />}>
              <SidebarItem icon={<ListOrdered />} label="Sales Orders" href="/sales-orders" />
            </SidebarGroup>
          </Sidebar>
        }
      />,
    );
    const header = screen.getByRole("button", { name: "Sales" });
    expect(header.querySelector("[data-area-dot]")).toHaveClass("bg-area-sales", "rounded-full", "size-2");
  });

  it("the folded strip keeps a search icon that opens the top-bar search", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const { rerender } = render(<App sidebar={<Sidebar brand={<span>LineSight</span>} onSearch={onSearch}><Nav /></Sidebar>} />);
    expect(within(screen.getByRole("complementary")).queryByRole("button", { name: "Search" })).toBeNull();
    rerender(<App defaultCollapsed sidebar={<Sidebar brand={<span>LineSight</span>} onSearch={onSearch}><Nav /></Sidebar>} />);
    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    await user.click(within(screen.getByRole("complementary")).getByRole("button", { name: "Search" }));
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("an attention count is the orange number", () => {
    render(
      <App>
        <SidebarNav label="Secondary">
          <SidebarItem icon={<Boxes />} label="To approve" href="/approve" count={3} attention />
        </SidebarNav>
      </App>,
    );
    expect(screen.getByRole("link", { name: /To approve/ }).querySelector("[data-waiting]")).toHaveClass("bg-attention");
  });
});

describe("TopBar and its pieces", () => {
  it("is 64px from 1024px up with one search box at the left and actions at the right", () => {
    render(
      <App topBar={<TopBar search={<TopBarSearch />} actions={<><NotificationBell count={3} /><ProfileButton name="Sam Ortiz" /></>} />} />,
    );
    const bar = document.querySelector("[data-top-bar]")!;
    expect(bar).toHaveClass("h-16", "hidden", "lg:flex", "border-b");
    const search = screen.getByRole("button", { name: /Search or ask Lincoln/ });
    expect(search).toHaveClass("h-11", "rounded-lg", "bg-surface-card");
    expect(search).toHaveTextContent("⌘K");
    expect(screen.getByRole("button", { name: "Notifications, 3 new" })).toHaveClass("size-9", "rounded-full");
    const profile = screen.getByRole("button", { name: "Account: Sam Ortiz" });
    expect(profile).toHaveTextContent("SO");
    expect(profile).toHaveClass("size-9", "rounded-full", "bg-accent", "text-accent-fg");
  });

  it("the bell's count is orange in the corner, hidden at 0, capped at 99+", () => {
    const { rerender } = render(<NotificationBell count={0} />);
    expect(screen.getByRole("button", { name: "Notifications" }).querySelector("[data-waiting]")).toBeNull();
    rerender(<NotificationBell count={140} size="phone" />);
    const bell = screen.getByRole("button", { name: "Notifications, 140 new" });
    expect(bell).toHaveClass("size-11", "rounded-lg");
    expect(bell.querySelector("[data-waiting]")).toHaveTextContent("99+");
  });

  it("the search icon variant is a 44px button for the phone bar", () => {
    render(<TopBarSearch variant="icon" />);
    expect(screen.getByRole("button", { name: "Search or ask Lincoln" })).toHaveClass("size-11");
  });
});

describe("Phone layout", () => {
  it("the white top bar opens the menu drawer, shows the area square and the section name", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<App mobileTopBar={<MobileTopBar title="Sales Orders" area="sales" onBack={onBack} />} />);
    const bar = document.querySelector("[data-mobile-top-bar]")!;
    expect(bar).toHaveClass("bg-surface-card", "lg:hidden");
    expect(bar.querySelector("[data-area-dot]")).toHaveClass("bg-area-sales");
    expect(screen.getByText("Sales Orders")).toHaveClass("font-display", "text-base", "font-semibold");
    await user.click(within(bar as HTMLElement).getByRole("button", { name: "Back" }));
    expect(onBack).toHaveBeenCalled();
    await user.click(within(bar as HTMLElement).getByRole("button", { name: "Open navigation" }));
    expect(await screen.findByRole("dialog", { name: "Navigation" })).toBeInTheDocument();
  });

  it("four tabs and More along the bottom; More opens the drawer", async () => {
    const user = userEvent.setup();
    render(
      <App
        tabBar={
          <MobileTabBar>
            <MobileTab icon={<Home />} label="Home" href="/" active />
            <MobileTab icon={<ListOrdered />} label="Orders" href="/orders" />
          </MobileTabBar>
        }
      />,
    );
    const bar = screen.getByRole("navigation", { name: "Tabs" });
    expect(bar).toHaveClass("md:hidden", "border-t");
    const home = within(bar).getByRole("link", { name: "Home" });
    expect(home).toHaveAttribute("aria-current", "page");
    expect(home).toHaveClass("text-fg", "text-2xs", "min-h-11");
    expect(within(bar).getByRole("link", { name: "Orders" })).toHaveClass("text-fg-3");
    await user.click(within(bar).getByRole("button", { name: "More" }));
    expect(await screen.findByRole("dialog", { name: "Navigation" })).toBeInTheDocument();
  });

  it("drawer rows are 44px tall", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    const drawer = await screen.findByRole("dialog", { name: "Navigation" });
    expect(within(drawer).getByRole("button", { name: "Inventory" })).toHaveClass("h-11", "text-base");
  });
});

describe("Chat column", () => {
  function ChatApp(props: Partial<AppShellProps>) {
    return (
      <App
        sidebar={
          <Sidebar brand={<span>LineSight</span>}>
            <SidebarNav>
              <SidebarChatItem />
            </SidebarNav>
          </Sidebar>
        }
        chat={<ChatColumn>Ask about an order</ChatColumn>}
        {...props}
      />
    );
  }

  it("'Chat' in the menu opens Lincoln in a column beside the page and closes it again", async () => {
    const user = userEvent.setup();
    render(<ChatApp />);
    expect(screen.queryByText("Ask about an order")).not.toBeInTheDocument();
    const chat = screen.getByRole("button", { name: "Chat" });
    await user.click(chat);
    const column = screen.getByRole("complementary", { name: "Lincoln" });
    expect(column).toHaveClass("lg:static", "lg:w-[380px]", "xl:w-[440px]", "lg:border-r");
    expect(chat).toHaveAttribute("aria-pressed", "true");
    expect(chat).toHaveClass("bg-accent-soft");
    expect(screen.getByRole("main")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close chat" }));
    expect(screen.queryByRole("complementary", { name: "Lincoln" })).not.toBeInTheDocument();
  });

  it("can be controlled", () => {
    const onChange = vi.fn();
    render(<ChatApp chatOpen onChatOpenChange={onChange} />);
    expect(screen.getByRole("complementary", { name: "Lincoln" })).toBeInTheDocument();
    act(() => screen.getByRole("button", { name: "Close chat" }).click());
    expect(onChange).toHaveBeenCalledWith(false);
  });
});

describe("HelpButton", () => {
  it("is a 44px round button, bottom right", () => {
    render(<HelpButton />);
    expect(screen.getByRole("button", { name: "Get help" })).toHaveClass("fixed", "bottom-4", "right-4", "size-11", "rounded-full");
  });
});
