import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { formatMoney, formatUnitPrice, formatWeight } from "../../lib/format";
import { Button } from "../button/button";
import { EmptyValue } from "../empty-value/empty-value";
import { IconButton } from "../icon-button/icon-button";
import { Input } from "../input/input";
import { SimpleSelect } from "../select/select";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableCellNote,
  TableFooter,
  TableGroupRow,
  TableHead,
  TableHeader,
  TableRow,
  TableTotalCell,
  TableTotalLabel,
} from "./table";
import { RecordLink } from "../link/link";

const meta = MANIFEST.find((m) => m.id === "table")!;

/** A white card, as a record page draws one. */
function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={["rounded-lg border border-line bg-surface-card p-5", className].filter(Boolean).join(" ")}>{children}</div>;
}

const lines = [
  { n: 1, item: '0.0598 × 48" HDG G90', lbs: 24180, price: 0.4235 },
  { n: 2, item: '0.0478 × 60" CR', lbs: 8150, price: 0.4012 },
  { n: 3, item: '0.1196 × 72" HRPO', lbs: 15600, price: null as number | null },
];
const amount = (l: (typeof lines)[number]) => (l.price == null ? null : l.lbs * l.price);

function OrderLines() {
  const totalLbs = lines.reduce((s, l) => s + l.lbs, 0);
  const totalAmount = lines.reduce((s, l) => s + (amount(l) ?? 0), 0);
  return (
    <Card>
      <Table>
        <TableCaption>Lines on SO 10234</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8">#</TableHead>
            <TableHead>Item</TableHead>
            <TableHead numeric>Weight</TableHead>
            <TableHead numeric>Price</TableHead>
            <TableHead numeric>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((l) => (
            <TableRow key={l.n}>
              <TableCell className="text-xs text-fg-3">{l.n}</TableCell>
              <TableCell>{l.item}</TableCell>
              <TableCell numeric>{formatWeight(l.lbs)}</TableCell>
              <TableCell numeric>{l.price == null ? <EmptyValue /> : formatUnitPrice(l.price, "lb")}</TableCell>
              <TableCell numeric>{amount(l) == null ? <EmptyValue /> : formatMoney(amount(l))}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableTotalCell colSpan={2}>
              <TableTotalLabel />
            </TableTotalCell>
            <TableTotalCell numeric>{formatWeight(totalLbs)}</TableTotalCell>
            <TableTotalCell />
            <TableTotalCell numeric>{formatMoney(totalAmount)}</TableTotalCell>
          </TableRow>
        </TableFooter>
      </Table>
    </Card>
  );
}

const grouped = [
  { customer: "Apex Fabrication", rows: [["SO 10234", "Dec 22, 2026", 24180], ["SO 10241", "Dec 23, 2026", 9800]] },
  { customer: "Barrett Steel", rows: [["SO 10236", "Dec 22, 2026", 41020]] },
] as const;

function GroupedLoads() {
  return (
    <Card>
      <Table>
        <TableCaption>Orders shipping this week</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Ship date</TableHead>
            <TableHead numeric>Weight</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {grouped.map((g) => (
            <React.Fragment key={g.customer}>
              <TableGroupRow colSpan={3}>{g.customer}</TableGroupRow>
              {g.rows.map(([so, date, lbs]) => (
                <TableRow key={so}>
                  <TableCell>
                    <RecordLink href="#table">{so}</RecordLink>
                  </TableCell>
                  <TableCell>{date}</TableCell>
                  <TableCell numeric>{formatWeight(lbs)}</TableCell>
                </TableRow>
              ))}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

const coils = [
  { tag: "M410074", spec: '0.0598 × 48" HDG G90', lbs: 24180, where: "Bay 4" },
  { tag: "M410075", spec: '0.0598 × 48" HDG G90', lbs: 23960, where: "Bay 4" },
  { tag: "M410081", spec: '0.0598 × 48" HDG G60', lbs: 22410, where: "Bay 2" },
  { tag: "M410090", spec: '0.0598 × 48" HDG G90', lbs: 25020, where: "Bay 6" },
  { tag: "M410093", spec: '0.0598 × 48" HDG G90', lbs: 21880, where: "Bay 6" },
  { tag: "M410102", spec: '0.0598 × 48" HDG G90', lbs: 24400, where: "Bay 1" },
];

function CoilPicker() {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Table variant="boxed" wrapperClassName="max-h-56">
        <TableCaption>Pick a coil for WO-07006</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="sticky top-0 z-sticky">Tag</TableHead>
            <TableHead className="sticky top-0 z-sticky">Spec</TableHead>
            <TableHead numeric className="sticky top-0 z-sticky">
              Weight
            </TableHead>
            <TableHead className="sticky top-0 z-sticky">Where</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {coils.map((c) => (
            <TableRow key={c.tag} onClick={() => setPicked(c.tag)} data-state={picked === c.tag ? "selected" : undefined}>
              <TableCell className="font-medium">{c.tag}</TableCell>
              <TableCell>{c.spec}</TableCell>
              <TableCell numeric>{formatWeight(c.lbs)}</TableCell>
              <TableCell>{c.where}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="text-xs text-fg-3">{picked ? `Picked ${picked}` : "Click a row to pick it."}</p>
    </div>
  );
}

function RowButtons() {
  return (
    <Card>
      <Table>
        <TableCaption>Attachments on PO 4</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Document</TableHead>
            <TableHead>Added</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[
            ["Mill cert M410074.pdf", "Dec 18, 2026"],
            ["Packing list PO 4.pdf", "Dec 19, 2026"],
          ].map(([name, added]) => (
            <TableRow key={name}>
              <TableCell>{name}</TableCell>
              <TableCell>{added}</TableCell>
              <TableCell className="py-2">
                <div className="flex items-center justify-end gap-1">
                  <Button variant="outline" size="sm">
                    Print
                  </Button>
                  <IconButton label="Remove" variant="remove">
                    <Trash2 />
                  </IconButton>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

const products = [
  { value: "hdg", label: '0.0598 × 48" HDG G90' },
  { value: "cr", label: '0.0478 × 60" CR' },
];

function EditableLines() {
  return (
    <Card>
      <Table>
        <TableCaption>New lines on PO 4</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead numeric className="w-36">
              Weight (lbs)
            </TableHead>
            <TableHead numeric className="w-36">
              Price ($/lb)
            </TableHead>
            <TableHead className="w-10">
              <span className="sr-only">Remove</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[
            { id: 1, product: "hdg", lbs: "24180", price: "0.4235" },
            { id: 2, product: undefined, lbs: "", price: "" },
          ].map((l) => (
            <TableRow key={l.id}>
              <TableCell className="py-1.5">
                <SimpleSelect size="sm" aria-label="Item" options={products} defaultValue={l.product} placeholder="Choose an item" />
              </TableCell>
              <TableCell className="py-1.5">
                <Input size="sm" align="right" inputMode="decimal" aria-label="Weight in lbs" defaultValue={l.lbs} />
              </TableCell>
              <TableCell className="py-1.5">
                <Input size="sm" align="right" inputMode="decimal" aria-label="Price per lb" defaultValue={l.price} />
              </TableCell>
              <TableCell className="py-1.5">
                <IconButton label="Remove line" variant="remove">
                  <Trash2 />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Button variant="outline" size="sm" leadingIcon={<Plus />} className="mt-3">
        Add line
      </Button>
    </Card>
  );
}

function TwoLines() {
  return (
    <Card>
      <Table>
        <TableCaption>Open work orders</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Work order</TableHead>
            <TableHead>Line</TableHead>
            <TableHead numeric>Weight</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>
              <RecordLink href="#table">WO-07006</RecordLink>
              <TableCellNote>For SO 10234 · Apex Fabrication</TableCellNote>
            </TableCell>
            <TableCell>SL-62</TableCell>
            <TableCell numeric>{formatWeight(24180)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>
              <RecordLink href="#table">WO-07007</RecordLink>
            </TableCell>
            <TableCell>CTL-72</TableCell>
            <TableCell numeric>{formatWeight(9800)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Card>
  );
}

function FloorTable() {
  return (
    <Table size="floor">
      <TableCaption>Coils staged at SL-62</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Tag</TableHead>
          <TableHead>Spec</TableHead>
          <TableHead numeric>Weight</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {coils.slice(0, 3).map((c) => (
          <TableRow key={c.tag}>
            <TableCell className="font-medium">{c.tag}</TableCell>
            <TableCell>{c.spec}</TableCell>
            <TableCell numeric>{formatWeight(c.lbs)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export const tableEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Lines on a record: small gray column names, thin lines, units with every number, totals on a gray band",
      wide: true,
      render: () => <OrderLines />,
      code: `<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Item</TableHead>
      <TableHead numeric>Weight</TableHead>
      <TableHead numeric>Amount</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>0.0598 × 48" HDG G90</TableCell>
      <TableCell numeric>{formatWeight(24180)}</TableCell>
      <TableCell numeric>{price == null ? <EmptyValue /> : formatMoney(amount)}</TableCell>
    </TableRow>
  </TableBody>
  <TableFooter>
    <TableRow>
      <TableTotalCell><TableTotalLabel /></TableTotalCell>
      <TableTotalCell numeric>{formatWeight(47930)}</TableTotalCell>
      <TableTotalCell numeric>{formatMoney(16510.22)}</TableTotalCell>
    </TableRow>
  </TableFooter>
</Table>`,
    },
    {
      title: "Group rows: small gray words, no band",
      wide: true,
      render: () => <GroupedLoads />,
      code: `<TableBody>
  <TableGroupRow colSpan={3}>Apex Fabrication</TableGroupRow>
  <TableRow>
    <TableCell><RecordLink href={url} onOpen={() => openRecord(so)}>SO 10234</RecordLink></TableCell>
    …
  </TableRow>
</TableBody>`,
    },
    {
      title: "Row picker in a pop-up: click the row; names stay on their band while the box scrolls",
      wide: true,
      render: () => <CoilPicker />,
      code: `<Table variant="boxed" wrapperClassName="max-h-56">
  <TableHeader>
    <TableRow>
      <TableHead className="sticky top-0 z-sticky">Tag</TableHead>
      …
    </TableRow>
  </TableHeader>
  <TableBody>
    {coils.map((c) => (
      <TableRow key={c.tag} onClick={() => pick(c)} data-state={picked === c.tag ? "selected" : undefined}>
        <TableCell className="font-medium">{c.tag}</TableCell>
        …
      </TableRow>
    ))}
  </TableBody>
</Table>`,
    },
    {
      title: "A button in a row: white with a thin outline; remove is a gray trash can",
      wide: true,
      render: () => <RowButtons />,
      code: `<TableCell className="py-2">
  <Button variant="outline" size="sm">Print</Button>
  <IconButton label="Remove" variant="remove"><Trash2 /></IconButton>
</TableCell>`,
    },
    {
      title: "Lines you are typing in keep their boxes open; numbers right-aligned, unit in the column name",
      wide: true,
      render: () => <EditableLines />,
      code: `<TableHead numeric>Weight (lbs)</TableHead>
…
<TableCell className="py-1.5">
  <Input size="sm" align="right" inputMode="decimal" aria-label="Weight in lbs" />
</TableCell>`,
    },
    {
      title: "A second line under a value: 12px gray, as rarely as possible",
      wide: true,
      render: () => <TwoLines />,
      code: `<TableCell>
  <RecordLink href={url}>WO-07006</RecordLink>
  <TableCellNote>For SO 10234 · Apex Fabrication</TableCellNote>
</TableCell>`,
    },
    {
      title: "Floor size: 16px rows, 14px column names",
      wide: true,
      render: () => <FloorTable />,
      code: `<Table size="floor">…</Table>`,
    },
  ],
  props: [
    { name: "variant", type: "'inline' | 'list' | 'boxed'", default: "'inline'", description: "inline: a table inside a page or card (flush edges, 12px names, no box). list: the main list look (white sheet, 13px names on a gray band, 48px rows); DataTable uses it. boxed: a picker in a pop-up (outlined box, gray band)." },
    { name: "inCard", type: "boolean", default: "false", description: "A list table inside a white card: no sheet and no band." },
    { name: "density", type: "'compact' | 'default'", default: "'default'", description: "Tighter rows, through context." },
    { name: "size", type: "'desk' | 'floor'", default: "'desk'", description: "floor: 16px rows and 14px column names for floor screens." },
    { name: "wrapperClassName / wrapperProps", type: "string / div props", description: "For the scrolling wrapper: a max height (then put sticky top-0 z-sticky on the TableHead cells), a ref." },
    { name: "TableHead.numeric / TableCell.numeric", type: "boolean", default: "false", description: "Right-aligned, tabular figures. Write the unit with every number: formatWeight, formatMoney, formatUnitPrice." },
    { name: "TableRow.onClick / interactive", type: "handler / boolean", description: "The row is the button: pointer and faint orange under the pointer. data-state=\"selected\" gives the chosen tint." },
    { name: "TableFooter + TableTotalCell + TableTotalLabel", type: "components", description: "Totals on a light gray band under a 2px line, with a small gray \"Total\"." },
    { name: "TableGroupRow", type: "{ colSpan }", description: "A heading row over the rows it groups: small gray words, no band." },
    { name: "TableCellNote", type: "component", description: "A 12px gray second line. Use as rarely as possible." },
    { name: "Record numbers in cells", type: "RecordLink", description: "Orange, underlined; opens the record's pop-up (RecordDialog), the full page on ctrl or cmd click." },
  ],
};
