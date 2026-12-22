import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Checkbox } from "./checkbox";

const meta = MANIFEST.find((m) => m.id === "checkbox")!;

export const checkboxEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Ticked is solid black",
      render: () => (
        <div className="flex flex-col gap-3">
          <Checkbox label="Pulled" defaultChecked />
          <Checkbox label="Weighed" />
          <Checkbox label="Some lines picked" indeterminate />
          <Checkbox label="Invoiced" disabled />
        </div>
      ),
      code: `<Checkbox label="Pulled" defaultChecked />\n<Checkbox label="Some lines picked" indeterminate />`,
    },
    {
      title: "On/off setting with a Save after it",
      render: () => (
        <div className="flex w-96 flex-col gap-4">
          <Checkbox
            label="Include reserved coils"
            hint="Coils held for a customer can go into this plan."
            defaultChecked
          />
          <Checkbox label="Allow mixed heats in one bundle" hint="Packaging warns before it combines two heats." />
        </div>
      ),
      code: `<Checkbox\n  label="Include reserved coils"\n  hint="Coils held for a customer can go into this plan."\n/>`,
    },
    {
      title: "Tick boxes in place of toggle chips",
      render: () => (
        <fieldset className="w-96">
          <legend className="mb-2 text-sm font-medium text-fg">Show these lines</legend>
          <div className="grid grid-cols-3 gap-x-4 gap-y-2">
            {["SL-62", "SL-48", "CTL-72", "Leveler", "Shear", "Packaging"].map((l, i) => (
              <Checkbox key={l} label={l} defaultChecked={i < 3} />
            ))}
          </div>
        </fieldset>
      ),
      code: `<div className="grid grid-cols-3 gap-x-4 gap-y-2">\n  {lines.map((l) => <Checkbox key={l.id} label={l.name} … />)}\n</div>`,
    },
    {
      title: "Floor screens (32px)",
      render: () => (
        <div className="flex flex-col gap-3">
          <Checkbox size="floor" label="Edge trim pulled" defaultChecked />
          <Checkbox size="floor" label="Tag printed" />
        </div>
      ),
      code: `<Checkbox size="floor" label="Edge trim pulled" />`,
    },
  ],
  props: [
    { name: "label", type: "ReactNode", description: "Clicking it toggles the box." },
    { name: "hint", type: "ReactNode", description: "Gray 12px line under the label: the on/off setting look." },
    { name: "size", type: "'md' | 'floor' | 'sm'", default: "'md' (floor inside a floor Field)", description: "16px / 32px. `sm` is deprecated and renders as `md`." },
    { name: "indeterminate", type: "boolean", description: "A dash instead of the tick (some rows chosen)." },
  ],
};
