import { Download, Plus, Printer, Save } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "./button";

const meta = MANIFEST.find((m) => m.id === "button")!;

export const buttonEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Kinds: black main, white for the rest, no box, red and amber yes buttons",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button>Save bill</Button>
          <Button variant="outline">Cancel</Button>
          <Button variant="ghost">Clear</Button>
          <Button variant="danger">Void invoice</Button>
          <Button variant="warn">Ship anyway</Button>
        </div>
      ),
      code: `<Button>Save bill</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost">Clear</Button>
<Button variant="danger">Void invoice</Button>   {/* only as the yes button of a confirm */}
<Button variant="warn">Ship anyway</Button>      {/* only to go past a warning */}`,
    },
    {
      title: "Heights: 32 tables and cards, 36 pages and pop-ups, 44 builder footers",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline">
            Print
          </Button>
          <Button size="md">Save</Button>
          <Button size="lg">Release to floor</Button>
        </div>
      ),
      code: `<Button size="sm" variant="outline">Print</Button>
<Button>Save</Button>
<Button size="lg">Release to floor</Button>`,
    },
    {
      title: "Floor screens and the scanner: 56",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button size="floor" variant="outline" leadingIcon={<Printer />}>
            Print tags
          </Button>
          <Button size="floor">Complete WO-07006</Button>
        </div>
      ),
      code: `<Button size="floor" variant="outline" leadingIcon={<Printer />}>Print tags</Button>
<Button size="floor">Complete WO-07006</Button>`,
    },
    {
      title: "New record, add a line, export",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button leadingIcon={<Plus />}>New sales order</Button>
          <Button size="sm" variant="outline" leadingIcon={<Plus />}>
            Add line
          </Button>
          <Button size="sm" variant="outline" leadingIcon={<Download />}>
            Export
          </Button>
        </div>
      ),
      code: `<Button leadingIcon={<Plus />}>New sales order</Button>
<Button size="sm" variant="outline" leadingIcon={<Plus />}>Add line</Button>
<Button size="sm" variant="outline" leadingIcon={<Download />}>Export</Button>`,
    },
    {
      title: "Working and cannot be pressed",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button loading loadingText="Saving…" leadingIcon={<Save />}>
            Save
          </Button>
          <Button variant="outline" loading loadingText="Printing…">
            Print
          </Button>
          <Button disabled>Approve</Button>
          <Button variant="outline" disabled>
            Export
          </Button>
        </div>
      ),
      code: `<Button loading={saving} loadingText="Saving…">Save</Button>
<Button disabled>Approve</Button>`,
    },
    {
      title: "In context: a pop-up footer",
      render: () => (
        <div className="flex w-full max-w-lg items-center justify-end gap-2 rounded-lg border border-line bg-surface p-4">
          <span className="mr-auto text-xs text-fg-3">SO 10234 · Apex Fabrication</span>
          <Button variant="outline">Cancel</Button>
          <Button>Save order</Button>
        </div>
      ),
      wide: true,
    },
  ],
  props: [
    {
      name: "variant",
      type: "'primary' | 'outline' | 'ghost' | 'danger' | 'warn' | 'secondary' | 'link'",
      default: "'primary'",
      description:
        "primary is black, one per screen. outline is every other action. danger and warn are only the yes button of a confirm. secondary (now outline) and link (now the text-link look) are deprecated.",
    },
    {
      name: "size",
      type: "'sm' | 'md' | 'lg' | 'floor'",
      default: "'md'",
      description: "32 / 36 / 44 / 56px. sm and md grow to 36 and 44px under 1024px wide.",
    },
    { name: "loading", type: "boolean", default: "false", description: "Spinner in the icon slot, disabled, aria-busy." },
    { name: "loadingText", type: "ReactNode", description: "Words while loading: \"Saving…\". Defaults to the label." },
    { name: "leadingIcon", type: "ReactNode", description: "A lucide icon before the label: 16px, 20px at the floor sizes." },
    { name: "trailingIcon", type: "ReactNode", description: "A lucide icon after the label." },
    { name: "fullWidth", type: "boolean", default: "false", description: "Stretch to the parent width." },
    { name: "asChild", type: "boolean", default: "false", description: "Style the child element (a router Link). Icons and loading are not applied." },
    { name: "disabled", type: "boolean", default: "false", description: "Native disabled; drawn at 40%." },
  ],
};
