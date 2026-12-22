"use client";

import * as React from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { DayStepper } from "./day-stepper";

const meta = MANIFEST.find((m) => m.id === "day-stepper")!;

function Example({ size, step = 1, initial = "2026-12-21" }: { size?: "md" | "floor"; step?: number; initial?: string }) {
  const [day, setDay] = React.useState(initial);
  return <DayStepper value={day} onChange={setDay} today="2026-12-21" size={size} step={step} />;
}

export const dayStepperEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "On a floor report: 48px, a day at a time",
      wide: true,
      render: () => <Example size="floor" />,
      code: `<DayStepper size="floor" value={day} onChange={setDay} today={plantToday} />`,
    },
    {
      title: "On the desk, stepping a 3-day view",
      render: () => <Example step={3} initial="2026-12-24" />,
      code: `<DayStepper value={day} onChange={setDay} today={plantToday} step={3} />
// addDays("2026-12-31", 1) === "2027-01-01"`,
    },
  ],
  props: [
    { name: "value / onChange", type: "string / (day: string) => void", description: "The day showing, YYYY-MM-DD, and the new day." },
    { name: "today", type: "string", description: "The plant's today, YYYY-MM-DD; Today jumps to it and is marked while it shows." },
    { name: "step", type: "number", default: "1", description: "Days an arrow moves: 1, or the width of a 3- or 7-day view." },
    { name: "size", type: "\"md\" | \"floor\"", default: "\"md\"", description: "floor: every part 48px tall with 16px words." },
    { name: "previousLabel / nextLabel / todayLabel / dateLabel", type: "string", description: "Override the kit's words (\"Previous day\", \"Next day\", \"Today\", \"Day\")." },
    { name: "disabled", type: "boolean", description: "Turns every part off." },
  ],
};
