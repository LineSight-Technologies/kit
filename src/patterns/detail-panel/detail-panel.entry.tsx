import * as React from "react";
import { Wrench } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { StatusText } from "../../primitives/badge/status";
import { Count } from "../../primitives/count/count";
import { TextLink } from "../../primitives/link/link";
import { DetailPanel, Property, PropertyGroup, PropertyList, RecordFields, Timeline, type TimelineEntry } from "./detail-panel";

const meta = MANIFEST.find((m) => m.id === "detail-panel")!;

/** Pinned so relative times in the catalog never drift. */
const NOW = "2026-12-10T14:00:00";

const activity: TimelineEntry[] = [
  { id: "1", at: "2026-12-06T09:12:00", title: "Order received", body: "Customer PO 44817 by email." },
  { id: "2", at: "2026-12-07T15:40:00", title: "Coil M410074 set aside", actor: { name: "Dana Whitfield" } },
  { id: "3", at: "2026-12-08T08:05:00", title: "Planned on SL-62 as WO-07006", actor: { name: "Marcus Reyes" } },
  { id: "4", at: "2026-12-09T16:20:00", title: "Knife change asked for", body: "Setup goes from 4 to 5 cuts.", tone: "warn", icon: <Wrench /> },
  { id: "5", at: "2026-12-10T13:30:00", title: "Slitting started", tone: "success", actor: { name: "Priya Natarajan" } },
];

/** A small text box for the edit example. */
function Box({ label, value, required = false }: { label: string; value: string; required?: boolean }) {
  const id = React.useId();
  const missing = required && !value;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-label text-fg-3">
        {label}
        {required ? <span className="ml-1 text-danger">*</span> : null}
      </label>
      <input
        id={id}
        defaultValue={value}
        aria-invalid={missing || undefined}
        className="h-control rounded-md border border-line-strong bg-surface-card px-3 text-sm text-fg outline-none focus:border-focus aria-[invalid=true]:border-danger"
      />
    </div>
  );
}

function SalesOrderFields() {
  const [editing, setEditing] = React.useState(false);
  return (
    <RecordFields
      title="Order details"
      editing={editing}
      onEdit={() => setEditing(true)}
      editLabel="Edit order"
      onCancel={() => setEditing(false)}
      onSave={() => setEditing(false)}
      stillNeeded={editing ? ["Customer PO"] : undefined}
      className="max-w-record"
    >
      <PropertyGroup title="Order">
        {editing ? (
          <>
            <Box label="Status" value="Open" />
            <Box label="Ordered" value="Dec 6, 2026" />
            <Box label="Ship by" value="Dec 22, 2026" required />
            <Box label="Salesperson" value="Lee Park" />
          </>
        ) : (
          <>
            <Property label="Status" value={<StatusText status="open" muted={false} />} />
            <Property label="Ordered" value="Dec 6, 2026" />
            <Property label="Ship by" value="Dec 22, 2026" />
            <Property label="Salesperson" value="Lee Park" />
          </>
        )}
      </PropertyGroup>
      <PropertyGroup title="Customer">
        {editing ? (
          <>
            <Box label="Customer" value="Apex Fabrication" required />
            <Box label="Customer PO" value="" required />
            <Box label="Contact" value="Sam Ortiz" />
            <Box label="Terms" value="Net 30" />
          </>
        ) : (
          <>
            <Property label="Customer" value={<TextLink href="#customer">Apex Fabrication</TextLink>} />
            <Property label="Customer PO" value={null} />
            <Property label="Contact" value="Sam Ortiz" />
            <Property label="Terms" value="Net 30" />
          </>
        )}
      </PropertyGroup>
      <PropertyGroup title="Shipping">
        {editing ? (
          <>
            <Box label="Ship via" value="Our truck" />
            <Box label="Freight" value="Prepaid" />
          </>
        ) : (
          <>
            <Property label="Ship to" value="Dock 3, 1180 Mill Rd, Gary, IN 46402" span={2} />
            <Property label="Ship via" value="Our truck" />
            <Property label="Freight" value="Prepaid" />
          </>
        )}
      </PropertyGroup>
    </RecordFields>
  );
}

export const detailPanelEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "The sales order layout: fields in named groups, edited in place",
      wide: true,
      render: () => <SalesOrderFields />,
      code: `const [editing, setEditing] = useState(false);

<RecordFields
  title="Order details"
  editing={editing}
  onEdit={() => setEditing(true)}
  editLabel="Edit order"
  onCancel={() => setEditing(false)}
  onSave={save}
  stillNeeded={missing}            // ["Customer PO"]: Save waits
>
  <PropertyGroup title="Order">
    <Property label="Status" value={<StatusText status={order.status} muted={false} />} />   {/* the record's own status: first field */}
    …
  </PropertyGroup>
  <PropertyGroup title="Customer">
    {editing ? <><Field label="Customer" required>…</Field>…</> : <>
      <Property label="Customer" value={<TextLink href={customerUrl}>Apex Fabrication</TextLink>} />
      <Property label="Customer PO" value={order.customerPo} />   {/* null draws the gray dash */}
    </>}
  </PropertyGroup>
  <PropertyGroup title="Shipping" items={[{ label: "Ship to", value: address, span: 2 }, …]} />
</RecordFields>`,
    },
    {
      title: "A record page: the fields card, then the other cards, then History",
      wide: true,
      render: () => (
        <DetailPanel className="max-w-record">
          <RecordFields title="Work order">
            <PropertyGroup
              title="Run"
              items={[
                { label: "Status", value: <StatusText status="in_progress" muted={false} /> },
                { label: "Work order", value: "WO-07006", copyable: true },
                { label: "Line", value: "SL-62" },
                { label: "Coil", value: "M410074", copyable: true },
                { label: "Spec", value: `0.0598 × 48" HDG` },
              ]}
            />
            <PropertyGroup
              title="Dates"
              items={[
                { label: "Planned", value: "Dec 10, 2026, 6:00 AM" },
                { label: "Due", value: "Dec 12, 2026" },
                { label: "Heat number", value: null },
              ]}
            />
          </RecordFields>
          <section className="rounded-lg border border-line bg-surface-card p-6 shadow-ls-1">
            <h2 className="mb-4 font-display text-base font-semibold text-fg">
              History <Count count={5} />
            </h2>
            <Timeline items={activity} now={NOW} />
          </section>
        </DetailPanel>
      ),
      code: `<DetailPanel>
  <RecordFields title="Work order">
    <PropertyGroup title="Run" items={[{ label: "Work order", value: wo.number, copyable: true }, …]} />
  </RecordFields>
  <PageSection variant="card" title="History"><Timeline items={wo.events} /></PageSection>
</DetailPanel>`,
    },
    {
      title: "PropertyList in a pop-up or narrow card: two across",
      render: () => (
        <PropertyList
          columns={2}
          size="compact"
          className="max-w-md"
          items={[
            { label: "Customer", value: "Barrett Steel" },
            { label: "Terms", value: "Net 30" },
            { label: "Ship to", value: "Dock 3, 1180 Mill Rd, Gary, IN 46402", span: 2 },
            { label: "Invoice", value: <TextLink href="#invoice">INV-3</TextLink> },
            { label: "Fax", value: "" },
          ]}
        />
      ),
      code: `<PropertyList columns={2} size="compact" items={[{ label: "Ship to", value: address, span: 2 }, …]} />`,
    },
    {
      title: "Timeline: oldest first",
      render: () => <Timeline items={activity.slice(0, 3)} order="asc" now={NOW} className="max-w-md" />,
      code: `<Timeline items={events} order="asc" />`,
    },
    {
      title: "Timeline: loading and empty",
      render: () => (
        <div className="grid max-w-2xl grid-cols-2 gap-8">
          <Timeline loading />
          <Timeline items={[]} />
        </div>
      ),
      code: `<Timeline loading />\n<Timeline items={[]} />`,
    },
  ],
  props: [
    { name: "RecordFields", type: "title, editing?, onEdit?, editLabel?, onCancel?, onSave?, saveLabel?, saving?, stillNeeded?, actions?", description: "The first white card of a record page. Edit turns its groups into boxes where they are; 'Still needed: …', Cancel and Save sit at its heading. No onEdit, no Edit button." },
    { name: "PropertyGroup", type: "title, items? | children, columns?: 2 | 3 | 4, editing?", description: "A named group: the name in a 136px gray column at the left, the fields four across. While editing (from RecordFields or the prop) its children lay out as a form, four across." },
    { name: "DetailPanel", type: "children", description: "The record body: one column of cards, gap-4. The one name for a record body." },
    { name: "PropertyList.items", type: "{ label, value, span?: 1 | 2 | 4, copyable?, copyValue? }[]", description: "Or pass Property children. 13px gray label over a 14px value; an empty value draws the gray dash." },
    { name: "PropertyList.columns", type: "1 | 2 | 3 | 4", default: "2", description: "Across at lg; two across below. 4 on a record page, 2 in a pop-up." },
    { name: "PropertyList.size", type: "'default' | 'compact'", default: "'default'", description: "Row gap 20px or 16px." },
    { name: "Property.copyable", type: "boolean", default: "false", description: "Copy control on hover; copies copyValue or the text value." },
    { name: "Timeline.items", type: "{ id, at, title, body?, tone?, icon?, actor? }[]", description: "Dots take the tone; an actor renders an Avatar; an icon replaces the dot." },
    { name: "Timeline.order", type: "'desc' | 'asc'", default: "'desc'", description: "Newest first by default." },
    { name: "Timeline.loading / empty / now", type: "boolean / ReactNode / Date | string", description: "Placeholders, empty fallback, and a pinned reference time for relative labels." },
  ],
};
