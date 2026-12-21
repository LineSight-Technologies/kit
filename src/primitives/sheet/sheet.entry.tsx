import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../button/button";
import { Sheet, SheetBody, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTrigger } from "./sheet";

const meta = MANIFEST.find((m) => m.id === "sheet")!;

type Side = "right" | "left" | "bottom";
type Size = "sm" | "md" | "lg" | "xl";

function Demo({ side, size, label }: { side?: Side; size?: Size; label: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">{label}</Button>
      </SheetTrigger>
      <SheetContent side={side} size={size}>
        <SheetHeader title="Unscheduled work orders" />
        <SheetBody>
          <p className="text-fg-2">
            Side <span className="font-medium text-fg">{side ?? "right"}</span>, size <span className="font-medium text-fg">{size ?? "md"}</span>.
          </p>
        </SheetBody>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Close</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export const sheetEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Sizes (right): for the scheduling screens",
      render: () => (
        <div className="flex flex-wrap gap-2">
          <Demo size="sm" label="sm · 400" />
          <Demo size="md" label="md · 520" />
          <Demo size="lg" label="lg · 720" />
          <Demo size="xl" label="xl · 960" />
        </div>
      ),
      code: `<SheetContent size="lg">…</SheetContent>`,
    },
    {
      title: "Sides",
      render: () => (
        <div className="flex flex-wrap gap-2">
          <Demo side="right" label="right" />
          <Demo side="left" label="left" />
          <Demo side="bottom" label="bottom" />
        </div>
      ),
      code: `<SheetContent side="left">…</SheetContent>`,
    },
  ],
  props: [
    { name: "side", type: "'right' | 'left' | 'bottom'", default: "'right'", description: "Edge the panel slides from." },
    { name: "size", type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: "400 / 520 / 720 / 960 px wide from the sm breakpoint; full width below it. Ignored for bottom." },
    { name: "SheetHeader.title", type: "ReactNode", description: "Heading font, 18px semibold, like a pop-up title." },
    { name: "SheetHeader.actions", type: "ReactNode", description: "Right-aligned before the X." },
    { name: "SheetHeader.hideClose", type: "boolean", default: "false", description: "Drop the X." },
  ],
};
