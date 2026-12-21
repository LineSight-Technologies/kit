import * as React from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { SuggestedValue } from "./suggested-value";

const meta = MANIFEST.find((m) => m.id === "suggested-value")!;

function PriceBox() {
  const [price, setPrice] = React.useState("$0.5400");
  return (
    <div className="flex w-72 flex-col gap-1.5 rounded-lg border border-line bg-surface-card px-4 py-3.5">
      <label htmlFor="sv-price" className="text-sm font-medium text-fg">
        Price per lb
      </label>
      <input
        id="sv-price"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        className="h-control w-48 rounded-md border border-line-strong bg-surface-card px-2.5 text-sm tabular-nums text-fg outline-none focus:border-focus"
      />
      <SuggestedValue value="$0.5200" source="contract" onUse={() => setPrice("$0.5200")} className="mt-0.5" />
    </div>
  );
}

export const suggestedValueEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Under a price box",
      render: () => <PriceBox />,
      code: `<SuggestedValue value={formatUnitPrice(s.price, "lb")} source="contract" onUse={() => setPrice(s.price)} />`,
    },
  ],
  props: [
    { name: "value", type: "ReactNode", description: "The suggested value, already formatted." },
    { name: "source", type: "ReactNode", description: "Where it came from: contract, last order." },
    { name: "onUse", type: "() => void", description: "Puts the value in the box." },
    { name: "label / useLabel", type: "string", default: "'Suggested' / 'Use'", description: "The words, for translation." },
  ],
};
