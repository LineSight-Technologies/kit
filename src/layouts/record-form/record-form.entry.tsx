"use client";

import { useEffect, useRef, useState } from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { Field, useSaveTry } from "../../primitives/field/field";
import { Input } from "../../primitives/input/input";
import { Notice } from "../../primitives/notice/notice";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../primitives/select/select";
import { FormActions, FormRow, FormSection } from "../../patterns/form/form";
import { PageSection } from "../../patterns/page/page";
import { PropertyList } from "../../patterns/detail-panel/detail-panel";
import { RecordDetail } from "../record-detail/record-detail";
import { RecordList } from "../record-list/record-list";
import { RecordForm } from "./record-form";

const initial = {
  name: "",
  code: "",
  type: "mill",
  phone: "",
  email: "",
  street: "",
  suite: "",
  city: "",
  state: "",
  zip: "",
  country: "US",
};
type Vendor = typeof initial;

function VendorExample() {
  const [rows, setRows] = useState<Vendor[]>([]);
  const [draft, setDraft] = useState(initial);
  const [state, setState] = useState<"editing" | "failed" | "saved" | "cancelled" | "list" | "detail" | "order">("editing");
  const save = useSaveTry();
  const feedback = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const restart = useRef(false);
  useEffect(() => {
    if (state === "failed") {
      feedback.current?.focus({ preventScroll: true });
      feedback.current?.scrollIntoView?.({ block: "center" });
    }
    if (state !== "editing" && state !== "failed") result.current?.focus();
    if (state === "editing" && restart.current) name.current?.focus();
    restart.current = false;
  }, [state]);
  const missing = [!draft.name.trim() && "Name", !draft.code.trim() && "Code"].filter(Boolean);
  const field = (key: keyof typeof draft, label: string, required = false) => (
    <Field label={label} required={required} missing={save.tried && required && !draft[key].trim()}>
      <Input
        ref={key === "name" ? name : undefined}
        name={key}
        value={draft[key]}
        type={key === "phone" ? "tel" : key === "email" ? "email" : "text"}
        onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
      />
    </Field>
  );
  const begin = () => {
    restart.current = true;
    save.reset();
    setDraft(initial);
    setState("editing");
  };
  const newVendor = <Button onClick={begin}>New vendor</Button>;
  const vendors = (
    <Button variant="ghost" className="h-auto px-0 text-fg-3 [font:inherit] max-lg:min-h-0" onClick={() => setState("list")}>
      Vendors
    </Button>
  );
  if (state === "list" || state === "cancelled") {
    return (
      <div data-vendor-result="" ref={result} tabIndex={-1}>
        <RecordList
          insetByHost
          header={{ title: "Vendors", area: "materials", actions: newVendor }}
          notice={
            state === "cancelled" && (
              <Notice tone="neutral" role="status">
                Vendor creation cancelled. Nothing was added.
              </Notice>
            )
          }
        >
          <PageSection title="Vendors added in this example" variant="card">
            {rows.length === 0 ? (
              <p className="text-sm text-fg-2">No vendors yet.</p>
            ) : (
              rows.map((row, index) => (
                <div key={index} className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="link"
                    onClick={() => {
                      setDraft(row);
                      setState("detail");
                    }}
                  >
                    {row.name}
                  </Button>
                  <span className="text-sm">{row.code}</span>
                </div>
              ))
            )}
          </PageSection>
        </RecordList>
      </div>
    );
  }
  if (state === "order") {
    const leave = () => setState("detail");
    return (
      <div data-vendor-result="" ref={result} tabIndex={-1}>
        <RecordForm
          insetByHost
          header={{ title: "New purchase order", area: "materials" }}
          actions={<Button variant="ghost" onClick={leave}>Back to vendor</Button>}
        >
          <PageSection title="Purchase order preview" variant="card">
            <PropertyList columns={1} items={[{ label: "Vendor", value: `${draft.name} (${draft.code})` }]} />
            <p className="mt-3 text-sm text-fg-2">The vendor is selected. This example ends here. No order was created.</p>
          </PageSection>
        </RecordForm>
      </div>
    );
  }
  if (state === "saved" || state === "detail") {
    return (
      <div data-vendor-result="" ref={result} tabIndex={-1}>
        <RecordDetail
          insetByHost
          header={{
            title: draft.name,
            area: "materials",
            meta: draft.code,
            actions: (
              <>
                <Button variant="ghost" onClick={() => setState("list")}>Back to vendors</Button>
                <Button onClick={() => setState("order")}>Preview PO for this vendor</Button>
              </>
            ),
          }}
          notice={
            state === "saved" && (
              <Notice tone="success" role="status">
                Added {draft.name} ({draft.code}). The PO preview uses this vendor.
              </Notice>
            )
          }
        >
          <PageSection title="Vendor details" variant="card">
            <PropertyList
              items={[
                {
                  label: "Type",
                  value: draft.type === "mill" ? "Mill — sells us steel" : draft.type === "carrier" ? "Carrier" : "Other",
                },
                { label: "Main phone", value: draft.phone || "—" },
                { label: "Main email", value: draft.email || "—" },
                {
                  label: "Address",
                  value:
                    [draft.street, draft.suite, draft.city, draft.state, draft.zip, draft.country].filter(Boolean).join(", ") || "—",
                },
              ]}
            />
          </PageSection>
        </RecordDetail>
      </div>
    );
  }
  return (
    <RecordForm
      insetByHost
      header={{ area: "materials", path: [{ label: vendors }], title: "New vendor" }}
      form={{
        onSubmit: () => {
          if (missing.length) {
            const first = !draft.name.trim()
              ? name.current
              : name.current?.form?.querySelector<HTMLInputElement>('input[name="code"]');
            first?.focus();
          }
          save.attempt(missing, () => {
            if (state === "failed") setRows([...rows, draft]);
            setState(state === "failed" ? "saved" : "failed");
          });
        },
      }}
      feedback={
        state === "failed" && (
          <Notice tone="danger" role="alert" ref={feedback} tabIndex={-1}>
            We could not save this vendor. Your entries are still here. Check your connection and retry.
          </Notice>
        )
      }
      actions={
        <FormActions
          className="max-sm:[&_[data-still-needed]]:basis-full"
          submitLabel={state === "failed" ? "Retry save" : "Add vendor"}
          stillNeeded={save.tried ? missing : []}
          onCancel={() => setState("cancelled")}
        />
      }
    >
      <PageSection variant="card" className="gap-5 max-sm:p-4">
        <FormSection title="Vendor">
          <FormRow columns={2}>
            {field("name", "Name", true)}
            <Field label="Type">
              <Select value={draft.type} onValueChange={(type) => setDraft({ ...draft, type })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mill">Mill — sells us steel</SelectItem>
                  <SelectItem value="carrier">Carrier</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </FormRow>
          <FormRow columns={2}>{field("code", "Code", true)}</FormRow>
        </FormSection>
        <FormSection title="Company">
          <FormRow columns={2}>
            {field("phone", "Main phone")}
            {field("email", "Main email")}
          </FormRow>
        </FormSection>
        <FormSection title="Address">
          <FormRow columns={2}>
            {field("street", "Street")}
            {field("suite", "Suite, building, dock")}
          </FormRow>
          <FormRow columns={4}>
            {field("city", "City")}
            {field("state", "State")}
            {field("zip", "ZIP")}
            {field("country", "Country")}
          </FormRow>
        </FormSection>
      </PageSection>
    </RecordForm>
  );
}

export const recordFormEntry: KitEntry = {
  ...MANIFEST.find((entry) => entry.id === "record-form")!,
  examples: [
    {
      title: "New vendor with a failed first save",
      render: () => <VendorExample />,
      code: `<RecordForm header={{ title, area: "materials" }}
  form={{ onSubmit: save, busy }} notice={resumedDraft}
  lines={editor} feedback={saveError}
  actions={<FormActions sticky onCancel={cancel} stillNeeded={missing} submitLabel={label} />}>
  <PageSection variant="card">{fieldGroups}</PageSection>
</RecordForm>`,
    },
  ],
  props: [
    {
      name: "header, notice",
      type: "PageHeaderProps, ReactNode",
      description: "Use the record title and existing return path. Show resumed drafts and record-level warnings before the fields.",
    },
    {
      name: "form",
      type: "FormProps",
      description:
        "One kit Form for the submit handler. Omit when the editor already owns its form or handles multiple independent saves.",
    },
    {
      name: "children, lines",
      type: "ReactNode",
      description:
        "Group existing controls with FormSection and FormRow. Keep draft identity, units and line validation with the editor. Use the default page width for large builders.",
    },
    {
      name: "feedback, actions",
      type: "ReactNode",
      description:
        "Keep a failed save near FormActions. Preserve values, required fields, the disabled state and the original save path.",
    },
  ],
};
