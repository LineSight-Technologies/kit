import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { SplitPane } from "./split-pane";

const meta = MANIFEST.find((m) => m.id === "split-pane")!;

function List({ title, rows }: { title: string; rows: string[] }) {
  return (
    <div className="rounded-lg border border-line bg-surface-card p-4 shadow-ls-1">
      <h3 className="mb-2 font-display text-base font-semibold text-fg">{title}</h3>
      <ul className="flex flex-col text-sm text-fg">
        {rows.map((r) => (
          <li key={r} className="border-b border-line py-2 last:border-b-0">
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

export const splitPaneEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Plan Runs: orders and coils side by side",
      wide: true,
      render: () => (
        <SplitPane
          className="w-full"
          label="Resize the lists"
          left={<List title="Orders" rows={["SO 10234 · Apex Fabrication", "SO 10241 · Delta Machine", "SO 10252 · Barrett Steel"]} />}
          right={<List title="Coils" rows={[`M410074 · 0.0598 × 48" HDG`, `M410081 · 0.0747 × 36" CR`]} />}
        />
      ),
      code: `<SplitPane storageKey="ls:plan-runs-split" label="Resize the lists" left={<OrdersList />} right={<CoilsList />} />`,
    },
  ],
  props: [
    { name: "left / right", type: "ReactNode", description: "The two sides. Below 768px they stack." },
    { name: "label", type: "string", description: "Names the grip for a screen reader." },
    { name: "storageKey", type: "string", description: "Remembers the split in localStorage." },
    { name: "defaultSplit", type: "number", default: "50", description: "Left side's share, 20 to 80. Double-click or Enter goes back to half each." },
  ],
};
