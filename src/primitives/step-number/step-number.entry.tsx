import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { StepNumber } from "./step-number";

const meta = MANIFEST.find((m) => m.id === "step-number")!;

export const stepNumberEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Steps of the work order builder",
      render: () => (
        <div className="flex w-full max-w-md flex-col gap-2">
          {["Order lines", "Master coil", "Cuts"].map((title, i) => (
            <div key={title} className="flex items-center gap-2.5 rounded-lg border border-line bg-surface-card px-3.5 py-3 text-base font-semibold text-fg">
              <StepNumber>{i + 1}</StepNumber>
              {title}
            </div>
          ))}
        </div>
      ),
      code: `<StepNumber>1</StepNumber> Order lines`,
      wide: true,
    },
    {
      title: "Stops of a load",
      render: () => (
        <div className="flex flex-col gap-2 text-sm text-fg">
          {["Apex Fabrication · Dallas", "Delta Machine · Fort Worth"].map((stop, i) => (
            <span key={stop} className="inline-flex items-center gap-2.5">
              <StepNumber>{i + 1}</StepNumber>
              {stop}
            </span>
          ))}
        </div>
      ),
      code: `{stops.map((s, i) => <><StepNumber>{i + 1}</StepNumber> {s.name}</>)}`,
    },
  ],
  props: [{ name: "children", type: "ReactNode", description: "The number. Finished steps keep the same look." }],
};
