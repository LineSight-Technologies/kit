import { Copy, Printer, Trash2 } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { StatusText } from "../../primitives/badge/status";
import { Count } from "../../primitives/count/count";
import { ActionMenu } from "../../primitives/dropdown-menu/dropdown-menu";
import { PropertyGroup, PropertyList, RecordFields } from "../detail-panel/detail-panel";
import { Page, PageGrid, PageHeader, PageSection } from "./page";

const meta = MANIFEST.find((m) => m.id === "page")!;

const frame = "w-full overflow-hidden rounded-lg border border-line bg-surface";

const lines = [
  ["1", `0.0598 × 48" HDG`, "12,000 lbs", "$0.62/lb"],
  ["2", `0.0598 × 11.75" HDG`, "8,400 lbs", "$0.64/lb"],
  ["3", `0.0747 × 36" CR`, "6,250 lbs", "$0.58/lb"],
];

function LineList() {
  return (
    <div className="flex flex-col text-sm">
      {lines.map(([n, spec, weight, price]) => (
        <div key={n} className="grid grid-cols-[2rem_1fr_7rem_6rem] items-center gap-3 border-b border-line py-2 last:border-b-0">
          <span className="tabular-nums text-fg-3">{n}</span>
          <span className="text-fg">{spec}</span>
          <span className="text-right tabular-nums text-fg-2">{weight}</span>
          <span className="text-right tabular-nums text-fg-2">{price}</span>
        </div>
      ))}
    </div>
  );
}

function RecordPage() {
  return (
    <div className={frame}>
      <Page width="record">
        <PageHeader
          back={{ href: "#page" }}
          path={[{ label: "Sales Orders", href: "#page" }]}
          title="SO 10234"
          area="sales"
          actions={
            <>
              <Button variant="outline" leadingIcon={<Printer />}>
                Print
              </Button>
              <Button>Ship</Button>
              <ActionMenu
                items={[
                  { label: "Copy order", icon: <Copy />, onSelect: () => {} },
                  { separator: true },
                  { label: "Cancel order", icon: <Trash2 />, destructive: true, onSelect: () => {} },
                ]}
              />
            </>
          }
        />
        <RecordFields title="Order details" onEdit={() => {}} editLabel="Edit order">
          <PropertyGroup
            title="Order"
            items={[
              { label: "Status", value: <StatusText status="open" muted={false} /> },
              { label: "Ordered", value: "Dec 6, 2026" },
              { label: "Ship by", value: "Dec 22, 2026" },
              { label: "Salesperson", value: "Lee Park" },
            ]}
          />
          <PropertyGroup
            title="Customer"
            items={[
              { label: "Customer", value: "Apex Fabrication" },
              { label: "Customer PO", value: "44817" },
              { label: "Contact", value: "Sam Ortiz" },
              { label: "Terms", value: "Net 30" },
            ]}
          />
          <PropertyGroup
            title="Shipping"
            items={[
              { label: "Ship to", value: "Dock 3, 1180 Mill Rd, Gary, IN 46402", span: 2 },
              { label: "Ship via", value: "Our truck" },
              { label: "Freight", value: null },
            ]}
          />
        </RecordFields>
        <PageSection
          variant="card"
          title={
            <>
              Lines <Count count={3} />
            </>
          }
          actions={<Button variant="outline" size="sm">Add line</Button>}
        >
          <LineList />
        </PageSection>
      </Page>
    </div>
  );
}

function StickyDemo() {
  return (
    <div className={`${frame} h-[320px] overflow-y-auto`}>
      <Page>
        <PageHeader sticky title="Inventory" area="materials" actions={<Button variant="outline">Export</Button>} />
        <PageSection title="Bay 4">
          <div className="flex flex-col gap-2 text-sm text-fg-2">
            {Array.from({ length: 18 }, (_, i) => (
              <span key={i} className="tabular-nums">
                M4100{74 + i} · 0.0598 × 48&quot; HDG · {(41000 + i * 137).toLocaleString("en-US")} lbs
              </span>
            ))}
          </div>
        </PageSection>
      </Page>
    </div>
  );
}

export const pageEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Record page: Back, the list path, the band, then the record in a 1024px column",
      wide: true,
      render: () => <RecordPage />,
      code: `<Page width="record">
  <PageHeader
    back={{ href: backHref }}                       // reads "Back", never the list's name
    path={[{ label: "Sales Orders", href: "/sales-orders" }]}
    title="SO 10234"
    area="sales"
    actions={<><Button variant="outline">Print</Button><Button>Ship</Button><ActionMenu items={…} /></>}
  />
  <RecordFields title="Order details" onEdit={edit}>
    <PropertyGroup title="Order" items={[{ label: "Status", value: <StatusText status={order.status} muted={false} /> }, …]} />
  </RecordFields>
  <PageSection variant="card" title={<>Lines <Count count={lines.length} /></>} actions={<Button variant="outline" size="sm">Add line</Button>}>…</PageSection>
</Page>`,
    },
    {
      title: "Full-page list with room for actions",
      wide: true,
      render: () => (
        <div className={frame}>
          <Page width="full">
            <PageHeader title="Sales Orders" area="sales" density="comfortable" actions={<Button>New order</Button>} />
            <div className="h-24 rounded-lg border border-line bg-surface-card" />
          </Page>
        </div>
      ),
      code: `<Page width="full">
  <PageHeader title="Sales Orders" area="sales" density="comfortable" actions={<Button>New order</Button>} />
  <Toolbar … />
  <DataTable … />
</Page>`,
    },
    {
      title: "Every area's band",
      wide: true,
      render: () => (
        <div className="flex w-full flex-col gap-3">
          {(["overview", "sales", "production", "materials", "logistics", "finance", "system"] as const).map((area) => (
            <PageHeader key={area} title={area[0]!.toUpperCase() + area.slice(1)} area={area} />
          ))}
        </div>
      ),
      code: `<PageHeader title="Work Orders" area="production" />`,
    },
    {
      title: "Sections: a thin line above each, white cards, the pale amber warning card, a box",
      wide: true,
      render: () => (
        <div className={frame}>
          <Page width="record">
            <PageHeader title="SL-62" area="production" />
            <PageSection title="Today">
              <p className="text-sm text-fg-2">Three work orders released, one waiting for a knife change.</p>
            </PageSection>
            <PageSection title="Crew">
              <PropertyList columns={4} items={[{ label: "Lead", value: "M. Reyes" }, { label: "Shift", value: "Day" }, { label: "Helpers", value: "2" }]} />
            </PageSection>
            <PageGrid>
              <PageSection variant="card" title="Knife setup" actions={<Button variant="outline" size="sm">Change</Button>}>
                <PropertyList items={[{ label: "Arbor", value: `4"` }, { label: "Knives", value: "12" }]} />
              </PageSection>
              <PageSection variant="card" tone="warn" title="Credit hold">
                <p className="text-sm">Barrett Steel is $4,210.00 over its limit. Shipping asks for an override.</p>
              </PageSection>
            </PageGrid>
            <PageSection variant="card" title="Bill to and ship to">
              <PageGrid>
                <PageSection variant="box" title="Bill to">
                  <p className="text-sm text-fg">Delta Machine, 400 Foundry Ave, Peoria, IL</p>
                </PageSection>
                <PageSection variant="box" title="Ship to">
                  <p className="text-sm text-fg">Dock 3, 1180 Mill Rd, Gary, IN</p>
                </PageSection>
              </PageGrid>
            </PageSection>
          </Page>
        </div>
      ),
      code: `<PageSection title="Today">…</PageSection>                       {/* thin line above, 18px heading */}
<PageSection variant="card" title="Knife setup" actions={…}>…</PageSection>
<PageSection variant="card" tone="warn" title="Credit hold">…</PageSection>
<PageSection variant="box" title="Bill to">…</PageSection>          {/* beige outline, no fill */}`,
    },
    {
      title: "Sticky header",
      render: () => <StickyDemo />,
      code: `<PageHeader sticky title="Inventory" actions={…} />`,
    },
  ],
  props: [
    { name: "Page.width", type: "'default' | 'record' | 'full'", default: "'default'", description: "default: up to max-w-page (lists). record: the centered 1024px column for record and form pages. full: edge to edge." },
    { name: "PageHeader.title", type: "ReactNode", description: "The page title and path share a display size." },
    {
      name: "PageHeader.density",
      type: "'compact' | 'comfortable'",
      default: "'compact'",
      description: "Comfortable gives full pages a 38px title, a 28px title on phones and more room for actions. The three record layouts use it by default. Plain headers stay compact.",
    },
    { name: "PageHeader.area", type: "'overview' | 'sales' | 'production' | 'materials' | 'logistics' | 'finance' | 'system'", default: "'overview'", description: "Whose paint tints the band, at 13%." },
    { name: "PageHeader.path", type: "{ label, href? }[]", description: "The list a record belongs to, before the title at the title's size: Sales Orders / SO 10234. Hidden on phones." },
    { name: "PageHeader.back", type: "{ href?, onClick?, label? }", description: "Small gray words above the band reading 'Back'. `label` is only the accessible name." },
    { name: "PageHeader.status", type: "string", description: "Status in gray words beside the title. A record's own status goes in its fields instead (StatusText as the first field of the top group)." },
    { name: "PageHeader.meta", type: "ReactNode", description: "One gray line under the title (record pages)." },
    { name: "PageHeader.badges / actions", type: "ReactNode", description: "HOT/TOLL after the status; actions at the right, wrapping under on narrow screens." },
    { name: "PageHeader.variant", type: "'band' | 'plain'", default: "'band'", description: "plain drops the tint (inside a pop-up)." },
    { name: "PageHeader.tabs", type: "ReactNode", description: "A TabsList under the band." },
    { name: "PageHeader.sticky", type: "boolean", default: "false", description: "Sticks to the top of the scroll area and shows a hairline once content scrolls under it." },
    { name: "PageSection.variant", type: "'plain' | 'card' | 'box'", default: "'plain'", description: "plain: a thin line above, 18px heading. card: the white card, 16px title, one button at the right. box: beige outline, no fill, inside a card or pop-up." },
    { name: "PageSection.tone", type: "'default' | 'warn' | 'danger'", default: "'default'", description: "Card only. warn turns the whole card pale amber (may override); danger pale red (hard stop)." },
    { name: "PageGrid.columns", type: "2 | 3", default: "2", description: "Sections side by side from md (and xl for three)." },
  ],
};
