import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Input } from "../input/input";
import { CopyButton } from "./copy-button";

const meta = MANIFEST.find((m) => m.id === "copy-button")!;

export const copyButtonEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Beside a read-only field; the icon turns into a check",
      render: () => (
        <div className="flex w-full max-w-md items-center gap-2">
          <Input readOnly value="https://example.com/q/10234" aria-label="Share link" />
          <CopyButton value="https://example.com/q/10234" label="Copy share link" />
        </div>
      ),
      code: `<Input readOnly value={shareUrl} aria-label="Share link" />
<CopyButton value={shareUrl} label="Copy share link" />`,
    },
  ],
  props: [
    { name: "value", type: "string", description: "Required. The text put on the clipboard." },
    { name: "label", type: "string", default: "'Copy'", description: "Accessible name: say what is copied." },
    { name: "size", type: "'md' | 'floor'", default: "'md'", description: "36px, or a 48px square on floor screens." },
    { name: "onCopy", type: "(value) => void", description: "After the text is on the clipboard." },
  ],
};
