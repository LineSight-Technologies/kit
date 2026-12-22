import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Field } from "../field/field";
import { Segmented } from "./segmented";

const meta = MANIFEST.find((m) => m.id === "segmented")!;

const rates = [
  { value: "load", label: "Per load" },
  { value: "cwt", label: "Per 100 lbs" },
  { value: "lb", label: "Per pound" },
];

export const segmentedEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "The chosen segment is black",
      render: () => (
        <Field label="Freight rate">
          <Segmented options={rates} defaultValue="cwt" />
        </Field>
      ),
      code: `<Field label="Freight rate">\n  <Segmented options={[{ value: "load", label: "Per load" }, …]} value={rate} onValueChange={setRate} />\n</Field>`,
    },
    {
      title: "Sizes",
      render: () => (
        <div className="flex flex-col items-start gap-3">
          <Segmented aria-label="Small" options={rates} defaultValue="load" />
          <Segmented aria-label="Desk" size="md" options={rates} defaultValue="load" />
        </div>
      ),
      code: `<Segmented options={…} />            // 32px, 12px words\n<Segmented size="md" options={…} />  // 36px, 14px words`,
    },
    {
      title: "Floor screens, full width",
      render: () => (
        <div className="w-96">
          <Field label="Recoiler" size="floor">
            <Segmented
              stretch
              defaultValue="1"
              options={[
                { value: "1", label: "Recoiler 1" },
                { value: "2", label: "Recoiler 2" },
              ]}
            />
          </Field>
        </div>
      ),
      code: `<Field label="Recoiler" size="floor">\n  <Segmented stretch options={…} />\n</Field>   // 48px; size="floor-lg" is 56px`,
    },
  ],
  props: [
    { name: "options", type: "{ value, label, disabled? }[]", description: "Two to four short choices. Or pass SegmentedItem children." },
    { name: "value / defaultValue / onValueChange", type: "string", description: "As a radio group; arrow keys move the choice." },
    { name: "size", type: "'sm' | 'md' | 'floor' | 'floor-lg'", default: "'sm' (floor inside a floor Field)", description: "32 / 36 / 48 / 56px." },
    { name: "stretch", type: "boolean", default: "false", description: "Fill the width, segments share it equally." },
  ],
};
