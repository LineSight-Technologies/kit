import type { ReactNode } from "react";
import { FileText, Image as ImageIcon, Paperclip, Pencil, Trash2 } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Checkbox } from "../../primitives/checkbox/checkbox";
import { ActionMenu } from "../../primitives/dropdown-menu/dropdown-menu";
import { StatusBadge } from "../../primitives/badge/status";
import { List, ListRow, RowCount } from "./list";

const meta = MANIFEST.find((m) => m.id === "list")!;

const rowActions = [
  { label: "Rename", icon: <Pencil />, onSelect: () => {} },
  { separator: true as const },
  { label: "Remove", icon: <Trash2 />, destructive: true, onSelect: () => {} },
];

/** A white card, as a record page draws one. */
function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="w-full max-w-xl rounded-lg border border-line bg-surface-card p-5">
      <h3 className="mb-2 text-base font-semibold text-fg">{title}</h3>
      {children}
    </div>
  );
}

export const listEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Documents on a record: thin lines between rows, no box, the file name is the orange link",
      render: () => (
        <Card title="Attachments (3)">
          <List>
            <ListRow leading={<FileText />} title="Mill cert M410074.pdf" titleHref="#list" meta="Added by Dana · Dec 18, 2026" trailing={<ActionMenu items={rowActions} />} />
            <ListRow leading={<Paperclip />} title="Packing list PO 4.pdf" titleHref="#list" meta="Added by Sam · Dec 19, 2026" trailing={<ActionMenu items={rowActions} />} />
            <ListRow leading={<ImageIcon />} title="Damage photo SO 10234.jpg" titleHref="#list" meta="Added by Dana · Dec 20, 2026" trailing={<ActionMenu items={rowActions} />} />
          </List>
        </Card>
      ),
      code: `<List>
  <ListRow leading={<FileText />} title="Mill cert M410074.pdf" titleHref={url} meta="Added by Dana · Dec 18, 2026"
    trailing={<ActionMenu items={…} />} />
</List>`,
    },
    {
      title: "Rows that open a record: the whole row is the link, with an arrow",
      render: () => (
        <Card title="Open orders for Apex Fabrication (3)">
          <List>
            <ListRow href="#list" title="SO 10234" meta={'0.0598 × 48" HDG G90 · ships Dec 22, 2026'} trailing={<StatusBadge status="open" />} />
            <ListRow href="#list" title="SO 10241" meta={'0.0478 × 60" CR · ships Dec 23, 2026'} />
            <ListRow href="#list" title="SO 10247" meta={'0.1196 × 72" HRPO · ships Jan 4, 2027'} />
          </List>
        </Card>
      ),
      code: `<ListRow href={\`/orders/\${o.id}\`} title="SO 10234" meta={'0.0598 × 48" HDG G90 · ships Dec 22, 2026'} />`,
    },
    {
      title: "What needs attention: a small dot, a title with its count, one gray line, an arrow to the records",
      render: () => (
        <Card title="Needs attention">
          <List>
            <ListRow
              href="#list"
              leading={<span aria-hidden="true" className="size-2 rounded-full bg-danger" />}
              title="Orders blocked on steel (2)"
              meta="SO 10234 and SO 10241 have no coil that fits"
            />
            <ListRow
              href="#list"
              leading={<span aria-hidden="true" className="size-2 rounded-full bg-warn" />}
              title="Past-due invoices (3)"
              meta="Oldest INV-3, Barrett Steel, 12 days late"
            />
            <ListRow
              href="#list"
              leading={<span aria-hidden="true" className="size-2 rounded-full bg-warn" />}
              title="Credit holds (1)"
              meta="Delta Machine is over its limit"
            />
          </List>
        </Card>
      ),
      code: `<ListRow href="/orders?blocked" leading={<span aria-hidden className="size-2 rounded-full bg-danger" />}
  title="Orders blocked on steel (2)" meta="SO 10234 and SO 10241 have no coil that fits" />`,
    },
    {
      title: "Tick-box rows, not divided",
      render: () => (
        <Card title="Coils to move">
          <List divided={false}>
            <ListRow leading={<Checkbox defaultChecked aria-label="Select M410074" />} title="M410074" meta={'0.0598 × 48" HDG · 24,180 lbs'} />
            <ListRow leading={<Checkbox aria-label="Select M410075" />} title="M410075" meta={'0.0598 × 48" HDG · 23,960 lbs'} />
          </List>
        </Card>
      ),
      code: `<List divided={false}>
  <ListRow leading={<Checkbox aria-label="Select M410074" />} title="M410074" meta={'0.0598 × 48" HDG · 24,180 lbs'} />
</List>`,
    },
    {
      title: "The gray line under a list",
      render: () => (
        <div className="flex w-full max-w-xl flex-col gap-4">
          <RowCount shown={12} total={40} />
          <RowCount shown={200} total={4512} onLoadMore={() => {}} />
        </div>
      ),
      code: `<RowCount shown={12} total={40} />\n<RowCount shown={200} total={4512} onLoadMore={loadMore} loading={fetching} />`,
    },
    {
      title: "Loading and empty",
      render: () => (
        <div className="grid w-full max-w-3xl grid-cols-2 gap-8">
          <List loading />
          <List />
        </div>
      ),
      code: `<List loading />\n<List empty={<EmptyState title="No documents yet" />} />`,
    },
  ],
  props: [
    { name: "List.divided", type: "boolean", default: "true", description: "Thin lines between rows; never a box around them." },
    { name: "List.loading / empty", type: "boolean / ReactNode", description: "Five placeholder rows; the shared empty message when there are no rows." },
    { name: "ListRow.leading / title / meta / trailing", type: "ReactNode", description: "16px gray icon or a checkbox · 14px title · 12px gray line · a time, a status or an ActionMenu." },
    { name: "ListRow.layout", type: "'stacked' | 'inline'", default: "'stacked'", description: "Meta under the title, or beside it on wide screens." },
    { name: "ListRow.titleHref", type: "string", description: "Only the title is a link, in orange (a document to open)." },
    { name: "ListRow.href / onClick", type: "string / () => void", description: "The whole row opens something: a light band under the pointer; a link with no trailing content shows an arrow." },
    { name: "ListRow.selected / asChild", type: "boolean / boolean", description: "Chosen tint and aria-current; use the child (a router Link) as the row." },
    { name: "RowCount.shown / total / onLoadMore", type: "number / number / () => void", description: "\"12 of 40 rows\" in 12px gray, with a small white Load more while there are more." },
  ],
};
