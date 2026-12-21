import * as React from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../button/button";
import { ResultLine } from "../notice/notice";
import { ConfirmDialog, useConfirm } from "./confirm-dialog";

const meta = MANIFEST.find((m) => m.id === "confirm-dialog")!;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function VoidInvoice() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Void INV-3
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Void INV-3?"
        body="It no longer counts toward Apex Fabrication's balance. This cannot be undone."
        confirmLabel="Void invoice"
        pendingLabel="Voiding…"
        onConfirm={() => wait(1200)}
      />
    </>
  );
}

function ShipAnyway() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Ship SO 10234
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Ship to Delta Machine on credit hold?"
        body="$18,400 is past due. The shipment is recorded with your name."
        confirmLabel="Ship anyway"
        tone="warn"
        onConfirm={() => wait(600)}
      />
    </>
  );
}

function SendTags() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Send tags
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Send 12 coil tags to the printer?"
        body="Printer: Dock B."
        confirmLabel="Send tags"
        tone="accent"
        onConfirm={() => wait(600)}
      />
    </>
  );
}

function FailingAction() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Cancel work order (fails)
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancel WO-07006?"
        body="The coil is released back to inventory."
        confirmLabel="Cancel work order"
        cancelLabel="Keep it"
        onConfirm={async () => {
          await wait(700);
          throw new Error("WO-07006 is running on SL-62 right now. Stop the run first.");
        }}
      />
    </>
  );
}

function DeleteSlitter() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Delete slitter
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete slitter SL-62?"
        body="Every schedule built for this line is deleted with it. This cannot be undone."
        confirmLabel="Delete slitter"
        typeToConfirm="SL-62"
        onConfirm={() => wait(800)}
      />
    </>
  );
}

function Imperative() {
  const [confirm, confirmDialog] = useConfirm();
  const [result, setResult] = React.useState<string>("");
  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        onClick={async () => {
          const ok = await confirm({ title: "Send 12 coil tags to the printer?", body: "Printer: Dock B.", confirmLabel: "Print", tone: "accent" });
          setResult(ok ? "Sent to Dock B" : "Not sent");
        }}
      >
        Print tags
      </Button>
      {result ? <ResultLine failed={result === "Not sent"}>{result}</ResultLine> : null}
      {confirmDialog}
    </div>
  );
}

export const confirmDialogEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Yes-button colour by job: red to delete, void or cancel; amber to go past a warning; black otherwise",
      render: () => (
        <div className="flex flex-wrap gap-2">
          <VoidInvoice />
          <ShipAnyway />
          <SendTags />
        </div>
      ),
      code: `<ConfirmDialog
  open={open} onOpenChange={setOpen}
  title="Void INV-3?"
  body="It no longer counts toward Apex Fabrication's balance. This cannot be undone."
  confirmLabel="Void invoice" pendingLabel="Voiding…"
  onConfirm={() => api.voidInvoice(id)}
/>
<ConfirmDialog tone="warn" confirmLabel="Ship anyway" … />
<ConfirmDialog tone="accent" confirmLabel="Send tags" … />`,
    },
    { title: "Failure stays open with the error", render: () => <FailingAction /> },
    { title: "Type to confirm", render: () => <DeleteSlitter />, code: `<ConfirmDialog … typeToConfirm="SL-62" />` },
    {
      title: "useConfirm() for imperative flows",
      render: () => <Imperative />,
      code: `const [confirm, confirmDialog] = useConfirm();\n// …\nif (await confirm({ title: "Send 12 coil tags?", confirmLabel: "Print", tone: "accent" })) print();\n// render once:\n{confirmDialog}`,
    },
  ],
  props: [
    { name: "title", type: "ReactNode", description: "Names the thing: \"Void INV-3?\"" },
    { name: "body", type: "ReactNode", description: "One sentence naming the consequence." },
    { name: "confirmLabel", type: "string", default: "'Confirm'", description: "A verb: \"Void invoice\"." },
    { name: "pendingLabel", type: "string", description: "Words while it works: \"Voiding…\"." },
    { name: "cancelLabel", type: "string", default: "'Cancel'", description: "" },
    { name: "tone", type: "'danger' | 'warn' | 'accent'", default: "'danger'", description: "Red deletes, voids or cancels; amber goes past a warning; accent (black) is every other yes." },
    { name: "onConfirm", type: "() => void | Promise<void>", description: "Spinner while pending; closes on resolve; stays open and shows the error on reject." },
    { name: "typeToConfirm", type: "string", description: "Confirm is disabled until this exact text is typed." },
    { name: "floor", type: "boolean", default: "false", description: "Floor screens: 24px title, 56px buttons." },
  ],
};
