import * as React from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../button/button";
import { Field, StillNeeded } from "../field/field";
import { Input } from "../input/input";
import { SimpleSelect } from "../select/select";
import { Combobox } from "../combobox/combobox";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  UnsavedChangesDialog,
} from "./dialog";

const meta = MANIFEST.find((m) => m.id === "dialog")!;

const sizeJobs = {
  sm: ["448px", "Cancel PO 4?", "A short question or one field."],
  md: ["512px", "Edit coil M410074", "An ordinary form."],
  lg: ["768px", "Receive PO 4", "A wide form, and the record pop-up."],
  xl: ["1024px", "Pick coils for WO-07006", "A table inside."],
} as const;

function SizeDemo({ size }: { size: keyof typeof sizeJobs }) {
  const [width, title, job] = sizeJobs[size];
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          {size} · {width}
        </Button>
      </DialogTrigger>
      <DialogContent size={size}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <DialogBody>{job}</DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** A form: typed work is protected, and a waiting Save says what is still needed. */
function EditCoil() {
  const [open, setOpen] = React.useState(false);
  const [heat, setHeat] = React.useState("");
  const [weight, setWeight] = React.useState("12,000");
  const dirty = heat !== "" || weight !== "12,000";
  const missing = heat === "" ? ["Heat"] : [];
  const save = () => setOpen(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setHeat("");
          setWeight("12,000");
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>Edit coil</Button>
      </DialogTrigger>
      <DialogContent dirty={dirty} onSave={missing.length ? undefined : save} saveLabel="Save coil">
        <DialogHeader>
          <DialogTitle>Edit coil M410074</DialogTitle>
          <DialogDescription>0.0598 × 48" HDG · Barrett Steel</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-2 gap-4 py-1">
            <Field label="Weight (lb)">
              <Input value={weight} onChange={(e) => setWeight(e.target.value)} />
            </Field>
            <Field label="Heat" required missing={heat === ""}>
              <Input value={heat} onChange={(e) => setHeat(e.target.value)} />
            </Field>
          </div>
        </DialogBody>
        <DialogFooter start={<StillNeeded items={missing} />}>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={save} disabled={missing.length > 0}>
            Save coil
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function LongBody() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Tall pop-up (body scrolls)</Button>
      </DialogTrigger>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Receive PO 4</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="flex flex-col gap-3">
            {Array.from({ length: 36 }, (_, i) => (
              <p key={i}>
                Coil M4100{74 + i}: 0.0598 × 48" HDG, 12,000 lbs, heat 77{120 + i}.
              </p>
            ))}
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Receive 36 coils</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FloorDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Floor pop-up</Button>
      </DialogTrigger>
      <DialogContent size="sm" floor>
        <DialogHeader>
          <DialogTitle>Complete WO-07006 on SL-62?</DialogTitle>
        </DialogHeader>
        <DialogBody className="text-base">6 coils, 41,200 lbs. Tags print at the line.</DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" size="floor">
              Back
            </Button>
          </DialogClose>
          <Button size="floor">Complete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function UnsavedDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Leave the page with changes
      </Button>
      <UnsavedChangesDialog open={open} onOpenChange={setOpen} onDiscard={() => setOpen(false)} onSave={() => setOpen(false)} saveLabel="Save draft" />
    </>
  );
}

// More than seven, so the picker opens with its search line.
const CARRIERS = [
  { value: "prairie", label: "Prairie Line Freight", hint: "Flatbed · step deck" },
  { value: "two-rivers", label: "Two Rivers Trucking", hint: "Flatbed" },
  { value: "hillcrest", label: "Hillcrest Transport", hint: "Van" },
  { value: "cedar", label: "Cedar Run Logistics", hint: "Flatbed" },
  { value: "ironwood", label: "Ironwood Haulers", hint: "Step deck" },
  { value: "bluestem", label: "Bluestem Carriers", hint: "Van" },
  { value: "north-fork", label: "North Fork Freight", hint: "Flatbed" },
  { value: "redbank", label: "Redbank Transport", hint: "Flatbed · van" },
];
const TRAILERS = [
  { value: "flatbed", label: "Flatbed" },
  { value: "step-deck", label: "Step deck" },
  { value: "van", label: "Van" },
];

/** A dropdown or a picker opened inside a pop-up opens above it (the layer order: pop-up, then menus). */
function PickersInDialog() {
  const [carrier, setCarrier] = React.useState<string | null>(null);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Book a carrier</Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Book a carrier</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <Field label="Carrier">
            <Combobox options={CARRIERS} value={carrier} onChange={setCarrier} />
          </Field>
          <Field label="Trailer">
            <SimpleSelect options={TRAILERS} placeholder="Choose…" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Book</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export const dialogEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Four widths, one per job",
      render: () => (
        <div className="flex flex-wrap gap-2">
          <SizeDemo size="sm" />
          <SizeDemo size="md" />
          <SizeDemo size="lg" />
          <SizeDemo size="xl" />
        </div>
      ),
      code: `<Dialog>
  <DialogTrigger asChild><Button>Edit coil</Button></DialogTrigger>
  <DialogContent size="md">
    <DialogHeader><DialogTitle>Edit coil M410074</DialogTitle></DialogHeader>
    <DialogBody>…</DialogBody>
    <DialogFooter>
      <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
      <Button>Save coil</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
    },
    {
      title: "A form: Still needed beside Save, and Save your changes? before losing typed work",
      render: () => <EditCoil />,
      code: `<DialogContent dirty={changed} onSave={save} saveLabel="Save coil">
  …
  <DialogFooter start={<StillNeeded items={missing} />}>
    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
    <Button onClick={save} disabled={missing.length > 0}>Save coil</Button>
  </DialogFooter>
</DialogContent>`,
    },
    { title: "Long pop-up: title and buttons stay, the middle scrolls", render: () => <LongBody /> },
    {
      title: "Floor screens",
      render: () => <FloorDemo />,
      code: `<DialogContent size="sm" floor>… <Button size="floor">Complete</Button></DialogContent>`,
    },
    {
      title: "Pickers inside a pop-up open above it",
      render: () => <PickersInDialog />,
      code: `<DialogContent size="sm">
  <Field label="Carrier"><Combobox options={carriers} … /></Field>
  <Field label="Trailer"><SimpleSelect options={trailers} /></Field>   // the list opens above the pop-up
</DialogContent>`,
    },
    {
      title: "Save your changes? on its own (leaving a page)",
      render: () => <UnsavedDemo />,
      code: `<UnsavedChangesDialog open={leaving} onOpenChange={setLeaving} onDiscard={leave} onSave={saveDraft} saveLabel="Save draft" />`,
    },
  ],
  props: [
    { name: "size", type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: "448 / 512 / 768 / 1024px: a question, a form, a wide form or record, a table." },
    { name: "dirty", type: "boolean", default: "false", description: "The X, Escape and DialogClose ask \"Save your changes?\" first." },
    { name: "onSave / saveLabel", type: "() => void / string", default: "— / 'Save'", description: "The black button in that question, named like the pop-up's own Save." },
    { name: "floor", type: "boolean", default: "false", description: "24px title, 44px X. Give the footer buttons size=\"floor\" (56px)." },
    { name: "hideClose", type: "boolean", default: "false", description: "Rare: every pop-up keeps its X." },
    { name: "closeOnOutsideClick", type: "boolean", default: "false", description: "Clicking the dimmed page never closes a pop-up unless this is set (viewers only)." },
    { name: "DialogFooter.start", type: "ReactNode", description: "Far left of the button row: StillNeeded, Delete or Back." },
  ],
};
