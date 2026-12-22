"use client";

import { useState } from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../button/button";
import { Input } from "../input/input";
import { Field, FieldNote, Label, StillNeeded, useSaveTry } from "./field";

const meta = MANIFEST.find((m) => m.id === "field")!;

function RequiredForm() {
  const [customer, setCustomer] = useState("");
  const [shipBy, setShipBy] = useState("");
  // Starts tried, so the example shows the marks.
  const save = useSaveTry(true);
  const missing = [!customer && "Customer PO", !shipBy && "Ship by"].filter(Boolean) as string[];
  return (
    <div className="flex w-96 flex-col gap-4">
      <Field label="Customer PO" required missing={save.tried && !customer}>
        <Input value={customer} onChange={(e) => setCustomer(e.target.value)} />
      </Field>
      <Field label="Ship by" required missing={save.tried && !shipBy}>
        <Input type="date" value={shipBy} onChange={(e) => setShipBy(e.target.value)} />
      </Field>
      <Field label="Notes">
        <Input />
      </Field>
      <div className="flex items-center justify-end gap-3">
        {save.tried && <StillNeeded items={missing} />}
        <Button variant="outline" onClick={save.reset}>
          Cancel
        </Button>
        <Button onClick={() => save.attempt(missing, () => {})} disabled={save.blocked(missing)}>
          Save
        </Button>
      </div>
    </div>
  );
}

export const fieldEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Labels: 12px in rows, 14px on pages, 16px on floor screens",
      render: () => (
        <div className="flex flex-col gap-3">
          <Label size="sm">Weight (lbs)</Label>
          <Label>Weight (lbs)</Label>
          <Label size="floor">Weight (lbs)</Label>
        </div>
      ),
      code: `<Field label="Weight (lbs)" size="sm">…</Field>   // order line rows\n<Field label="Weight (lbs)">…</Field>\n<Field label="Weight (lbs)" size="floor">…</Field>`,
    },
    {
      title: "Required: red star, red box while empty, Still needed beside Save",
      render: () => <RequiredForm />,
      code: `const save = useSaveTry();\n<Field label="Customer PO" required missing={save.tried && po === ""}>\n  <Input … />\n</Field>\n…\n{save.tried && <StillNeeded items={missingLabels} />}\n<Button onClick={() => save.attempt(missingLabels, submit)} disabled={save.blocked(missingLabels)}>Save</Button>`,
      wide: true,
    },
    {
      title: "Hint and error",
      render: () => (
        <div className="flex w-80 flex-col gap-4">
          <Field label="Rack" hint="Racks are listed by bay.">
            <Input defaultValue="B2" />
          </Field>
          <Field label="Rack" error="There is no rack Q9. Pick one from the list.">
            <Input defaultValue="Q9" />
          </Field>
        </div>
      ),
      code: `<Field label="Rack" hint="Racks are listed by bay.">…</Field>\n<Field label="Rack" error="There is no rack Q9. Pick one from the list.">…</Field>`,
    },
    {
      title: "A value that looks wrong but may stand",
      render: () => (
        <div className="flex w-96 flex-col gap-2">
          <Field label="Price">
            <Input type="number" leading="$" defaultValue="0.46" />
          </Field>
          <FieldNote
            action={
              <Button size="sm" variant="outline">
                Yes, per cwt
              </Button>
            }
          >
            $0.46 looks like a price per pound. Change it to $46.00 per cwt?
          </FieldNote>
        </div>
      ),
      code: `<FieldNote action={<Button size="sm" variant="outline">Yes, per cwt</Button>}>\n  $0.46 looks like a price per pound. Change it to $46.00 per cwt?\n</FieldNote>`,
    },
    {
      title: "Label beside the box (dense settings)",
      render: () => (
        <div className="w-[30rem]">
          <Field label="Default line" orientation="horizontal">
            <Input defaultValue="SL-62" />
          </Field>
        </div>
      ),
      code: `<Field label="Default line" orientation="horizontal">…</Field>`,
    },
  ],
  props: [
    { name: "label", type: "ReactNode", description: "14px medium near-black, above the box." },
    { name: "required", type: "boolean", description: "Red star after the label; the control gets `required`." },
    { name: "missing", type: "boolean", description: "Required and still empty: red outline, pale red fill, red label. Pair with StillNeeded beside Save." },
    { name: "error", type: "string", description: "Red outline and a 12px red sentence under the box. Replaces the hint." },
    { name: "hint", type: "ReactNode", description: "One short 12px gray sentence under the box. Sparingly." },
    { name: "size", type: "'sm' | 'md' | 'floor'", default: "'md'", description: "Label size; `floor` also makes kit controls inside floor-sized." },
    { name: "orientation", type: "'vertical' | 'horizontal'", default: "'vertical'", description: "Horizontal puts the label in a 10rem column." },
    { name: "StillNeeded items", type: "ReactNode[]", description: "\"Still needed: Customer PO · Ship by\" in 12px red; renders nothing when empty." },
    { name: "FieldNote action", type: "ReactNode", description: "The one small button that puts the value right." },
    { name: "useSaveTry(initiallyTried?)", type: "() => { tried, attempt, blocked, reset }", description: "The required-field rule as state: red marks and StillNeeded only after Save was pressed with something missing; Save waits from then until nothing is." },
  ],
};
