import * as React from "react";
import { Building2, CalendarDays, LayoutGrid, List, Plus, Settings2 } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { BulkBar, ExportButton, FilterChip, FilterMenu, FiltersButton, SearchInput, Toolbar, ViewToggle } from "./toolbar";

const meta = MANIFEST.find((m) => m.id === "toolbar")!;

const STATUSES = ["Open", "In production", "Shipped", "On hold"];

function Choices({ options, onPick }: { options: string[]; onPick: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-0.5">
      {options.map((o) => (
        <Button key={o} variant="ghost" size="sm" className="justify-start" onClick={() => onPick(o)}>
          {o}
        </Button>
      ))}
    </div>
  );
}

const fakeExport = () => new Promise<void>((resolve) => window.setTimeout(resolve, 900));

function ListToolbar() {
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [customer, setCustomer] = React.useState<string | undefined>("Apex Fabrication");
  const [status, setStatus] = React.useState<string | undefined>("Open");
  const applied = [
    customer ? <FilterChip key="customer" label="Customer" value={customer} onRemove={() => setCustomer(undefined)} /> : null,
    status ? <FilterChip key="status" label="Status" value={status} onRemove={() => setStatus(undefined)} /> : null,
  ].filter(Boolean);
  return (
    <Toolbar
      filters={<FiltersButton count={applied.length} open={open} onClick={() => setOpen(!open)} />}
      search={<SearchInput value={query} onChange={setQuery} shortcut placeholder="Search orders" />}
      actions={
        <>
          <ExportButton onExport={fakeExport} />
          <Button variant="outline" size="sm" leadingIcon={<Settings2 />}>
            Columns
          </Button>
        </>
      }
      active={
        applied.length ? (
          <>
            {applied}
            {applied.length > 1 ? (
              <button
                type="button"
                className="ml-1 rounded-sm text-xs font-medium text-fg-3 hover:text-fg hover:underline"
                onClick={() => {
                  setCustomer(undefined);
                  setStatus(undefined);
                }}
              >
                Clear all
              </button>
            ) : null}
          </>
        ) : undefined
      }
    />
  );
}

function SearchStates() {
  const [a, setA] = React.useState("");
  const [b, setB] = React.useState("M410074");
  const [c, setC] = React.useState("");
  return (
    <div className="flex flex-col gap-3">
      <SearchInput value={a} onChange={setA} shortcut placeholder="Search coils" />
      <SearchInput value={b} onChange={setB} placeholder="Search coils" />
      <SearchInput value={c} onChange={setC} size="sm" placeholder="Search in a small pop-up" />
      <SearchInput value="" onChange={() => {}} size="floor" placeholder="Scan or type a tag" />
    </div>
  );
}

function Chips() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <FilterChip label="Customer" value="Apex Fabrication" onRemove={() => {}} />
        <FilterChip label="Ship date" value="since Dec 1, 2026" onRemove={() => {}} />
        <FilterChip label="Weight" value="10,000–30,000" onRemove={() => {}} />
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <FilterChip label="Line" value="SL-62" size="floor" onRemove={() => {}} />
      </div>
    </div>
  );
}

function OneOffFilter() {
  const [status, setStatus] = React.useState<string | undefined>();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterMenu label="Status" value={status} onClear={() => setStatus(undefined)}>
        <Choices options={STATUSES} onPick={setStatus} />
      </FilterMenu>
      <FilterMenu label="Customer" icon={<Building2 />}>
        <Choices options={["Apex Fabrication", "Delta Machine", "Barrett Steel"]} onPick={() => {}} />
      </FilterMenu>
    </div>
  );
}

function Views() {
  const [v, setV] = React.useState("table");
  const [w, setW] = React.useState("week");
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ViewToggle
        value={v}
        onChange={setV}
        options={[
          { value: "table", icon: <List />, label: "Table" },
          { value: "grid", icon: <LayoutGrid />, label: "Grid" },
        ]}
      />
      <ViewToggle
        label="Range"
        value={w}
        onChange={setW}
        options={[
          { value: "day", icon: <CalendarDays />, label: "Day" },
          { value: "week", icon: <List />, label: "Week" },
          { value: "month", icon: <LayoutGrid />, label: "Month" },
        ]}
      />
    </div>
  );
}

function Bulk() {
  const [count, setCount] = React.useState(2);
  return (
    <div className="relative flex h-64 w-full flex-col overflow-y-auto rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-col text-sm text-fg-2">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex items-center justify-between border-b border-line py-2 tabular-nums last:border-b-0">
            <span>M4100{74 + i}</span>
            <span>{(12400 + i * 310).toLocaleString("en-US")} lbs</span>
          </div>
        ))}
        <div className="pt-3">
          <Button variant="outline" size="sm" onClick={() => setCount(count ? 0 : 2)}>
            {count ? "Clear selection" : "Tick two"}
          </Button>
        </div>
      </div>
      <BulkBar
        count={count}
        label="Two coils selected · 24,800 lbs"
        onClear={() => setCount(0)}
        actions={
          <>
            <Button variant="outline" size="sm">
              Move
            </Button>
            <Button size="sm" leadingIcon={<Plus />}>Add to load</Button>
          </>
        }
      />
    </div>
  );
}

export const toolbarEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "The bar above a list: Filters and search left, Export to Excel and Columns right, the filters that are on below",
      wide: true,
      render: () => <ListToolbar />,
      code: `<Toolbar
  filters={<FiltersButton count={2} open={panelOpen} onClick={togglePanel} />}
  search={<SearchInput value={q} onChange={setQ} onDebouncedChange={refetch} shortcut />}
  actions={<><ExportButton onExport={exportXlsx} /><ColumnsMenu … /></>}
  active={<FilterChip label="Customer" value="Apex Fabrication" onRemove={clear} />}
/>
// DataTable draws all of this for you.`,
    },
    {
      title: "Search box: a magnifier always; 36px on lists, 32px in small pop-ups, 48px on the floor",
      render: () => <SearchStates />,
      code: `<SearchInput value={q} onChange={setQ} shortcut placeholder="Search coils" />
<SearchInput size="sm" … />    // small pop-ups
<SearchInput size="floor" … /> // floor screens`,
    },
    {
      title: "Filter chips: the gray pill with an ×",
      render: () => <Chips />,
      code: `<FilterChip label="Customer" value="Apex Fabrication" onRemove={clear} />`,
    },
    {
      title: "A one-off filter outside a list",
      render: () => <OneOffFilter />,
      code: `<FilterMenu label="Status" value={status} onClear={() => setStatus(undefined)}>…</FilterMenu>`,
    },
    {
      title: "ViewToggle: two and three options",
      render: () => <Views />,
      code: `<ViewToggle value={view} onChange={setView} options={[{ value: "table", icon: <List />, label: "Table" }, { value: "grid", icon: <LayoutGrid />, label: "Grid" }]} />`,
    },
    {
      title: "BulkBar: the white card at the bottom while rows are ticked",
      wide: true,
      render: () => <Bulk />,
      code: `<BulkBar count={2} label="Two coils selected · 24,800 lbs" onClear={clear}
  actions={<><Button variant="outline" size="sm">Move</Button><Button size="sm">Add to load</Button></>} />`,
    },
  ],
  props: [
    { name: "Toolbar.filters / search", type: "ReactNode", description: "Left side, in that order: the FiltersButton, then the SearchInput." },
    { name: "Toolbar.actions / view", type: "ReactNode", description: "Right side: the page's own buttons, then ExportButton, then Columns." },
    { name: "Toolbar.active", type: "ReactNode", description: "The filters that are on, as gray FilterChips; a second row only when present." },
    { name: "FiltersButton.count / open", type: "number / boolean", description: "Small white Filters button; the count in brackets, \"Filters (2)\", not a bubble." },
    { name: "ExportButton.onExport", type: "() => void | Promise", description: "Small white Export to Excel with a download icon; a spinner while the promise runs." },
    { name: "SearchInput.value / onChange / size", type: "string / (value) => void / 'sm' | 'md' | 'floor'", default: "'md'", description: "Controlled, magnifier always, clears from the ×. 288px wide from the small breakpoint." },
    { name: "SearchInput.onDebouncedChange / debounceMs / shortcut", type: "(value) => void / number / boolean", default: "250 / false", description: "Fires after typing pauses; the / key focuses the box." },
    { name: "FilterChip.label / value / onRemove / size", type: "ReactNode / ReactNode / () => void / 'md' | 'floor'", description: "Applied: the gray pill, column name darker with a colon, a small gray ×. Without onRemove it is a white pill that opens something." },
    { name: "FilterMenu.label / value / onClear", type: "ReactNode / ReactNode / () => void", description: "A chip that opens a small box; for one-off filters outside a list." },
    { name: "ViewToggle.options / value / onChange", type: "{ value, icon, label }[] / string / (value) => void", description: "Two or three icon options, aria-pressed." },
    { name: "BulkBar.count / label / actions / onClear", type: "number / ReactNode / ReactNode / () => void", description: "A white, lifted card, sticky at the bottom: what is ticked on the left, Clear and the buttons on the right." },
  ],
};
