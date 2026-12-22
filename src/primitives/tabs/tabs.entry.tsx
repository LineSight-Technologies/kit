import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { PageHeader } from "../../patterns/page/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

const meta = MANIFEST.find((m) => m.id === "tabs")!;

const panel = "text-sm text-fg-2";

export const tabsEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Underline, with counts in brackets",
      wide: true,
      render: () => (
        <Tabs defaultValue="open" className="w-full">
          <TabsList>
            <TabsTrigger value="open" count={12}>
              Open
            </TabsTrigger>
            <TabsTrigger value="scheduled" count={17}>
              Scheduled
            </TabsTrigger>
            <TabsTrigger value="shipped" count={1204}>
              Shipped
            </TabsTrigger>
            <TabsTrigger value="archived" disabled>
              Archived
            </TabsTrigger>
          </TabsList>
          <TabsContent value="open" className={panel}>
            12 open orders across 9 customers.
          </TabsContent>
          <TabsContent value="scheduled" className={panel}>
            17 orders on this week's schedules.
          </TabsContent>
          <TabsContent value="shipped" className={panel}>
            1,204 shipped this quarter.
          </TabsContent>
        </Tabs>
      ),
      code: `<Tabs defaultValue="open">\n  <TabsList>\n    <TabsTrigger value="open" count={12}>Open</TabsTrigger>       {/* Open (12) */}\n    <TabsTrigger value="scheduled" count={17}>Scheduled</TabsTrigger>\n  </TabsList>\n  <TabsContent value="open">…</TabsContent>\n</Tabs>`,
    },
    {
      title: "A tab whose records wait for you: the orange number",
      wide: true,
      render: () => (
        <Tabs defaultValue="all" className="w-full">
          <TabsList>
            <TabsTrigger value="all" count={86}>
              All
            </TabsTrigger>
            <TabsTrigger value="approve" count={3} attention>
              To approve
            </TabsTrigger>
            <TabsTrigger value="paid" count={41}>
              Paid
            </TabsTrigger>
          </TabsList>
          <TabsContent value="all" className={panel}>
            86 bills this month.
          </TabsContent>
          <TabsContent value="approve" className={panel}>
            3 bills wait for your approval.
          </TabsContent>
          <TabsContent value="paid" className={panel}>
            41 paid.
          </TabsContent>
        </Tabs>
      ),
      code: `<TabsTrigger value="approve" count={3} attention>To approve</TabsTrigger>`,
    },
    {
      title: "Record page: tabs under the header band",
      wide: true,
      render: () => (
        <Tabs defaultValue="orders" className="w-full">
          <PageHeader
            title="Apex Fabrication"
            area="sales"
            path={[{ label: "Customers", href: "#customers" }]}
            tabs={
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="orders" count={12}>
                  Orders
                </TabsTrigger>
                <TabsTrigger value="pricing">Pricing</TabsTrigger>
                <TabsTrigger value="contacts" count={3}>
                  Contacts
                </TabsTrigger>
              </TabsList>
            }
          />
        </Tabs>
      ),
      code: `<Tabs value={tab} onValueChange={setTab}>\n  <PageHeader title="Apex Fabrication" area="sales" tabs={<TabsList>…</TabsList>} />\n  <TabsContent value="orders">…</TabsContent>\n</Tabs>`,
    },
    {
      title: "Floor size: 48px row, 16px words",
      render: () => (
        <Tabs defaultValue="slit">
          <TabsList size="floor">
            <TabsTrigger value="slit" count={4}>
              To slit
            </TabsTrigger>
            <TabsTrigger value="pack" count={2}>
              To pack
            </TabsTrigger>
            <TabsTrigger value="done">Done</TabsTrigger>
          </TabsList>
        </Tabs>
      ),
      code: `<TabsList size="floor">…</TabsList>`,
    },
    {
      title: "Pill (deprecated): now the joined strip",
      render: () => (
        <Tabs defaultValue="coils">
          <TabsList variant="pill">
            <TabsTrigger value="coils">Coils</TabsTrigger>
            <TabsTrigger value="patterns">Patterns</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
        </Tabs>
      ),
      code: `<TabsList variant="pill">…</TabsList>  {/* views inside a card: Segmented */}`,
    },
  ],
  props: [
    { name: "TabsList.variant", type: "'underline' | 'pill'", default: "'underline'", description: "Every row of tabs is the underline row. `pill` is deprecated and draws the joined strip." },
    { name: "TabsList.size", type: "'default' | 'floor'", default: "'default'", description: "Floor screens: a 48px row, 16px words, 20px icons." },
    { name: "TabsTrigger.count", type: "number", description: "Written after the label in brackets, in the label's color: Open (12)." },
    { name: "TabsTrigger.attention", type: "boolean", default: "false", description: "The records behind the tab wait for the person (To approve): the count becomes the orange number. Nowhere else." },
    { name: "TabsTrigger.icon", type: "ReactNode", description: "Leading lucide icon, 16px (20px at floor size)." },
    { name: "value / onValueChange", type: "string / (value) => void", description: "Controlled mode on `Tabs`; `defaultValue` for uncontrolled." },
  ],
};
