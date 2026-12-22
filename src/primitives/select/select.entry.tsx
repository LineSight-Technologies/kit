import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Field } from "../field/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue, SimpleSelect } from "./select";

const meta = MANIFEST.find((m) => m.id === "select")!;

const itemForms = [
  { value: "coil", label: "Coil" },
  { value: "sheet", label: "Sheet bundle" },
];

const units = [
  { value: "cwt", label: "per cwt" },
  { value: "lb", label: "per lb" },
  { value: "ton", label: "per ton" },
  { value: "each", label: "each" },
];

export const selectEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "A short fixed list",
      render: () => (
        <div className="flex w-72 flex-col gap-4">
          <Field label="Item form">
            <SimpleSelect options={itemForms} defaultValue="coil" />
          </Field>
          <Field label="Price unit">
            <SimpleSelect options={units} placeholder="Choose…" />
          </Field>
        </div>
      ),
      code: `<Field label="Item form">\n  <SimpleSelect options={[{ value: "coil", label: "Coil" }, { value: "sheet", label: "Sheet bundle" }]} />\n</Field>`,
    },
    {
      title: "Three heights",
      render: () => (
        <div className="flex w-72 flex-col gap-3">
          <SimpleSelect size="sm" options={units} defaultValue="cwt" aria-label="Unit in a row" />
          <SimpleSelect options={units} defaultValue="cwt" aria-label="Unit on a page" />
          <Field label="Recoiler" size="floor">
            <SimpleSelect
              options={[
                { value: "1", label: "Recoiler 1" },
                { value: "2", label: "Recoiler 2" },
              ]}
              defaultValue="1"
            />
          </Field>
        </div>
      ),
      code: `<SimpleSelect size="sm" … />   // table rows\n<SimpleSelect … />             // pages\n<Field size="floor"><SimpleSelect … /></Field>   // floor: 48px box, 48px lines`,
    },
    {
      title: "Groups in the list",
      render: () => (
        <div className="w-72">
          <Select defaultValue="sl62">
            <SelectTrigger aria-label="Line">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Slitters</SelectLabel>
                <SelectItem value="sl62">SL-62</SelectItem>
                <SelectItem value="sl48">SL-48</SelectItem>
              </SelectGroup>
              <SelectGroup>
                <SelectLabel>Cut to length</SelectLabel>
                <SelectItem value="ctl72">CTL-72</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      ),
      code: `<SelectGroup>\n  <SelectLabel>Slitters</SelectLabel>\n  <SelectItem value="sl62">SL-62</SelectItem>\n</SelectGroup>`,
    },
    {
      title: "Error and disabled",
      render: () => (
        <div className="flex w-72 flex-col gap-4">
          <Field label="Terms" required error="Choose the payment terms">
            <SimpleSelect options={[{ value: "n30", label: "Net 30" }, { value: "n60", label: "Net 60" }]} placeholder="Choose…" />
          </Field>
          <SimpleSelect options={itemForms} defaultValue="coil" disabled aria-label="Item form" />
        </div>
      ),
      code: `<Field label="Terms" required error="Choose the payment terms">\n  <SimpleSelect options={terms} placeholder="Choose…" />\n</Field>`,
    },
  ],
  props: [
    { name: "size", type: "'sm' | 'md' | 'floor' | 'floor-lg' | 'lg'", default: "'md' (floor inside a floor Field)", description: "Same heights as Input. Floor sizes also open 48px list lines. `lg` is deprecated and renders as `md`." },
    { name: "options", type: "{ value, label, disabled? }[]", description: "SimpleSelect only. Up to about 7; more belong in a Combobox." },
    { name: "placeholder", type: "string", description: "Shown in gray until something is chosen. The ERP's is \"Choose…\"." },
  ],
};
