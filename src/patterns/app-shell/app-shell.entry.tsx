import {
  Bot,
  Boxes,
  ClipboardList,
  FileText,
  Home,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Moon,
  Plus,
  Receipt,
  Scissors,
  Settings,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { cn } from "../../lib/cn";
import { Button } from "../../primitives/button/button";
import { DropdownMenuItem, DropdownMenuSeparator } from "../../primitives/dropdown-menu/dropdown-menu";
import { EmptyState } from "../empty-state/empty-state";
import { Page, PageHeader } from "../page/page";
import {
  AppShell,
  ChatColumn,
  HelpButton,
  MobileTab,
  MobileTabBar,
  MobileTopBar,
  NotificationBell,
  ProfileMenu,
  Sidebar,
  SidebarChatItem,
  SidebarGroup,
  SidebarItem,
  SidebarNav,
  TopBar,
  TopBarSearch,
  type AppShellProps,
} from "./app-shell";

const meta = MANIFEST.find((m) => m.id === "app-shell")!;

function Brand() {
  return <span className="truncate font-display text-lg font-semibold tracking-ls-display text-fg">LineSight</span>;
}

function Mark() {
  return <span className="flex size-7 items-center justify-center rounded-md bg-accent text-sm font-semibold text-accent-fg">L</span>;
}

function DemoNav() {
  return (
    <>
      <SidebarNav>
        <SidebarItem icon={<Home />} label="Home" href="#app-shell" />
        <SidebarItem icon={<LayoutDashboard />} label="Dashboard" href="#app-shell" />
        <SidebarChatItem />
      </SidebarNav>
      <SidebarGroup label="Sales" area="sales" icon={<ListOrdered />}>
        <SidebarItem icon={<ListOrdered />} label="Sales Orders" href="#app-shell" active />
        <SidebarItem icon={<FileText />} label="Quotes" href="#app-shell" />
        <SidebarItem icon={<Users />} label="Customers" href="#app-shell" />
      </SidebarGroup>
      <SidebarGroup label="Production" area="production" icon={<Scissors />}>
        <SidebarItem icon={<ClipboardList />} label="Plan Runs" href="#app-shell" />
        <SidebarItem icon={<Scissors />} label="Work Orders" href="#app-shell" />
      </SidebarGroup>
      <SidebarGroup label="Materials" area="materials" icon={<Boxes />}>
        <SidebarItem icon={<Boxes />} label="Inventory" href="#app-shell" />
      </SidebarGroup>
      <SidebarGroup label="Logistics" area="logistics" icon={<Truck />} defaultOpen={false}>
        <SidebarItem icon={<Truck />} label="Shipments" href="#app-shell" />
      </SidebarGroup>
      <SidebarGroup label="Finance" area="finance" icon={<Receipt />} defaultOpen={false}>
        <SidebarItem icon={<Receipt />} label="Bills" href="#app-shell" count={3} attention />
      </SidebarGroup>
    </>
  );
}

function Profile() {
  return (
    <ProfileMenu name="Sam Ortiz" email="sam@example.com">
      <DropdownMenuItem>Language: English</DropdownMenuItem>
      <DropdownMenuItem>
        <Moon /> Dark
      </DropdownMenuItem>
      <DropdownMenuItem>
        <Settings /> Account settings
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem>
        <LogOut /> Sign out
      </DropdownMenuItem>
    </ProfileMenu>
  );
}

function MiniApp({ className, ...props }: Partial<AppShellProps>) {
  return (
    <div className={cn("h-[600px] w-full overflow-hidden rounded-lg border border-line", className)}>
      <AppShell
        toaster={false}
        storageKey={null}
        className="h-full"
        sidebar={
          <Sidebar brand={<Brand />} mark={<Mark />} onSearch={() => {}}>
            <DemoNav />
          </Sidebar>
        }
        topBar={
          <TopBar
            search={<TopBarSearch />}
            actions={
              <>
                <Button variant="outline" size="sm" leadingIcon={<Sparkles />}>
                  New order from email
                </Button>
                <NotificationBell count={3} />
                <Profile />
              </>
            }
          />
        }
        mobileTopBar={
          <MobileTopBar
            title="Sales Orders"
            area="sales"
            actions={
              <>
                <TopBarSearch variant="icon" />
                <NotificationBell count={3} size="phone" />
                <Profile />
              </>
            }
          />
        }
        tabBar={
          <MobileTabBar>
            <MobileTab icon={<Home />} label="Home" href="#app-shell" />
            <MobileTab icon={<ListOrdered />} label="Orders" href="#app-shell" active />
            <MobileTab icon={<Boxes />} label="Inventory" href="#app-shell" />
            <MobileTab icon={<Scissors />} label="Work" href="#app-shell" />
          </MobileTabBar>
        }
        chat={
          <ChatColumn actions={<Button variant="ghost" size="sm">New chat</Button>}>
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center gap-2 text-fg-3">
                <Bot className="size-4" /> Lincoln
              </div>
              <p className="text-fg">SO 10234 for Apex Fabrication ships by Dec 22. Coil M410074 is set aside for it on SL-62.</p>
            </div>
          </ChatColumn>
        }
        help={<HelpButton className="absolute" />}
        {...props}
      >
        <Page width="full">
          <PageHeader title="Sales Orders" area="sales" actions={<Button leadingIcon={<Plus />}>New order</Button>} />
          <div className="rounded-lg border border-line bg-surface-card">
            <EmptyState title="No open orders" hint="Orders you take show up here." />
          </div>
        </Page>
      </AppShell>
    </div>
  );
}

export const appShellEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Desk: the beige menu, the 64px top bar with one search box",
      wide: true,
      render: () => <MiniApp className="relative" />,
      code: `<AppShell
  sidebar={
    <Sidebar brand={<Logo />} mark={<LogoMark />} onSearch={openSearch}>
      <SidebarNav>
        <SidebarItem icon={<Home />} label="Home" asChild><Link to="/" /></SidebarItem>
        <SidebarChatItem />                                   {/* opens Lincoln beside the page */}
      </SidebarNav>
      <SidebarGroup label="Sales" area="sales" icon={<ListOrdered />}>
        <SidebarItem icon={<ListOrdered />} label="Sales Orders" asChild active><Link to="/sales-orders" /></SidebarItem>
      </SidebarGroup>
    </Sidebar>
  }
  topBar={<TopBar search={<TopBarSearch onClick={openSearch} />} actions={<><Button variant="outline" size="sm">New order from email</Button><NotificationBell count={unread} /><ProfileMenu name={user.name} email={user.email}>…</ProfileMenu></>} />}
  mobileTopBar={<MobileTopBar title={section} area={area} actions={<><TopBarSearch variant="icon" /><NotificationBell size="phone" count={unread} /><ProfileMenu … /></>} />}
  tabBar={<MobileTabBar>{fourTabs}</MobileTabBar>}
  chat={<ChatColumn footer={<Composer />}>…</ChatColumn>}
  help={<HelpButton onClick={openHelp} />}
  commandMenu={<CommandMenu … />}
>
  <Outlet />
</AppShell>`,
    },
    {
      title: "Folded to the 56px strip, with Lincoln's chat open beside the page",
      wide: true,
      render: () => <MiniApp className="relative" defaultCollapsed defaultChatOpen />,
      code: `// Folded state persists under localStorage "ls:sidebar-collapsed".
const { collapsed, setCollapsed, chatOpen, setChatOpen } = useAppShell();`,
    },
    {
      title: "Phone: white top bar, four tabs and More, menu drawer",
      render: () => <MiniApp layout="mobile" className="relative w-[390px]" help={<HelpButton className="absolute bottom-20" />} />,
      code: `// Below 1024px: MobileTopBar and the drawer; below 768px: MobileTabBar too.
// layout="mobile" forces the phone layout (this example); apps leave it on "auto".`,
    },
  ],
  props: [
    { name: "sidebar", type: "ReactNode", description: "A Sidebar: the beige column, 208px, folding to a 56px strip of icons." },
    { name: "topBar", type: "ReactNode", description: "A TopBar: 64px over the page from 1024px up, the one search box at the left." },
    { name: "mobileTopBar / tabBar", type: "ReactNode", description: "MobileTopBar (white, below 1024px) and MobileTabBar (four tabs and More, below 768px). Every button 44px." },
    { name: "chat", type: "ReactNode", description: "A ChatColumn: Lincoln in a column between the menu and the page (380px, 440px from 1280px); full screen on phones. The only side panel besides scheduling." },
    { name: "help", type: "ReactNode", description: "A HelpButton, bottom right. Its place is being redesigned." },
    { name: "defaultChatOpen / chatOpen / onChatOpenChange", type: "boolean / boolean / (open) => void", description: "Chat state, uncontrolled or controlled." },
    { name: "commandMenu", type: "ReactNode", description: "A CommandMenu, mounted once here; the top-bar search opens it." },
    { name: "defaultCollapsed / storageKey", type: "boolean / string | null", default: "false / 'ls:sidebar-collapsed'", description: "Folded at first; where the folded state persists." },
    { name: "layout", type: "'auto' | 'mobile'", default: "'auto'", description: "auto switches at 1024px; mobile always uses the phone layout." },
    { name: "Sidebar.brand / mark / footer / onSearch", type: "ReactNode / ReactNode / ReactNode / () => void", description: "Logo, its folded stand-in, a footer slot, and the search icon the folded strip keeps." },
    { name: "SidebarGroup.area", type: "PageArea", description: "The area's paint as a small dot before the group's name." },
    { name: "SidebarItem.active / count / attention", type: "boolean / number / boolean", description: "Current page bold on a light gray tint; a count, orange when it is things waiting for you." },
    { name: "SidebarChatItem", type: "SidebarItem props", description: "'Chat': opens and closes the chat column; chosen while open." },
    { name: "NotificationBell", type: "count?, size?: 'desk' | 'phone'", description: "36px circle (44px square on phones); unread count orange in the corner." },
    { name: "ProfileMenu / ProfileButton", type: "name, email?, children", description: "36px black circle with initials; the menu holds language, light or dark, account settings, sign out." },
    { name: "useAppShell()", type: "{ collapsed, setCollapsed, mobileOpen, setMobileOpen, layout, chatOpen, setChatOpen }", description: "Shell state for anything outside the Sidebar." },
  ],
};
