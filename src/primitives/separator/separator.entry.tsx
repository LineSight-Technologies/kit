import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Separator } from "./separator";

const meta = MANIFEST.find((m) => m.id === "separator")!;

export const separatorEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Horizontal",
      render: () => (
        <div className="flex w-72 flex-col gap-3 text-sm text-fg-2">
          <span>Coil M410074 received</span>
          <Separator />
          <span>Coil M410082 received</span>
        </div>
      ),
      code: `<Separator />`,
    },
    {
      title: "Vertical",
      render: () => (
        <div className="flex h-5 items-center gap-3 text-sm text-fg-2">
          <span>SL-62</span>
          <Separator orientation="vertical" />
          <span>0.0598 × 48" HDG</span>
          <Separator orientation="vertical" />
          <span>41,200 lbs</span>
        </div>
      ),
      code: `<div className="flex items-center gap-3">
  <span>SL-62</span>
  <Separator orientation="vertical" />
  <span>41,200 lbs</span>
</div>`,
    },
    {
      title: "With label",
      render: () => (
        <div className="flex w-80 flex-col gap-3 text-sm text-fg-2">
          <span>Pattern released to floor</span>
          <Separator label="Yesterday" />
          <span>Pattern approved by scheduler</span>
          <Separator label="Oct 12, 2026" />
          <span>Order SO 10234 entered</span>
        </div>
      ),
      code: `<Separator label="Yesterday" />`,
    },
    {
      title: "Strong: the heavier line above totals",
      render: () => (
        <div className="flex w-80 flex-col gap-2 text-sm text-fg">
          <div className="flex justify-between">
            <span className="text-fg-2">Line 1 · 0.0598 × 48" HDG</span>
            <span className="tabular-nums">$9,400.00</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-fg-2">Line 2 · 0.0478 × 36" CR</span>
            <span className="tabular-nums">$3,870.00</span>
          </div>
          <Separator variant="strong" />
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span className="tabular-nums">$13,270.00</span>
          </div>
        </div>
      ),
      code: `<Separator variant="strong" />   // only where a printed form has a heavy line`,
    },
    {
      title: "Non-decorative (exposed to assistive tech)",
      render: () => (
        <div className="flex w-72 flex-col gap-3 text-sm text-fg-2">
          <span>Slitter settings</span>
          <Separator decorative={false} />
          <span>Knife tolerances</span>
        </div>
      ),
      code: `<Separator decorative={false} />`,
    },
  ],
  props: [
    { name: "orientation", type: "'horizontal' | 'vertical'", default: "'horizontal'", description: "Vertical needs a flex parent with a height, or self-stretch does the rest." },
    { name: "label", type: "ReactNode", description: "Short text centered between two hairlines. Horizontal only." },
    { name: "variant", type: "'default' | 'strong'", default: "'default'", description: "Default: the thin beige line. Strong: 2px near-black, above totals only." },
    { name: "decorative", type: "boolean", default: "true", description: "False renders role=separator for screen readers." },
  ],
};
