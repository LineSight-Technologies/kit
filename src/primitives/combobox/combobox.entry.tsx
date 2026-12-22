"use client";

import { useState } from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Field } from "../field/field";
import { Combobox, type ComboboxOption } from "./combobox";

const meta = MANIFEST.find((m) => m.id === "combobox")!;

const customers: ComboboxOption[] = [
  { value: "apex", label: "Apex Fabrication", hint: "Tulsa, OK · Net 30" },
  { value: "barrett", label: "Barrett Steel", hint: "Houston, TX · Net 45" },
  { value: "delta", label: "Delta Machine", hint: "Memphis, TN · Net 30" },
];

const racks: ComboboxOption[] = [
  ...["A1", "A2", "A3", "A4"].map((r) => ({ value: r, label: r, display: <span className="font-semibold">{r}</span>, hint: "Floor stack", group: "Bay A" })),
  ...["B1", "B2", "B3"].map((r) => ({ value: r, label: r, display: <span className="font-semibold">{r}</span>, hint: "Cantilever rack", group: "Bay B" })),
  ...["Y1", "Y2", "Y3"].map((r) => ({ value: r, label: r, display: <span className="font-semibold">{r}</span>, hint: "Outside", group: "Yard" })),
];

const shipTos: ComboboxOption[] = [
  { value: "main", label: "Main plant", hint: "1200 Industrial Dr, Tulsa, OK 74107" },
  { value: "yard", label: "Yard 2", hint: "88 Rail Spur Rd, Tulsa, OK 74115" },
];

const productTypes: ComboboxOption[] = [
  { value: "hrpo", label: "HRPO" },
  { value: "cr", label: "Cold rolled" },
  { value: "hdg", label: "HDG" },
  { value: "galvalume", label: "Galvalume" },
  { value: "hr", label: "Hot rolled" },
];

function Picker(props: { options: ComboboxOption[]; initial?: string | null; label: string; floor?: boolean; addLabel?: string }) {
  const [value, setValue] = useState<string | null>(props.initial ?? null);
  const box = (
    <Combobox
      options={props.options}
      value={value}
      onChange={setValue}
      addOption={props.addLabel ? { label: props.addLabel, onSelect: () => {} } : undefined}
    />
  );
  return (
    <Field label={props.label} size={props.floor ? "floor" : undefined}>
      {box}
    </Field>
  );
}

function Multi() {
  const [value, setValue] = useState<string[]>(["hrpo", "hdg"]);
  return (
    <Field label="Product types">
      <Combobox multiple options={productTypes} value={value} onChange={setValue} clearable />
    </Field>
  );
}

export const comboboxEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Customer, vendor or part picker",
      render: () => (
        <div className="w-80">
          <Picker options={customers} label="Customer" initial="apex" />
        </div>
      ),
      code: `<Combobox\n  options={customers.map((c) => ({ value: c.id, label: c.name, hint: \`\${c.city} · \${c.terms}\` }))}\n  value={customerId}\n  onChange={setCustomerId}\n/>   // 7 or fewer: no search line`,
    },
    {
      title: "Location picker: areas as headings, a search line past 7",
      render: () => (
        <div className="w-80">
          <Picker options={racks} label="Rack" />
        </div>
      ),
      code: `<Combobox options={racks.map((r) => ({ value: r.code, label: r.code, display: <b>{r.code}</b>, hint: r.kind, group: r.area }))} … />`,
    },
    {
      title: "Ship-to with an add line",
      render: () => (
        <div className="w-80">
          <Picker options={shipTos} label="Ship to" initial="main" addLabel="Add ship-to…" />
        </div>
      ),
      code: `<Combobox options={shipTos} addOption={{ label: "Add ship-to…", onSelect: openAddShipTo }} … />`,
    },
    {
      title: "Several at once: tick boxes in the list",
      render: () => (
        <div className="w-80">
          <Multi />
        </div>
      ),
      code: `<Combobox multiple options={productTypes} value={types} onChange={setTypes} clearable />`,
    },
    {
      title: "Floor screens",
      render: () => (
        <div className="w-80">
          <Picker options={racks} label="Put away to" floor />
        </div>
      ),
      code: `<Field label="Put away to" size="floor">\n  <Combobox options={racks} … />\n</Field>   // 48px box, 48px list lines`,
    },
  ],
  props: [
    { name: "options", type: "ComboboxOption[]", description: "`{ value, label, hint?, display?, group?, meta?, keywords?, disabled? }`. `hint` is the gray second line; `group` puts options under a heading; `display` replaces the label in the list." },
    { name: "searchAfter", type: "number", default: "7", description: "The search line shows once there are more options than this (always with onSearch or onCreate). Search matches every word and ignores punctuation." },
    { name: "addOption", type: "{ label, onSelect }", description: "A last line that opens an add pop-up (\"Add ship-to…\", after a plus). Always shown." },
    { name: "onCreate", type: "(query) => void", description: "Offers \"Create …\" from the typed words." },
    { name: "onSearch", type: "(query) => void", description: "Remote search, debounced 200ms; called with \"\" on open." },
    { name: "multiple", type: "boolean", default: "false", description: "Tick boxes in the list, chips in the box; the list stays open." },
    { name: "size", type: "'sm' | 'md' | 'floor' | 'floor-lg' | 'lg'", default: "'md' (floor inside a floor Field)", description: "Same heights as Input." },
    { name: "placeholder / emptyText", type: "string", default: "'Choose…' / 'Nothing matches'", description: "The ERP's words." },
  ],
};
