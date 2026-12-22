"use client";

import { useState } from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Field } from "../field/field";
import { Slider } from "./slider";

const meta = MANIFEST.find((m) => m.id === "slider")!;

function Margin() {
  const [v, setV] = useState(18);
  return (
    <div className="w-80">
      <Field label="Target margin">
        <div className="flex items-center gap-3">
          <Slider value={v} onValueChange={setV} min={0} max={40} className="flex-1" />
          <span className="w-10 text-right text-sm tabular-nums text-fg">{v}%</span>
        </div>
      </Field>
    </div>
  );
}

export const sliderEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "With the number beside it",
      render: () => <Margin />,
      code: `<Slider value={margin} onValueChange={setMargin} min={0} max={40} />\n<span className="tabular-nums">{margin}%</span>`,
    },
  ],
  props: [
    { name: "value / defaultValue", type: "number", description: "Controlled or not." },
    { name: "onValueChange", type: "(value: number) => void", description: "Called with the number while dragging." },
    { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "Native range limits." },
  ],
};
