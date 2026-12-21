import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { RadioCards, RadioGroup, RadioGroupItem } from "./radio-group";

const meta = MANIFEST.find((m) => m.id === "radio-group")!;

export const radioGroupEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Radios are black",
      render: () => (
        <RadioGroup defaultValue="pickup" aria-label="How it ships">
          <RadioGroupItem value="pickup" label="Customer pickup" />
          <RadioGroupItem value="our" label="Our truck" />
          <RadioGroupItem value="common" label="Common carrier" />
        </RadioGroup>
      ),
      code: `<RadioGroup defaultValue="pickup" aria-label="How it ships">\n  <RadioGroupItem value="pickup" label="Customer pickup" />\n  …\n</RadioGroup>`,
    },
    {
      title: "Option cards: a sentence under each choice",
      render: () => (
        <div className="w-[34rem]">
          <RadioCards
            aria-label="Load 12"
            columns={2}
            defaultValue="remove"
            options={[
              { value: "remove", title: "Take the tag off this load", description: "The other 3 tags still ship on Dec 22." },
              { value: "cancel", title: "Cancel the load", description: "Every tag on it goes back to Ready to ship." },
            ]}
          />
        </div>
      ),
      code: `<RadioCards\n  columns={2}\n  options={[{ value: "remove", title: "Take the tag off this load", description: "The other 3 tags still ship on Dec 22." }, …]}\n/>`,
    },
    {
      title: "Cards with the round mark, stacked",
      render: () => (
        <div className="w-96">
          <RadioCards
            aria-label="Cancel PO 4"
            indicator
            defaultValue="open"
            options={[
              { value: "open", title: "Cancel what is still open", description: "Received coils stay on the PO." },
              { value: "all", title: "Cancel the whole PO", description: "Only when nothing has been received." },
            ]}
          />
        </div>
      ),
      code: `<RadioCards indicator options={[…]} />`,
    },
    {
      title: "Floor screens",
      render: () => (
        <div className="w-[34rem]">
          <RadioCards
            aria-label="Scrap"
            size="floor"
            columns={2}
            options={[
              { value: "scrap", title: "Scrap it", description: "Weighs onto the scrap bin." },
              { value: "rework", title: "Send to rework", description: "Goes back on the leveler list." },
            ]}
          />
        </div>
      ),
      code: `<RadioCards size="floor" columns={2} options={[…]} />`,
    },
  ],
  props: [
    { name: "RadioGroupItem size", type: "'md' | 'floor'", default: "'md'", description: "16px / 24px; picked is a thick black border." },
    { name: "RadioCards options", type: "{ value, title, description?, meta?, disabled? }[]", description: "One card per option. `description` is the gray sentence; `meta` sits right (a price)." },
    { name: "columns", type: "1 | 2 | 3", default: "1", description: "Cards across." },
    { name: "indicator", type: "boolean", default: "false", description: "The round mark at the left of each card." },
    { name: "size", type: "'md' | 'floor'", default: "'md'", description: "Floor cards are taller with 16px text." },
  ],
};
