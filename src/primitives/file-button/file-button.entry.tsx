import { ScanLine } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../button/button";
import { FileButton } from "./file-button";

const meta = MANIFEST.find((m) => m.id === "file-button")!;

export const fileButtonEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Upload a file (with the ERP's scan button beside it)",
      render: () => (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <Button size="sm" leadingIcon={<ScanLine />}>
              Scan paperwork
            </Button>
            <FileButton onFiles={() => {}} accept="application/pdf,image/*" />
          </div>
          <span className="text-xs text-fg-3">Scanner: Desk scanner</span>
        </div>
      ),
      code: `<FileButton onFiles={attach} accept="application/pdf,image/*" />`,
    },
    {
      title: "Phone camera",
      render: () => (
        <FileButton onFiles={() => {}} accept="image/*" capture="environment">
          Take a photo of the tag
        </FileButton>
      ),
      code: `<FileButton onFiles={attach} accept="image/*" capture="environment">Take a photo of the tag</FileButton>`,
    },
  ],
  props: [
    { name: "onFiles", type: "(files: File[]) => void", description: "The picked files, never empty. The same file can be picked again." },
    { name: "accept", type: "string", description: "File types the picker offers." },
    { name: "multiple", type: "boolean", default: "false", description: "Pick several at once." },
    { name: "capture", type: "'user' | 'environment'", description: "On phones and tablets, open the camera." },
    { name: "variant / size", type: "Button props", default: "'outline' / 'sm'", description: "Any Button kind and size; children default to \"Upload a file\"." },
  ],
};
