import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { ShowMore } from "./show-more";

const meta = MANIFEST.find((m) => m.id === "show-more")!;

const notes =
  "Call Sam Ortiz before delivery. Dock 3 takes trucks until 2 PM; after that use the north gate.\nNo partial shipments on SO 10234: hold every bundle until the last coil is slit.\nTag each bundle with the customer PO and the coil tag (M410074).\nPaper wrap, no oil. Skids no taller than 36 inches.";

export const showMoreEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Notes cut to three lines",
      render: () => (
        <div className="max-w-md text-sm text-fg">
          <ShowMore>{notes}</ShowMore>
        </div>
      ),
      code: `<ShowMore>{order.notes}</ShowMore>`,
    },
    {
      title: "Short text: no button",
      render: () => (
        <div className="max-w-md text-sm text-fg">
          <ShowMore>Net 30.</ShowMore>
        </div>
      ),
      code: `<ShowMore>{terms}</ShowMore>`,
    },
  ],
  props: [
    { name: "lines", type: "2 | 3 | 4 | 5 | 6", default: "3", description: "Lines shown before Show more." },
    { name: "moreLabel / lessLabel", type: "string", default: "'Show more' / 'Show less'", description: "Small orange words under the text, only when it is longer than the lines." },
  ],
};
