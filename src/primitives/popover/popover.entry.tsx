import { AlertTriangle, Bell, Columns3 } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { IconButton } from "../icon-button/icon-button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "./popover";

const meta = MANIFEST.find((m) => m.id === "popover")!;

function Warnings() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" leadingIcon={<AlertTriangle />}>
          2 warnings
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <ul className="flex flex-col gap-2">
          <li>Coil M410074 is 200 lbs short of SO 10234.</li>
          <li>SL-62 needs a knife change before WO-07006.</li>
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function Columns() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" leadingIcon={<Columns3 />}>
          Columns
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60">
        <div className="flex flex-col gap-2.5">
          <Checkbox label="Customer" defaultChecked />
          <Checkbox label="Ship by" defaultChecked />
          <Checkbox label="Weight" />
        </div>
        <div className="mt-3 flex justify-end">
          <PopoverClose asChild>
            <Button size="sm" variant="outline">
              Done
            </Button>
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Notices() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconButton label="Notices" variant="outline" size="md" tooltip={false}>
          <Bell />
        </IconButton>
      </PopoverTrigger>
      <PopoverContent variant="list" align="end" className="w-80">
        {["PO 4 arrived at the dock", "INV-3 is 10 days past due", "WO-07006 finished on SL-62"].map((n) => (
          <button key={n} type="button" className="block w-full rounded-md px-2.5 py-2 text-left hover:bg-surface-2">
            {n}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

export const popoverEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Compact: white card, 12px padding, 13px words",
      render: () => (
        <div className="flex flex-wrap gap-2">
          <Warnings />
          <Columns />
        </div>
      ),
      code: `<Popover>
  <PopoverTrigger asChild><Button variant="outline" size="sm">2 warnings</Button></PopoverTrigger>
  <PopoverContent align="start" className="w-80">…</PopoverContent>
</Popover>`,
    },
    {
      title: "A list to pick from",
      render: () => <Notices />,
      code: `<PopoverContent variant="list" className="w-80">…rows…</PopoverContent>`,
    },
  ],
  props: [
    { name: "variant", type: "'compact' | 'list'", default: "'compact'", description: "compact: 12px padding, 13px words. list: 4px inset, rows edge to edge." },
    { name: "side", type: "'top' | 'right' | 'bottom' | 'left'", default: "'bottom'", description: "Which side of the trigger the panel opens on." },
    { name: "align", type: "'start' | 'center' | 'end'", default: "'center'", description: "Alignment along the trigger." },
    { name: "className", type: "string", description: "Width: w-60 to w-80 (288px by default)." },
    { name: "open / onOpenChange", type: "boolean / (open) => void", description: "Controlled mode. Omit for uncontrolled (`defaultOpen`)." },
  ],
};
