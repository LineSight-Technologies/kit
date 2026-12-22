import * as React from "react";
import { Pencil, Printer } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { formatWeight } from "../../lib/format";
import { Button } from "../../primitives/button/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../primitives/table/table";
import { BulkBar } from "../toolbar/toolbar";
import { DataTable, col, type DataTableColumn } from "./data-table";

const meta = MANIFEST.find((m) => m.id === "data-table")!;

/* ------------------------------------------------------------------ made-up data */

const customers = ["Apex Fabrication", "Delta Machine", "Barrett Steel"];
const statuses = ["open", "in_production", "shipped", "on_hold"];
const specs = ['0.0598 × 48" HDG G90', '0.0478 × 60" CR', '0.1196 × 72" HRPO', '0.0359 × 42" HDG G60'];

interface Order {
  id: string;
  number: string;
  customer: string;
  spec: string;
  shipDate: string;
  lbs: number;
  amount: number | null;
  status: string;
}

/** 240 orders, so the list loads more as you scroll. Deterministic, no randomness. */
const orders: Order[] = Array.from({ length: 240 }, (_, i) => {
  const lbs = 6000 + ((i * 7919) % 38000);
  const day = 1 + (i % 28);
  return {
    id: `so-${10234 + i}`,
    number: `SO ${10234 + i}`,
    customer: customers[i % 3]!,
    spec: specs[i % 4]!,
    shipDate: `2026-12-${String(day).padStart(2, "0")}`,
    lbs,
    amount: i % 11 === 5 ? null : Math.round(lbs * (0.4 + (i % 5) * 0.0123) * 100) / 100,
    status: statuses[i % 4]!,
  };
});

const orderColumns: DataTableColumn<Order>[] = [
  col.record<Order>("number", "Order", { href: () => "#data-table", size: 112 }),
  col.text<Order>("customer", "Customer", { filter: "select" }),
  col.text<Order>("spec", "Item"),
  col.date<Order>("shipDate", "Ship date", { filter: "date-range" }),
  col.weight<Order>("lbs", "Weight", { filter: "range", total: true }),
  col.money<Order>("amount", "Amount", { total: true }),
  col.status<Order>("status", "Status", {
    filter: "select",
    filterOptions: [
      { value: "open", label: "Open" },
      { value: "in_production", label: "In production" },
      { value: "shipped", label: "Shipped" },
      { value: "on_hold", label: "On hold" },
    ],
  }),
];

interface Coil {
  tag: string;
  spec: string;
  lbs: number;
  where: string;
  status: string;
}

const coils: Coil[] = [
  { tag: "M410074", spec: '0.0598 × 48" HDG G90', lbs: 24180, where: "Bay 4", status: "available" },
  { tag: "M410075", spec: '0.0598 × 48" HDG G90', lbs: 23960, where: "Bay 4", status: "available" },
  { tag: "M410081", spec: '0.0478 × 60" CR', lbs: 22410, where: "Bay 2", status: "on_hold" },
  { tag: "M410090", spec: '0.1196 × 72" HRPO', lbs: 25020, where: "Bay 6", status: "available" },
  { tag: "M410093", spec: '0.0598 × 48" HDG G90', lbs: 21880, where: "SL-62", status: "in_production" },
  { tag: "M410102", spec: '0.0359 × 42" HDG G60', lbs: 24400, where: "Bay 1", status: "available" },
];

const coilColumns: DataTableColumn<Coil>[] = [
  col.text<Coil>("tag", "Tag", { size: 112 }),
  col.text<Coil>("spec", "Item"),
  col.weight<Coil>("lbs", "Weight"),
  col.text<Coil>("where", "Where"),
  col.status<Coil>("status", "Status"),
];

const fakeExport = () => new Promise<void>((resolve) => window.setTimeout(resolve, 900));

/* ------------------------------------------------------------------ examples */

function SharedList() {
  return (
    <DataTable
      columns={orderColumns}
      data={orders}
      getRowId={(o) => o.id}
      caption="Sales orders"
      searchable
      searchPlaceholder="Search orders"
      onExport={fakeExport}
      storageKey="kit-demo-orders"
      maxHeight={520}
      defaultSorting={[{ id: "shipDate", desc: false }]}
      toolbarActions={
        <Button size="sm" variant="outline" leadingIcon={<Printer />}>
          Print
        </Button>
      }
    />
  );
}

function TickedCoils() {
  const [ticked, setTicked] = React.useState<Coil[]>([]);
  return (
    <DataTable
      columns={coilColumns}
      data={coils}
      getRowId={(c) => c.tag}
      caption="Coils in stock"
      enableRowSelection
      selectionBlockedReason={(c) => (c.status === "on_hold" ? "On hold: release it before you ship it" : null)}
      onSelectionChange={setTicked}
      columnsMenu={false}
      renderBulkBar={(count, clear) => (
        <BulkBar
          count={count}
          label={`${count === 1 ? "One coil" : `${count} coils`} selected · ${formatWeight(ticked.reduce((s, c) => s + c.lbs, 0))}`}
          onClear={clear}
          actions={
            <>
              <Button variant="outline" size="sm">
                Move
              </Button>
              <Button size="md">Add to load</Button>
            </>
          }
        />
      )}
    />
  );
}

function OpeningRows() {
  return (
    <DataTable
      columns={coilColumns.slice(0, 4)}
      data={coils.slice(0, 4)}
      getRowId={(c) => c.tag}
      caption="Coils with their cuts"
      columnsMenu={false}
      renderExpanded={(c) => (
        <div className="rounded-lg border border-line bg-surface-card px-3">
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead>Cut</TableHead>
                <TableHead numeric>Width</TableHead>
                <TableHead numeric>Weight</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>{c.tag}-1</TableCell>
                <TableCell numeric>12"</TableCell>
                <TableCell numeric>{formatWeight(Math.round(c.lbs / 4))}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>{c.tag}-2</TableCell>
                <TableCell numeric>36"</TableCell>
                <TableCell numeric>{formatWeight(Math.round((c.lbs * 3) / 4))}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      )}
    />
  );
}

function InCard() {
  return (
    <div className="rounded-lg border border-line bg-surface-card p-5">
      <h3 className="mb-3 text-base font-semibold text-fg">Open orders for Apex Fabrication</h3>
      <DataTable
        inCard
        columns={orderColumns.filter((c) => c.id !== "customer" && c.id !== "status")}
        data={orders.filter((o) => o.customer === "Apex Fabrication").slice(0, 4)}
        getRowId={(o) => o.id}
        caption="Open orders"
        columnsMenu={false}
        rowActions={() => [{ label: "Edit", icon: <Pencil />, onSelect: () => {} }]}
      />
    </div>
  );
}

function Picker() {
  const [picked, setPicked] = React.useState<string>();
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <DataTable
        variant="boxed"
        columns={coilColumns.slice(0, 4)}
        data={[...coils, ...coils.map((c) => ({ ...c, tag: c.tag.replace("M41", "M42") }))]}
        getRowId={(c) => c.tag}
        caption="Pick a coil for WO-07006"
        maxHeight={240}
        onRowClick={(c) => setPicked(c.tag)}
        rowSelection={picked ? { [picked]: true } : {}}
      />
      <p className="text-xs text-fg-3">{picked ? `Picked ${picked}` : "Click a row to pick it."}</p>
    </div>
  );
}

function Phone() {
  return (
    <div className="w-full max-w-sm">
      <DataTable
        cards="always"
        columns={orderColumns}
        data={orders.slice(0, 3)}
        getRowId={(o) => o.id}
        caption="Sales orders"
        onRowClick={() => {}}
        columnsMenu={false}
      />
    </div>
  );
}

function ServerPaged() {
  const total = 412;
  const [rows, setRows] = React.useState(() => orders.slice(0, 20));
  const [loading, setLoading] = React.useState(false);
  return (
    <DataTable
      columns={orderColumns}
      data={rows}
      getRowId={(o) => o.id}
      caption="Sales orders"
      manualFiltering
      maxHeight={360}
      columnsMenu={false}
      loadMore={{
        hasMore: rows.length < total,
        loading,
        total,
        onLoadMore: () => {
          setLoading(true);
          window.setTimeout(() => {
            setRows((r) => [...r, ...orders.slice(r.length % 220, (r.length % 220) + 20).map((o, i) => ({ ...o, id: `${o.id}-${r.length + i}` }))]);
            setLoading(false);
          }, 700);
        },
      }}
    />
  );
}

export const dataTableEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "The shared list: Filters and search left, Export to Excel and Columns right, funnels, totals, loads more as you scroll",
      wide: true,
      render: () => <SharedList />,
      code: `const columns = [
  col.record<Order>("number", "Order", { href: (o) => \`/orders/\${o.id}\` }),
  col.text<Order>("customer", "Customer", { filter: "select" }),
  col.date<Order>("shipDate", "Ship date", { filter: "date-range" }),
  col.weight<Order>("lbs", "Weight", { filter: "range", total: true }),
  col.money<Order>("amount", "Amount", { total: true }),
  col.status<Order>("status", "Status", { filter: "select" }),
];

<DataTable
  columns={columns}
  data={orders}
  getRowId={(o) => o.id}
  searchable
  onExport={({ columns, values }) => downloadXlsx(columns, values)}
  storageKey="sales-orders"
/>`,
    },
    {
      title: "Tick boxes at the left, shift-click for a range, a faded box that says why, the white bar at the bottom",
      wide: true,
      render: () => <TickedCoils />,
      code: `<DataTable
  enableRowSelection
  selectionBlockedReason={(c) => (c.status === "on_hold" ? "On hold: release it before you ship it" : null)}
  renderBulkBar={(count, clear) => (
    <BulkBar count={count} label={\`\${count} coils selected · \${formatWeight(lbs)}\`} onClear={clear}
      actions={<Button>Add to load</Button>} />
  )}
  …
/>`,
    },
    {
      title: "Rows that open: an arrow in its own column at the left",
      wide: true,
      render: () => <OpeningRows />,
      code: `<DataTable renderExpanded={(coil) => <CutsTable coil={coil} />} … />`,
    },
    {
      title: "Inside a white card: no sheet, no band",
      wide: true,
      render: () => <InCard />,
      code: `<DataTable inCard columns={columns} data={rows} columnsMenu={false} rowActions={(row) => [...]} />`,
    },
    {
      title: "Picker in a pop-up: click the row; names stay on their band while the box scrolls",
      wide: true,
      render: () => <Picker />,
      code: `<DataTable variant="boxed" maxHeight={240} onRowClick={(c) => pick(c)} rowSelection={{ [picked]: true }} … />`,
    },
    {
      title: "On a phone every row is a card",
      render: () => <Phone />,
      code: `<DataTable cards="auto" … />  // the default for a list: cards below 768px`,
    },
    {
      title: "Server-paged list: loads the next page as you scroll",
      wide: true,
      render: () => <ServerPaged />,
      code: `<DataTable
  data={rows}
  manualFiltering
  loadMore={{ hasMore, loading, total, onLoadMore: fetchNextPage }}
  …
/>`,
    },
    {
      title: "Loading, empty",
      wide: true,
      render: () => (
        <div className="flex flex-col gap-6">
          <DataTable columns={coilColumns} data={[]} loading skeletonRows={3} columnsMenu={false} maxHeight="none" />
          <DataTable columns={coilColumns} data={[]} columnsMenu={false} maxHeight="none" />
        </div>
      ),
      code: `<DataTable loading … />\n<DataTable data={[]} … />`,
    },
    {
      title: "Numbered pages, when a page asks for them",
      wide: true,
      render: () => {
        function Paged() {
          const [page, setPage] = React.useState(1);
          return (
            <DataTable
              columns={orderColumns}
              data={orders.slice(0, 30)}
              getRowId={(o) => o.id}
              columnsMenu={false}
              maxHeight="none"
              pagination={{ page, pageSize: 10, onPageChange: setPage }}
            />
          );
        }
        return <Paged />;
      },
      code: `<DataTable pagination={{ page, pageSize: 10, onPageChange: setPage }} … />`,
    },
  ],
  props: [
    { name: "columns", type: "DataTableColumn<T>[]", description: "col.text / record / number (unit) / money / weight / status / date / actions / select, or createColumnHelper. Options: filter, filterOptions, total, defaultHidden, size." },
    { name: "data", type: "T[]", description: "The rows (all of them, or the pages loaded so far)." },
    { name: "getRowId", type: "(row: T, index: number) => string", default: "index", description: "Stable ids keep selection correct across sorting, filters and paging." },
    { name: "variant", type: "'list' | 'inline' | 'boxed'", default: "'list'", description: "list: the shared main list. inline: a table inside a page or card. boxed: a picker in a pop-up." },
    { name: "inCard", type: "boolean", default: "false", description: "A list inside a white card: no sheet and no band." },
    { name: "size", type: "'desk' | 'floor'", default: "'desk'", description: "floor: 16px rows and 48px toolbar controls." },
    { name: "searchable / searchPlaceholder / searchValue / onSearchChange", type: "…", description: "The search box in the toolbar, after Filters. Searches every column unless manualFiltering." },
    { name: "columnFilters / onColumnFiltersChange", type: "ColumnFilters", description: "One filter state for the funnels (right of the column name), the Filters panel (left of the list) and the gray chips." },
    { name: "manualFiltering", type: "boolean", default: "false", description: "The server searches and filters; the table shows data as given and only reports." },
    { name: "filterPanelOpen / filterPanelExtra / filterChipsExtra / extraFilterCount", type: "…", description: "The panel the Filters button opens, plus the page's own filters." },
    { name: "onExport", type: "(e: DataTableExport<T>) => void | Promise", description: "Adds Export to Excel, left of Columns, with a spinner while the promise runs. Gets the visible columns and every filtered, sorted row." },
    { name: "columnsMenu", type: "boolean", default: "true for list", description: "The Columns button: ticks, arrows to move, Reset table to defaults." },
    { name: "storageKey", type: "string", description: "Remembers column order, shown columns, widths, sorting and filters in this browser." },
    { name: "enableColumnResizing", type: "boolean", default: "true for list", description: "Drag a column's right edge to widen it; double-click resets." },
    { name: "toolbarActions / toolbar", type: "ReactNode / boolean", description: "The page's own toolbar buttons (right, before Export); toolbar={false} hides the bar." },
    { name: "enableRowSelection / selectionBlockedReason", type: "boolean | (row) => boolean / (row) => string", description: "Tick boxes at the left; shift-click picks a range; a blocked row shows a faded box and says why." },
    { name: "renderBulkBar", type: "(count, clear) => ReactNode", description: "The white BulkBar at the bottom while rows are ticked." },
    { name: "renderExpanded / getRowCanExpand / expanded", type: "…", description: "Rows that open: an arrow in its own column at the left, details on a light band under the row." },
    { name: "onRowClick / rowHref", type: "(row) => void / (row) => string", description: "The row opens the record: faint orange under the pointer, Enter works, middle-click opens a tab with rowHref." },
    { name: "groupBy", type: "(row) => string", description: "Small gray heading rows between groups (sort by the same key)." },
    { name: "rowsPerLoad / loadMore / pagination", type: "number / DataTableLoadMore / DataTablePagination", default: "100 for list", description: "More rows load as you scroll (\"200 of 4,512 rows\" + Load more). Numbered pages only when pagination is given." },
    { name: "maxHeight", type: "number | string | 'none'", default: "calc(100vh - 8rem) for list", description: "The scroll box the names stay pinned in. 'none' lets the page scroll." },
    { name: "cards", type: "'auto' | 'always' | 'never'", default: "'auto' for list", description: "Phone cards below 768px." },
    { name: "density / stickyHeader / pinFirstColumn", type: "…", description: "Compact rows; names pinned at the top (default on); first column pinned on sideways scroll." },
    { name: "loading / error / onRetry / empty", type: "…", description: "Gray placeholder rows, an error with Try again, the shared empty message." },
  ],
};
