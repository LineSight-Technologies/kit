import { Search } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Field } from "../field/field";
import { Input } from "./input";

const meta = MANIFEST.find((m) => m.id === "input")!;

export const inputEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Three heights: table rows, pages, floor screens",
      render: () => (
        <div className="flex w-80 flex-col gap-4">
          <Field label="In a table row (32px)" size="sm">
            <Input size="sm" defaultValue="M410074" />
          </Field>
          <Field label="On a page or pop-up (36px)">
            <Input defaultValue="Apex Fabrication" />
          </Field>
          <Field label="On a floor screen (48px)" size="floor">
            <Input defaultValue="M410074" />
          </Field>
        </div>
      ),
      code: `<Input size="sm" />            // table rows: 32px, 13px text\n<Input />                       // pages and pop-ups: 36px\n<Field label="Coil" size="floor"><Input /></Field>   // floor screens: 48px, 16px text`,
    },
    {
      title: "Numbers: right-aligned in rows, unit inside the box",
      render: () => (
        <div className="flex w-80 flex-col gap-3">
          <div className="grid grid-cols-3 gap-2">
            <Input size="sm" type="number" align="right" aria-label="Gauge (in)" defaultValue="0.0598" />
            <Input size="sm" type="number" align="right" aria-label="Width (in)" defaultValue="48" />
            <Input size="sm" type="number" align="right" aria-label="Weight (lbs)" defaultValue="12400" />
          </div>
          <Field label="Price">
            <Input type="number" leading="$" trailing="/cwt" defaultValue="42.50" />
          </Field>
        </div>
      ),
      code: `<Input size="sm" type="number" align="right" aria-label="Weight (lbs)" />\n<Input type="number" leading="$" trailing="/cwt" />`,
    },
    {
      title: "Search box",
      render: () => (
        <div className="flex w-80 flex-col gap-3">
          <Input size="sm" leading={<Search />} placeholder="Search lines" aria-label="Search lines" />
          <Input leading={<Search />} placeholder="Search orders, coils, customers" aria-label="Search" />
          <Input size="floor" leading={<Search />} placeholder="Scan or type a tag" aria-label="Tag" />
        </div>
      ),
      code: `<Input leading={<Search />} placeholder="Search orders, coils, customers" />\n// Toolbars: <SearchInput /> (built on this)`,
    },
    {
      title: "Date box",
      render: () => (
        <div className="flex w-56 flex-col gap-3">
          <Field label="Ship by">
            <Input type="date" defaultValue="2026-12-22" />
          </Field>
        </div>
      ),
      code: `<Field label="Ship by">\n  <Input type="date" />\n</Field>`,
    },
    {
      title: "Error, missing, disabled",
      render: () => (
        <div className="flex w-80 flex-col gap-4">
          <Field label="Gauge (in)" error="Enter the gauge in inches, like 0.0598">
            <Input type="number" defaultValue="16" />
          </Field>
          <Field label="Customer PO" required missing>
            <Input />
          </Field>
          <Input disabled defaultValue="SO 10234" aria-label="Sales order" />
        </div>
      ),
      code: `<Field label="Gauge (in)" error="Enter the gauge in inches, like 0.0598">\n  <Input type="number" />\n</Field>\n<Field label="Customer PO" required missing><Input /></Field>`,
    },
  ],
  props: [
    { name: "size", type: "'sm' | 'md' | 'floor' | 'floor-lg' | 'lg'", default: "'md' (floor inside a floor Field)", description: "32px rows / 36px pages / 48px floor / 56px floor step screens. `lg` is deprecated and renders as `md`." },
    { name: "align", type: "'left' | 'right'", default: "'left'", description: "Right-align numbers in table rows." },
    { name: "leading", type: "ReactNode", description: "Icon or short text inside the box, before the text. Icons are 14 / 16 / 20px with the box." },
    { name: "trailing", type: "ReactNode", description: "Icon or unit inside the box, after the text (\"in\", \"/cwt\")." },
    { name: "type", type: "string", default: "'text'", description: "`number` sets inputMode=decimal; numbers and dates use tabular numerals; the wheel never changes a focused number." },
    { name: "aria-invalid", type: "boolean", description: "Red outline. Set automatically inside a Field with an error." },
  ],
};
