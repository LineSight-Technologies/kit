import * as React from "react";
import { Ban, Mail, Printer } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { ActionMenu } from "../../primitives/dropdown-menu/dropdown-menu";
import { RecordLink } from "../../primitives/link/link";
import { RecordDialog, RecordDialogFacts } from "./record-dialog";

const meta = MANIFEST.find((m) => m.id === "record-dialog")!;

function InvoicePeek() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <p className="text-sm text-fg-2">
        Billed on{" "}
        <RecordLink href="#inv-3" onOpen={() => setOpen(true)}>
          INV-3
        </RecordLink>
      </p>
      <RecordDialog
        open={open}
        onOpenChange={setOpen}
        kind="Invoice"
        number="INV-3"
        status="Open"
        description={
          <>
            <RecordLink href="#apex">Apex Fabrication</RecordLink> · Due Jan 18, 2027
          </>
        }
        href="#invoices/3"
        onOpenFullPage={(e) => e.preventDefault()}
        actions={
          <ActionMenu
            variant="record"
            items={[
              { label: "Print", icon: <Printer />, onSelect: () => {} },
              { label: "E-mail to customer", icon: <Mail />, onSelect: () => {} },
              { separator: true },
              { label: "Void invoice", icon: <Ban />, destructive: true, onSelect: () => {} },
            ]}
          />
        }
      >
        <RecordDialogFacts
          facts={[
            { label: "Amount", value: "$18,400.00" },
            { label: "Balance", value: "$18,400.00" },
            { label: "Terms", value: "Net 30" },
            {
              label: "Sales order",
              value: (
                <RecordLink href="#so-10234" onOpen={() => {}}>
                  SO 10234
                </RecordLink>
              ),
            },
          ]}
        />
      </RecordDialog>
    </>
  );
}

export const recordDialogEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "A record number opens its pop-up",
      render: () => <InvoicePeek />,
      code: `<RecordLink href="/invoices/3" onOpen={() => setOpen(true)}>INV-3</RecordLink>

<RecordDialog
  open={open} onOpenChange={setOpen}
  kind="Invoice" number="INV-3" status={<StatusText status="open" />}
  description={<><RecordLink …>Apex Fabrication</RecordLink> · Due Jan 18, 2027</>}
  href="/invoices/3" onOpenFullPage={(e) => { e.preventDefault(); navigate("/invoices/3"); }}
  actions={<ActionMenu variant="record" items={invoiceActions} />}
>
  <RecordDialogFacts facts={[{ label: "Amount", value: "$18,400.00" }, …]} />
</RecordDialog>`,
    },
  ],
  props: [
    { name: "kind / number / status", type: "ReactNode", description: "Small gray kind, the number as the title, its status as plain words." },
    { name: "description", type: "ReactNode", description: "One gray line: customer · due date." },
    { name: "href / onOpenFullPage", type: "string / (e) => void", description: "\"Open full page\" (orange) plus the new-tab icon. Prevent default in onOpenFullPage to route." },
    { name: "actions", type: "ReactNode", description: "The record's three-dot menu: <ActionMenu variant=\"record\" />." },
    { name: "onBack", type: "() => void", description: "Shows Back when opened from another record's pop-up." },
    { name: "returnFocus", type: "React.RefObject<HTMLElement | null>", description: "Focus this control on close. Defaults to the opener." },
    { name: "footer", type: "ReactNode", description: "Buttons at the bottom right, if any." },
    { name: "RecordDialogFacts.facts", type: "{ label, value }[]", description: "Four across; labels 11px gray, values 14px." },
  ],
};
