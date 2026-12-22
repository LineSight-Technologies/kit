"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Lock, Plus } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { Checkbox } from "../../primitives/checkbox/checkbox";
import { Locked } from "../../primitives/locked/locked";
import { Segmented } from "../../primitives/segmented/segmented";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../primitives/table/table";
import { DataTable, col, type DataTableColumn } from "../../patterns/data-table/data-table";
import { PropertyList } from "../../patterns/detail-panel/detail-panel";
import { EmptyState } from "../../patterns/empty-state/empty-state";
import { RecordDialog } from "../../patterns/record-dialog/record-dialog";
import { StatRow, StatTile } from "../../patterns/stat/stat";
import { BulkBar } from "../../patterns/toolbar/toolbar";
import { RecordList } from "./record-list";

const vendors = [
  { code: "VN-001", name: "Lakeport Metals", type: "Mill", city: "Gary, IN" },
  {
    code: "VN-002",
    name: "Northwind Stainless Steel Processing and Distribution Services",
    type: "Carrier",
    city: "Grand Rapids, MI",
  },
  { code: "VN-003", name: "Summit Fabrication", type: "Other", city: "Chicago, IL" },
];
const orders = vendors.map((vendor, index) => ({
  number: `PO-710${index + 1}`,
  vendor: vendor.name,
  vendorId: vendor.code,
  status: "open",
  ordered: 45000,
  received: 0,
  value: 28000,
  expected: "2027-01-15",
}));
type Order = (typeof orders)[number];
type Line = { order: Order; number: number };
type Preview = { title: string; description: string; details: string[] };
const lineLabel = ({ order, number }: Line) => `${order.number} · Line ${number}`;

function usePreview() {
  const [preview, setPreview] = useState<Preview | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const show = useCallback((next: Preview) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPreview(next);
  }, []);
  return {
    show,
    dialog: (
      <RecordDialog
        open={!!preview}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        number={preview?.title}
        kind="Sample records"
        returnFocus={opener}
        description={preview?.description}
      >
        <ul className="grid gap-2 text-sm">
          {preview?.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      </RecordDialog>
    ),
  };
}

function OrdersExample() {
  const [selected, setSelected] = useState<Line[]>([]);
  const [scope, setScope] = useState("open");
  const { show, dialog } = usePreview();
  const [focused, setFocused] = useState<Order>();
  const origin = useRef<HTMLElement | null>(null);
  const anchor = selected[0];
  const clear = () => setSelected([]);
  const receive = (lines: Line[]) =>
    show({
      title: "Receipt preview",
      description: `${lines[0]?.order.vendor} · Sample only. No receipt will be created.`,
      details: lines.map((line) => `${lineLabel(line)} · 22,500 lb`),
    });
  const openOrder = useCallback((order: Order) => {
    origin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setFocused(order);
  }, []);
  const choose = (line: Line) => {
    const blocked = anchor && line.order.vendorId !== anchor.order.vendorId;
    const same = (item: Line) => item.order.number === line.order.number && item.number === line.number;
    return (
      <div className="flex items-center gap-2 pl-1">
        <Checkbox
          aria-label={`Select ${lineLabel(line)}${blocked ? ", another vendor selected" : ""}`}
          disabled={blocked}
          checked={selected.some(same)}
          className="max-lg:size-7 disabled:bg-surface-2"
          onCheckedChange={(checked) =>
            setSelected((previous) => (checked === true ? [...previous, line] : previous.filter((item) => !same(item))))
          }
        />
        {blocked && <Lock aria-hidden className="size-3.5 text-fg-2" />}
      </div>
    );
  };
  function switchVendor(order: Order) {
    if (!anchor || order.vendorId === anchor.order.vendorId) return null;
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 whitespace-normal text-sm text-fg-2">
        <span>Select one vendor at a time. Previewing a line here keeps your selection.</span>
        <Button variant="ghost" size="sm" onClick={clear}>
          Clear {anchor.order.number} selection
        </Button>
      </div>
    );
  }
  const one = (line: Line) => (
    <Button
      size="sm"
      variant="link"
      className="min-h-9 underline"
      aria-label={`Preview line ${line.number} of ${line.order.number}`}
      onClick={() => receive([line])}
    >
      Preview line {line.number}
    </Button>
  );
  const columns = useMemo<DataTableColumn<Order>[]>(
    () => [
      col.record("number", "PO #", { onOpen: openOrder, size: 112 }),
      col.text("vendor", "Vendor", { filter: "select" }),
      col.status("status", "Status"),
      col.weight("received", "Received"),
      col.weight("ordered", "Ordered"),
      col.money("value", "Value"),
      col.date("expected", "Expected"),
    ],
    [openOrder],
  );
  function expanded(order: Order) {
    const blocked = anchor && order.vendorId !== anchor.order.vendorId;
    return (
      <div className="flex flex-col gap-2">
        {blocked && <div className="sticky left-2 w-[calc(100cqi-2rem)]">{switchVendor(order)}</div>}
        <Table variant="inline" aria-label={`${order.number} lines`}>
          <TableHeader>
            <TableRow>
              <TableHead>Select</TableHead>
              <TableHead>#</TableHead>
              <TableHead>Spec</TableHead>
              {["Received (lb)", "Ordered (lb)", "Coils in / ordered", "$/lb", "Value"].map((label) => (
                <TableHead key={label} numeric>
                  {label}
                </TableHead>
              ))}
              <TableHead>Status</TableHead>
              <TableHead>Receipt preview</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[1, 2].map((number) => {
              const line = { order, number };
              return (
                <TableRow key={number}>
                  <TableCell>{choose(line)}</TableCell>
                  <TableCell>{number}</TableCell>
                  <TableCell>0.0310 × 48″ STAINLESS 304 2B</TableCell>
                  <TableCell numeric>0</TableCell>
                  <TableCell numeric>22,500</TableCell>
                  <TableCell numeric>0 / 1</TableCell>
                  <TableCell numeric>$0.6222</TableCell>
                  <TableCell numeric>$14,000</TableCell>
                  <TableCell>Open</TableCell>
                  <TableCell>{one(line)}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  }
  return (
    <RecordList
      insetByHost
      header={{
        area: "materials",
        title: "Purchase Orders",
        actions: (
          <Locked action="create purchase orders">
            <Button leadingIcon={<Plus />}>New PO</Button>
          </Locked>
        ),
      }}
      summary={
        <StatRow className="max-sm:grid max-sm:grid-cols-2 max-sm:gap-3 max-sm:overflow-visible max-sm:[&>*]:min-w-0 max-sm:[&>*]:pl-2 max-sm:[&_[data-numeric]]:text-lg max-sm:[&>*_span]:whitespace-normal">
          <StatTile label="Open POs" value="3" />
          <StatTile className="[&_[data-numeric]]:basis-full" label="On order" value="67.5 tons" unit="$84,000 open value" />
          <StatTile label="Overdue" value="0" />
          <StatTile label="Expected this week" value="0" />
        </StatRow>
      }
      views={
        <>
          <Segmented
            aria-label="Order status"
            value={scope}
            onValueChange={setScope}
            options={[
              { value: "open", label: "Open (3)" },
              { value: "closed", label: "Closed (0)" },
            ]}
          />
          <p className="text-sm text-fg-2">
            <span className="md:hidden">Tap a PO number or its card to select lines. </span>
            Preview a line or the selection. No receipt will be created.
          </p>
        </>
      }
      selection={
        anchor && (
          <BulkBar
            count={selected.length}
            onClear={clear}
            className="max-sm:gap-2 max-sm:px-2 [&>span]:whitespace-normal max-sm:[&>span]:basis-full"
            label={
              <>
                {selected.length} {selected.length === 1 ? "line" : "lines"} selected · {selected.map(lineLabel).join(", ")} ·{" "}
                {anchor.order.vendor} · {(22500 * selected.length).toLocaleString("en-US")} lb
              </>
            }
            actions={
              <Button size="sm" onClick={() => receive(selected)}>
                Preview receipt
              </Button>
            }
          />
        )
      }
      overlays={
        <>
          <RecordDialog
            open={!!focused}
            onOpenChange={(open) => {
              if (!open) setFocused(undefined);
            }}
            number={focused?.number}
            status={focused?.status}
            kind="Purchase order"
            returnFocus={origin}
            description={focused?.vendor}
            footer={
              anchor && (
                <Button onClick={() => setFocused(undefined)}>
                  Review {anchor.order.number} selection ({selected.length})
                </Button>
              )
            }
          >
            {focused && (
              <div className="flex flex-col gap-4">
                <p>0 of 45,000 lb received · $28,000 · Expected Jan 15, 2027</p>
                {switchVendor(focused)}
                {[1, 2].map((number) => {
                  const line = { order: focused, number };
                  return (
                    <section className="grid gap-2 border-t border-line pt-3" key={number}>
                      <h3 className="font-semibold">Line {number} · Open</h3>
                      <p>0.0310 × 48″ STAINLESS 304 2B</p>
                      <PropertyList
                        items={[
                          { label: "Remaining", value: "22,500 lb" },
                          { label: "Received", value: "0 of 22,500 lb" },
                          { label: "Coils", value: "0 of 1" },
                          { label: "Price", value: "$0.6222/lb" },
                          { label: "Value", value: "$14,000" },
                        ]}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="flex items-center gap-2">{choose(line)} Select</label>
                        {one(line)}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </RecordDialog>
          {dialog}
        </>
      }
    >
      <DataTable<Order>
        className="[container-type:inline-size] max-sm:[&_:has(>input[type=search])]:min-w-36"
        caption="Purchase orders"
        cards="auto"
        maxHeight="none"
        data={scope === "open" ? orders : []}
        getRowId={(order) => order.number}
        columns={columns}
        searchable
        searchPlaceholder="PO or vendor"
        storageKey="kit-record-list-po"
        onRowClick={openOrder}
        renderExpanded={expanded}
        defaultExpanded={{ "PO-7101": true, "PO-7102": true }}
        empty={
          <EmptyState
            className="sticky left-2 w-[calc(100cqi-2rem)]"
            title="No purchase orders"
            hint={scope === "closed" ? "Switch to Open to see waiting orders." : "Clear the search or change the filters."}
          />
        }
      />
    </RecordList>
  );
}

function VendorsExample() {
  const [state, setState] = useState("rows");
  const [vendor, setVendor] = useState<(typeof vendors)[number]>();
  const { show, dialog } = usePreview();
  const columns = useMemo<DataTableColumn<(typeof vendors)[number]>[]>(
    () => [
      col.record<(typeof vendors)[number]>("code", "Code", { onOpen: setVendor }),
      col.text("name", "Name"),
      col.text("type", "Type", { filter: "select" }),
      col.text("city", "City"),
    ],
    [],
  );
  return (
    <RecordList
      insetByHost
      header={{ area: "materials", title: "Vendors" }}
      views={
        <Segmented
          aria-label="Example state"
          value={state}
          onValueChange={setState}
          options={[
            { value: "rows", label: "Loaded" },
            { value: "loading", label: "Loading" },
            { value: "error", label: "Error" },
          ]}
        />
      }
      overlays={
        <>
          {dialog}
          <RecordDialog
            open={!!vendor}
            kind="Vendor"
            number={vendor?.name}
            onOpenChange={(open) => {
              if (!open) setVendor(undefined);
            }}
          >
            <PropertyList
              items={[
                { label: "Code", value: vendor?.code },
                { label: "City", value: vendor?.city },
              ]}
            />
          </RecordDialog>
        </>
      }
    >
      <DataTable<(typeof vendors)[number]>
        className="max-sm:[&_:has(>input[type=search])]:min-w-36"
        caption="Vendors"
        getRowId={(row) => row.code}
        columns={columns}
        data={state === "rows" ? vendors : []}
        loading={state === "loading"}
        error={state === "error" ? new Error("Could not load vendors.") : undefined}
        onRetry={() => setState("rows")}
        searchable
        searchPlaceholder="Find a vendor"
        onRowClick={setVendor}
        onExport={({ columns, values }) =>
          show({
            title: "Export preview",
            description: columns.map((c) => c.label).join(" · "),
            details: values.map((values) => values.join(" · ")),
          })
        }
        toolbarActions={
          <Button size="sm" variant="outline" onClick={() => setState("rows")}>
            Refresh
          </Button>
        }
        rowActions={(row) => [
          { label: "View vendor", onSelect: () => setVendor(row) },
          { label: "Edit vendor", locked: "Only purchasing can edit this vendor.", onSelect: () => undefined },
        ]}
      />
    </RecordList>
  );
}

export const recordListEntry: KitEntry = {
  ...MANIFEST.find((entry) => entry.id === "record-list")!,
  examples: [
    {
      title: "Purchase orders with line selection",
      render: () => <OrdersExample />,
      code: `<RecordList header={{ title, area, actions }} summary={totals}
  views={tabs} selection={lineSelection} overlays={previews}>
  <DataTable {...table} getRowId={key} renderExpanded={lines} cards="auto" />
</RecordList>`,
    },
    {
      title: "Vendor list with toolbar and row actions",
      render: () => <VendorsExample />,
      code: `<RecordList header={{ title, area }}>
  <DataTable {...table} toolbarActions={refresh} rowActions={actionsFor}
    onExport={exportVisible} onRetry={reload} />
</RecordList>`,
    },
  ],
  props: [
    {
      name: "header, summary, views",
      type: "PageHeaderProps, ReactNode",
      description:
        "Place page commands in the header, optional measures below it and view controls above results. Use insetByHost inside an existing page shell.",
    },
    {
      name: "children",
      type: "ReactNode",
      description:
        "One DataTable owns its filters, columns, paging, toolbar and row actions. Keep an existing specialist grid here when it needs additional behavior.",
    },
    {
      name: "selection, overlays",
      type: "ReactNode",
      description:
        "Use DataTable selection for whole rows. Supply a separate BulkBar for nested lines. Keep permission, identity and receiving rules with the owner.",
    },
  ],
};
