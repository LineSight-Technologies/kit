import { MoreHorizontal, Pencil, Printer, RefreshCw, Trash2, X } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { IconButton } from "./icon-button";

const meta = MANIFEST.find((m) => m.id === "icon-button")!;

export const iconButtonEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Gray icon in a 32px square, no border",
      render: () => (
        <div className="flex flex-wrap items-center gap-1">
          <IconButton label="Edit line">
            <Pencil />
          </IconButton>
          <IconButton label="Print">
            <Printer />
          </IconButton>
          <IconButton label="More actions">
            <MoreHorizontal />
          </IconButton>
          <IconButton label="Remove line" variant="remove">
            <Trash2 />
          </IconButton>
        </div>
      ),
      code: `<IconButton label="Edit line"><Pencil /></IconButton>
<IconButton label="Remove line" variant="remove"><Trash2 /></IconButton>`,
    },
    {
      title: "Beside the record's buttons: white with a border",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <IconButton label="Refresh" variant="outline" size="md">
            <RefreshCw />
          </IconButton>
          <IconButton label="Refresh" variant="outline" size="md" loading>
            <RefreshCw />
          </IconButton>
          <IconButton label="Print" variant="outline" size="md" disabled>
            <Printer />
          </IconButton>
        </div>
      ),
      code: `<IconButton label="Refresh" variant="outline" size="md"><RefreshCw /></IconButton>`,
    },
    {
      title: "Floor screens and the scanner: 44px square",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <IconButton label="Remove coil M410074" variant="remove" size="floor">
            <Trash2 />
          </IconButton>
          <IconButton label="Close" variant="outline" size="floor" tooltip={false}>
            <X />
          </IconButton>
        </div>
      ),
      code: `<IconButton label="Remove coil M410074" variant="remove" size="floor"><Trash2 /></IconButton>`,
    },
    {
      title: "In context: lines of a sales order",
      render: () => (
        <div className="w-full max-w-xl overflow-hidden rounded-lg border border-line bg-surface-card">
          {[
            ["1", "0.0598 × 48\" HDG", "12,000 lbs"],
            ["2", "0.0598 × 36\" HDG", "8,400 lbs"],
            ["3", "0.0747 × 60\" CR", "21,150 lbs"],
          ].map(([line, spec, wt], i) => (
            <div key={line} className={["group flex h-12 items-center gap-4 px-3 text-sm", i > 0 ? "border-t border-line" : ""].join(" ")}>
              <span className="w-6 tabular-nums text-fg-3">{line}</span>
              <span className="flex-1 text-fg">{spec}</span>
              <span className="w-24 text-right tabular-nums text-fg-2">{wt}</span>
              <IconButton label={`Remove line ${line}`} variant="remove">
                <Trash2 />
              </IconButton>
            </div>
          ))}
        </div>
      ),
      wide: true,
    },
  ],
  props: [
    { name: "label", type: "string", description: "Required. Accessible name and tooltip text." },
    {
      name: "variant",
      type: "'ghost' | 'remove' | 'outline' | 'primary' | 'danger' | 'warn' | 'secondary'",
      default: "'ghost'",
      description: "ghost: tools on a line. remove: the trash can, red only when pointed at. outline: beside a record's buttons.",
    },
    { name: "size", type: "'sm' | 'md' | 'lg' | 'floor'", default: "'sm'", description: "Square 32 / 36 / 40 / 44px; floor draws a 20px icon." },
    { name: "tooltip", type: "boolean", default: "true", description: "Set false to suppress the tooltip (a close X, a menu trigger)." },
    { name: "tooltipSide", type: "'top' | 'right' | 'bottom' | 'left'", default: "'top'", description: "Where the tooltip appears." },
    { name: "shortcut", type: "string", description: "Keyboard shortcut shown in the tooltip." },
    { name: "loading", type: "boolean", default: "false", description: "Spinner replaces the icon; disabled and aria-busy." },
    { name: "asChild", type: "boolean", default: "false", description: "Style the child element (a router Link)." },
  ],
};
