import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { FoldSection } from "./fold-section";

const meta = MANIFEST.find((m) => m.id === "fold-section")!;

export const foldSectionEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Open, and folded with its summary",
      wide: true,
      render: () => (
        <div className="flex w-full max-w-record flex-col gap-4">
          <FoldSection title="Lines" summary="3 lines · 26,650 lbs" actions={<Button variant="outline" size="sm">Add line</Button>}>
            <p className="text-sm text-fg-2">{`0.0598 × 48" HDG, 12,000 lbs on SL-62.`}</p>
          </FoldSection>
          <FoldSection title="Shipments" summary="1 shipped · 2 to go" defaultOpen={false}>
            <p className="text-sm text-fg-2">Hidden until opened.</p>
          </FoldSection>
        </div>
      ),
      code: `<FoldSection title="Lines" summary="3 lines · 26,650 lbs" actions={<Button variant="outline" size="sm">Add line</Button>}>…</FoldSection>
<FoldSection title="Shipments" summary="1 shipped · 2 to go" defaultOpen={false}>…</FoldSection>`,
    },
  ],
  props: [
    { name: "title", type: "ReactNode", description: "18px heading; with the arrow it is the button that folds the card." },
    { name: "summary", type: "ReactNode", description: "Gray words after the title, so a folded card still says what is in it." },
    { name: "actions", type: "ReactNode", description: "At the right of the header, only while open." },
    { name: "defaultOpen / open / onOpenChange", type: "boolean / boolean / (open) => void", default: "true", description: "Uncontrolled or controlled." },
    { name: "foldable", type: "boolean", default: "true", description: "false: the same card, no arrow, always open." },
  ],
};
