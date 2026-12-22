import * as React from "react";
import { Archive, Ban, ChevronDown, Copy, Download, FileText, Mail, Pencil, Printer, Trash2 } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../button/button";
import {
  ActionMenu,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

const meta = MANIFEST.find((m) => m.id === "dropdown-menu")!;

function Basic() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" trailingIcon={<ChevronDown />}>
          Coil actions
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Coil M410074</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem icon={<Pencil />} shortcut="E">
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem icon={<Copy />} shortcut="⌘D">
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger icon={<Download />}>Export</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem icon={<FileText />}>CSV</DropdownMenuItem>
              <DropdownMenuItem icon={<Printer />}>Coil tag (PDF)</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<Archive />}>Archive</DropdownMenuItem>
        <DropdownMenuItem icon={<Trash2 />} destructive>
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ColumnsMenu() {
  const [gauge, setGauge] = React.useState(true);
  const [piw, setPiw] = React.useState(false);
  const [sort, setSort] = React.useState("width");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" trailingIcon={<ChevronDown />}>
          View
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuLabel>Columns</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={gauge} onCheckedChange={(v) => setGauge(v === true)}>
          Gauge
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={piw} onCheckedChange={(v) => setPiw(v === true)}>
          PIW
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="width">Width</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="weight">Weight</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="received">Received date</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RecordAndLines() {
  const [last, setLast] = React.useState<string | null>(null);
  const lineItems = (line: string) => [
    { label: "Edit line", icon: <Pencil />, onSelect: () => setLast(`Edit line ${line}`) },
    { label: "Duplicate line", icon: <Copy />, onSelect: () => setLast(`Duplicate line ${line}`) },
    { separator: true as const },
    { label: "Remove line", icon: <Trash2 />, destructive: true, onSelect: () => setLast(`Remove line ${line}`) },
  ];
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-lg border border-line bg-surface-card p-4">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-2xs font-semibold text-fg-3">Sales order</div>
          <div className="font-display text-lg font-semibold text-fg">SO 10234</div>
        </div>
        <Button variant="outline" leadingIcon={<Printer />}>
          Print
        </Button>
        <ActionMenu
          variant="record"
          items={[
            { label: "E-mail to customer", icon: <Mail />, onSelect: () => setLast("E-mail") },
            { label: "Duplicate order", icon: <Copy />, onSelect: () => setLast("Duplicate") },
            { label: "Void order", icon: <Ban />, locked: "You don't have access to: voiding orders", onSelect: () => setLast("Void") },
            { separator: true },
            { label: "Cancel order", icon: <Trash2 />, destructive: true, onSelect: () => setLast("Cancel") },
          ]}
        />
      </div>
      {(
        [
          ["1", "0.0598 × 48\" HDG", "12,000 lbs"],
          ["2", "0.0598 × 36\" HDG", "8,400 lbs"],
        ] as const
      ).map(([line, spec, wt]) => (
        <div key={line} className="flex items-center gap-3 border-t border-line pt-3 text-sm">
          <span className="w-5 tabular-nums text-fg-3">{line}</span>
          <span className="flex-1 text-fg">{spec}</span>
          <span className="tabular-nums text-fg-2">{wt}</span>
          <ActionMenu label={`Line ${line} actions`} items={lineItems(line)} />
        </div>
      ))}
      <div className="text-xs text-fg-3">{last ? `Last picked: ${last}` : "Three dots on the record and on every line."}</div>
    </div>
  );
}

function FloorMenu() {
  return (
    <ActionMenu
      size="floor"
      items={[
        { label: "Print tags", icon: <Printer />, onSelect: () => {} },
        { label: "Split coil", icon: <Copy />, onSelect: () => {} },
        { separator: true },
        { label: "Scrap coil", icon: <Trash2 />, destructive: true, onSelect: () => {} },
      ]}
    />
  );
}

export const dropdownMenuEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Three dots on the record (white, bordered) and on each line (gray, no box)",
      render: () => <RecordAndLines />,
      code: `<ActionMenu variant="record" items={[
  { label: "E-mail to customer", icon: <Mail />, onSelect: email },
  { label: "Void order", icon: <Ban />, locked: !can("orders.void") && lockedReason("voiding orders"), onSelect: voidOrder },
  { separator: true },
  { label: "Cancel order", icon: <Trash2 />, destructive: true, onSelect: askToCancel },
]} />

<ActionMenu label="Line 1 actions" items={lineItems} />   {/* variant="line" is the default */}`,
      wide: true,
    },
    {
      title: "Items, shortcuts, submenu, destructive last",
      render: () => <Basic />,
      code: `<DropdownMenu>\n  <DropdownMenuTrigger asChild><Button variant="outline">Coil actions</Button></DropdownMenuTrigger>\n  <DropdownMenuContent>\n    <DropdownMenuItem icon={<Pencil />} shortcut="E">Edit</DropdownMenuItem>\n    <DropdownMenuSeparator />\n    <DropdownMenuItem icon={<Trash2 />} destructive>Delete</DropdownMenuItem>\n  </DropdownMenuContent>\n</DropdownMenu>`,
    },
    {
      title: "Checkbox and radio items",
      render: () => <ColumnsMenu />,
      code: `<DropdownMenuCheckboxItem checked={gauge} onCheckedChange={setGauge}>Gauge</DropdownMenuCheckboxItem>\n<DropdownMenuRadioGroup value={sort} onValueChange={setSort}>\n  <DropdownMenuRadioItem value="width">Width</DropdownMenuRadioItem>\n</DropdownMenuRadioGroup>`,
    },
    {
      title: "Floor screens: 44px trigger, 48px rows",
      render: () => <FloorMenu />,
      code: `<ActionMenu size="floor" items={coilActions} />`,
    },
  ],
  props: [
    { name: "DropdownMenuItem.icon", type: "ReactNode", description: "Leading lucide icon, 16px gray." },
    { name: "DropdownMenuItem.shortcut", type: "string", description: "Rendered right-aligned as a Kbd. Display only." },
    { name: "DropdownMenuItem.destructive", type: "boolean", default: "false", description: "Marks the line (data-destructive). Drawn like the rest: the warning is the confirm step after it. Put it last." },
    { name: "DropdownMenuItem.locked", type: "boolean | string", default: "false", description: "A lock replaces the icon and the line fades; the string is the reason, shown on hover and on a tap." },
    { name: "DropdownMenuContent.size", type: "'md' | 'floor'", default: "'md'", description: "floor: 48px rows, 16px words, 20px icons." },
    { name: "ActionMenu.variant", type: "'line' | 'record'", default: "'line'", description: "line: gray dots in a 32px square with no border. record: a 36px white bordered square beside the record's buttons." },
    { name: "ActionMenu.items", type: "({ label, icon?, shortcut?, destructive?, disabled?, locked?, onSelect, \"data-*\"? } | { separator: true })[]", description: "Menu as data. data-* keys land on the line itself (\"data-action\": \"cancel-order\")." },
    { name: "ActionMenu.size", type: "'md' | 'floor'", default: "'md'", description: "floor: 44px trigger and 48px rows." },
    { name: "ActionMenu.label", type: "string", default: "'Actions'", description: "Accessible name of the three-dot trigger." },
    { name: "ActionMenu.trigger", type: "ReactNode", description: "Replaces the three-dot trigger." },
  ],
};
