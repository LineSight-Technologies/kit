import * as React from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { Combobox } from "../../primitives/combobox/combobox";
import { Field } from "../../primitives/field/field";
import { Input } from "../../primitives/input/input";
import { SimpleSelect } from "../../primitives/select/select";
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTrigger } from "../../primitives/sheet/sheet";
import { Checkbox } from "../../primitives/checkbox/checkbox";
import { Textarea } from "../../primitives/textarea/textarea";
import { Form, FormActions, FormRow, FormSection } from "./form";

const meta = MANIFEST.find((m) => m.id === "form")!;

const customers = [
  { value: "apex", label: "Apex Fabrication", meta: "Gary, IN" },
  { value: "delta", label: "Delta Machine", meta: "Peoria, IL" },
  { value: "barrett", label: "Barrett Steel", meta: "Toledo, OH" },
];
const products = [
  { value: "hdg", label: "HDG" },
  { value: "cr", label: "CR" },
  { value: "hrpo", label: "HRPO" },
  { value: "galvalume", label: "Galvalume" },
];
const carriers = [
  { value: "our-truck", label: "Our truck" },
  { value: "customer-pickup", label: "Customer pickup" },
  { value: "ltl", label: "LTL carrier" },
];

function NewOrderForm({ onDone }: { onDone?: () => void }) {
  const [customer, setCustomer] = React.useState<string | null>("apex");
  const [po, setPo] = React.useState("");
  const [shipBy, setShipBy] = React.useState("");
  const [rush, setRush] = React.useState(false);
  const stillNeeded = [!customer && "Customer", !po && "Customer PO", !shipBy && "Ship by"].filter(Boolean) as string[];
  return (
    <Form onSubmit={() => new Promise<void>((r) => setTimeout(() => { r(); onDone?.(); }, 900))}>
      <FormSection title="Customer">
        <FormRow columns={4}>
          <Field label="Customer" required missing={!customer}>
            <Combobox options={customers} value={customer} onChange={setCustomer} placeholder="Search customers" />
          </Field>
          <Field label="Customer PO" required missing={!po}>
            <Input value={po} onChange={(e) => setPo(e.target.value)} />
          </Field>
          <Field label="Contact">
            <Input defaultValue="Sam Ortiz" />
          </Field>
          <Field label="Terms">
            <Input defaultValue="Net 30" />
          </Field>
        </FormRow>
      </FormSection>

      <FormSection title="Material">
        <FormRow columns={4}>
          <Field label="Product" required>
            <SimpleSelect options={products} defaultValue="hdg" placeholder="Product" />
          </Field>
          <Field label="Gauge" required>
            <Input inputMode="decimal" defaultValue="0.0598" />
          </Field>
          <Field label="Width" required error="Width must be 72&quot; or less on SL-62">
            <Input inputMode="decimal" defaultValue="74.5" />
          </Field>
          <Field label="Weight">
            <Input inputMode="numeric" defaultValue="42,000" trailing="lbs" />
          </Field>
        </FormRow>
      </FormSection>

      <FormSection title="Shipping">
        <FormRow columns={4}>
          <Field label="Ship by" required missing={!shipBy}>
            <Input type="date" value={shipBy} onChange={(e) => setShipBy(e.target.value)} />
          </Field>
          <Field label="Ship via">
            <SimpleSelect options={carriers} defaultValue="our-truck" />
          </Field>
        </FormRow>
        <FormRow>
          <Checkbox label="Rush order" hint="Runs ahead of the line's other jobs." checked={rush} onCheckedChange={(v) => setRush(v === true)} />
        </FormRow>
        <FormRow>
          <Field label="Notes">
            <Textarea placeholder="Packaging, tagging, dock hours" />
          </Field>
        </FormRow>
      </FormSection>

      <FormActions
        sticky
        submitLabel="Create order"
        stillNeeded={stillNeeded}
        extra={
          <div className="flex flex-col">
            <span className="text-2xs font-semibold text-fg-3">Order total</span>
            <span className="font-display text-lg font-semibold tabular-nums text-fg">$26,040.00</span>
          </div>
        }
      />
    </Form>
  );
}

function NewOrderDemo() {
  return (
    <div className="max-h-[620px] w-full overflow-y-auto rounded-lg border border-line bg-surface px-6 py-6">
      <div className="mx-auto max-w-record rounded-lg border border-line bg-surface-card p-6 shadow-ls-1">
        <NewOrderForm />
      </div>
    </div>
  );
}

function InSheetDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>New order</Button>
      </SheetTrigger>
      <SheetContent size="md">
        <SheetHeader title="New order" />
        <SheetBody>
          <NewOrderForm onDone={() => setOpen(false)} />
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}

export const formEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "New order: named groups, four across, Save floating at the bottom with what is still needed",
      wide: true,
      render: () => <NewOrderDemo />,
      code: `<Form onSubmit={handleSubmit(create)}>
  <FormSection title="Customer">
    <FormRow columns={4}>
      <Field label="Customer" required missing={!customer}><Combobox … /></Field>
      <Field label="Customer PO" required missing={!po}><Input … /></Field>
    </FormRow>
  </FormSection>
  <FormSection title="Material">…</FormSection>
  <FormActions
    sticky
    submitLabel="Create order"
    stillNeeded={missing}                 // ["Customer PO", "Ship by"]: Create order waits
    extra={<OrderTotal />}
  />
</Form>`,
    },
    {
      title: "The same form inside a Sheet",
      render: () => <InSheetDemo />,
      code: `<SheetBody>
  <Form onSubmit={…}>…<FormActions sticky submitLabel="Create order" stillNeeded={missing} /></Form>
</SheetBody>`,
    },
    {
      title: "FormActions: plain, still needed, destructive, busy, floor",
      render: () => (
        <div className="flex max-w-xl flex-col gap-6">
          <FormActions submitLabel="Save changes" onCancel={() => {}} />
          <FormActions submitLabel="Create order" onCancel={() => {}} stillNeeded={["Customer PO", "Ship by"]} />
          <FormActions submitLabel="Cancel order" destructive onCancel={() => {}} />
          <FormActions submitLabel="Create order" onCancel={() => {}} loading />
          <FormActions submitLabel="Done" onCancel={() => {}} size="floor" />
        </div>
      ),
      code: `<FormActions submitLabel="Save changes" onCancel={close} />
<FormActions submitLabel="Create order" stillNeeded={missing} />
<FormActions submitLabel="Done" size="floor" />`,
    },
  ],
  props: [
    { name: "Form.onSubmit", type: "(e) => void | Promise<unknown>", description: "Default is prevented. Return a promise and the form is busy until it settles." },
    { name: "Form.busy", type: "boolean", description: "Force the busy state from outside (a mutation hook)." },
    { name: "useFormBusy()", type: "boolean", description: "Read the busy flag in any descendant." },
    { name: "FormSection.title", type: "ReactNode", description: "The group's name in a 136px column at the left, 13px gray semibold. Groups are separated by the beige hairline." },
    { name: "FormRow.columns", type: "1 | 2 | 3 | 4", default: "1", description: "Fields per row at the widest; one column on a phone. 4 = the record layout." },
    { name: "FormActions.submitLabel", type: "ReactNode", description: "Names the action. The primary submits the enclosing Form." },
    { name: "FormActions.stillNeeded", type: "ReactNode[]", description: "Required fields still empty, as 'Still needed: …' beside the primary, which waits until the list is empty." },
    { name: "FormActions.onCancel / cancelLabel", type: "() => void / ReactNode", default: "– / 'Cancel'", description: "Renders the white outlined button before the primary." },
    { name: "FormActions.destructive", type: "boolean", default: "false", description: "Red primary." },
    { name: "FormActions.extra", type: "ReactNode", description: "At the left: the order total." },
    { name: "FormActions.sticky", type: "boolean", default: "false", description: "The white card floating at the bottom while the page or pop-up scrolls." },
    { name: "FormActions.size", type: "'default' | 'floor'", default: "'default'", description: "Floor screens: 48px buttons." },
    { name: "FormActions.loading / disabled", type: "boolean", description: "Override the Form's busy flag; disable the primary while invalid." },
  ],
};
