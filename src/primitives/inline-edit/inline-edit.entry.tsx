"use client";

import { useState } from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { InlineEdit } from "./inline-edit";

const meta = MANIFEST.find((m) => m.id === "inline-edit")!;

function PriceLine() {
  const [price, setPrice] = useState("42.50");
  return (
    <div className="flex w-full max-w-96 flex-wrap items-center justify-between gap-2 text-sm text-fg">
      <span>M410074 · 0.0598 × 48&quot; HDG</span>
      <InlineEdit
        value={price}
        onCommit={setPrice}
        label="Price per cwt for M410074"
        prefix={<span className="text-xs text-fg-3">$</span>}
        suffix="/cwt"
        validationMessage="Enter a price greater than zero."
        validate={(t) => Number.isFinite(Number(t)) && Number(t) > 0}
      >
        ${Number(price).toFixed(2)}/cwt
      </InlineEdit>
    </div>
  );
}

export const inlineEditEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Click the dotted value to correct it",
      render: () => <PriceLine />,
      code: `<InlineEdit value={price} onCommit={savePrice} label="Price per cwt for M410074" prefix="$" suffix="/cwt"\n  validationMessage="Enter a price greater than zero."\n  validate={(t) => Number.isFinite(Number(t)) && Number(t) > 0}>\n  {money(price)}/cwt\n</InlineEdit>`,
    },
  ],
  props: [
    { name: "children", type: "ReactNode", description: "The value as it reads at rest." },
    { name: "value", type: "string", description: "The text the box starts with." },
    { name: "onCommit", type: "(text) => void", description: "Enter or clicking away; not called on Esc or when unchanged." },
    { name: "label", type: "string", description: "Accessible name of the value and the box." },
    { name: "prefix / suffix", type: "ReactNode", description: "Before and after the box while editing (\"$\", \"/cwt\")." },
    { name: "validate", type: "(text) => boolean", description: "Only valid drafts commit. Without a validation message, Enter or leaving the field restores the saved value." },
    { name: "validationMessage", type: "string", description: "Keep the rejected draft visible for correction. Escape cancels the edit; a pop-up around it stays open." },
    { name: "align", type: "'left' | 'right'", default: "'right'", description: "Numbers sit right." },
  ],
};
