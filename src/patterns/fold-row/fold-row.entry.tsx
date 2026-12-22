import { ClipboardList } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Field } from "../../primitives/field/field";
import { Input } from "../../primitives/input/input";
import { FoldRow } from "./fold-row";

const meta = MANIFEST.find((m) => m.id === "fold-row")!;

export const foldRowEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Inside a card: folded, and open",
      wide: true,
      render: () => (
        <div className="flex w-full max-w-xl flex-col gap-3 rounded-lg border border-line bg-surface-card p-5 shadow-ls-1">
          <FoldRow icon={<ClipboardList />} summary="Customer spec" meta="A653 · tolerance 1/32 in · 3 notes">
            <p className="text-sm text-fg-2">Edge trim on both sides. Interleave paper on every coil.</p>
          </FoldRow>
          <FoldRow summary="Material details and restrictions" defaultOpen contentClassName="grid gap-4 sm:grid-cols-2">
            <Field label="Min gauge">
              <Input defaultValue="0.0598" />
            </Field>
            <Field label="Max width">
              <Input defaultValue="60" trailing="in" />
            </Field>
          </FoldRow>
        </div>
      ),
      code: `<FoldRow icon={<ClipboardList />} summary="Customer spec" meta="A653 · tolerance 1/32 in · 3 notes">…</FoldRow>
<FoldRow summary="Material details and restrictions" defaultOpen contentClassName="grid gap-4 sm:grid-cols-2">
  <Field label="Min gauge"><Input /></Field>   // closed, the field is still in the form
</FoldRow>`,
    },
    {
      title: "Plain row, and the amber box",
      wide: true,
      render: () => (
        <div className="flex w-full max-w-xl flex-col gap-4 rounded-lg border border-line bg-surface-card p-5 shadow-ls-1">
          <FoldRow variant="plain" summary="Monthly forecast" meta="12 months">
            <p className="text-sm text-fg-2">January, February and March run above last year; April drops back.</p>
          </FoldRow>
          <FoldRow variant="warn" summary="Offers to archive" meta="(4)">
            <p className="text-sm text-fg-2">Four offers are older than 30 days. You may keep them.</p>
          </FoldRow>
        </div>
      ),
      code: `<FoldRow variant="plain" summary="Monthly forecast" meta="12 months">…</FoldRow>
<FoldRow variant="warn" summary="Offers to archive" meta="(4)">…</FoldRow>`,
    },
  ],
  props: [
    { name: "summary", type: "ReactNode", description: "The 14px words on the row that opens it." },
    { name: "meta", type: "ReactNode", description: "Gray words after them that stay while folded, so a closed row still says what is in it." },
    { name: "icon", type: "ReactNode", description: "A 16px icon before the words, drawn gray." },
    { name: "variant", type: "\"box\" | \"plain\" | \"warn\"", default: "\"box\"", description: "box: the white outlined box. plain: the row alone. warn: the amber box (a person may go past it)." },
    { name: "defaultOpen / open / onOpenChange", type: "boolean / boolean / (open) => void", default: "false", description: "Uncontrolled or controlled." },
    { name: "contentClassName / summaryClassName", type: "string", description: "Classes for what sits under the row, and for the row itself." },
  ],
};
