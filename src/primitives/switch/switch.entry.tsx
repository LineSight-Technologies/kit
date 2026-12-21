import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Switch } from "./switch";

const meta = MANIFEST.find((m) => m.id === "switch")!;

export const switchEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Takes effect at once",
      render: () => (
        <div className="flex flex-col gap-3">
          <Switch label="Dark screen" />
          <Switch label="Sound on scan" defaultChecked />
          <Switch label="Show cost on this screen" disabled />
        </div>
      ),
      code: `<Switch label="Sound on scan" checked={sound} onCheckedChange={setSound} />\n// A Save button follows? Use <Checkbox label=… hint=… /> instead.`,
    },
    {
      title: "Sizes",
      render: () => (
        <div className="flex items-center gap-6">
          <Switch size="sm" aria-label="Small" defaultChecked />
          <Switch aria-label="Desk" defaultChecked />
          <Switch size="floor" aria-label="Floor" defaultChecked />
        </div>
      ),
      code: `<Switch size="sm" />\n<Switch />\n<Switch size="floor" />`,
    },
  ],
  props: [
    { name: "label", type: "ReactNode", description: "Clicking it toggles the switch." },
    { name: "labelPosition", type: "'left' | 'right'", default: "'right'", description: "Which side the label sits on." },
    { name: "size", type: "'sm' | 'md' | 'floor'", default: "'md' (floor inside a floor Field)", description: "Floor: 32px tall, 56px wide." },
  ],
};
