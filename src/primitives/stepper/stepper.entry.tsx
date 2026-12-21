"use client";

import { useState } from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Stepper } from "./stepper";

const meta = MANIFEST.find((m) => m.id === "stepper")!;

function Cuts({ floor }: { floor?: boolean }) {
  const [n, setN] = useState(4);
  return (
    <div className="flex items-center gap-3 text-sm text-fg">
      <span className="tabular-nums">12.000 in</span>
      <Stepper
        aria-label="Cuts of 12.000 in"
        value={n}
        onValueChange={setN}
        min={1}
        max={6}
        size={floor ? "floor" : undefined}
        decrementLabel="One fewer cut"
        incrementLabel="One more cut"
      />
    </div>
  );
}

export const stepperEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Cuts of a width",
      render: () => <Cuts />,
      code: `<Stepper aria-label="Cuts of 12.000 in" value={n} onValueChange={setN} min={1} canIncrement={fits}\n  decrementLabel="One fewer cut" incrementLabel="One more cut" />`,
    },
    {
      title: "Floor screens",
      render: () => <Cuts floor />,
      code: `<Stepper size="floor" … />`,
    },
  ],
  props: [
    { name: "value / onValueChange", type: "number", description: "Controlled count." },
    { name: "min / max / step", type: "number", default: "0 / — / 1", description: "Minus is off at min, plus at max." },
    { name: "canIncrement", type: "boolean", default: "true", description: "Turns plus off for a reason the stepper cannot see (no room left on the coil)." },
    { name: "format", type: "(n) => ReactNode", default: "\"× n\"", description: "How the count reads." },
    { name: "decrementLabel / incrementLabel", type: "string", default: "'Decrease' / 'Increase'", description: "Name the thing: \"One fewer cut\"." },
    { name: "size", type: "'md' | 'floor'", default: "'md'", description: "36px / 48px." },
  ],
};
