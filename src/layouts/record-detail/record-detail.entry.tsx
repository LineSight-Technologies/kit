"use client";

import { useId, useRef, useState } from "react";
import { Paperclip, Pencil } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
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
} from "../../primitives/dialog/dialog";
import { Field } from "../../primitives/field/field";
import { Input } from "../../primitives/input/input";
import { Notice } from "../../primitives/notice/notice";
import { RecordLink } from "../../primitives/link/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../primitives/table/table";
import { PropertyGroup, PropertyList, RecordFields } from "../../patterns/detail-panel/detail-panel";
import { Form, FormRow } from "../../patterns/form/form";
import { PageSection } from "../../patterns/page/page";
import { RecordDialog } from "../../patterns/record-dialog/record-dialog";
import { StatRow, StatTile } from "../../patterns/stat/stat";
import { RecordList } from "../record-list/record-list";
import { recordSummaryClassName } from "../record-summary";
import { RecordDetail } from "./record-detail";

const customer = "Lakeport Metals";
const address = "1020 W Industrial Drive, Gary, IN 46402";
type Terms = { days: number; limit: number };

function EditTerms({ saved, save }: { saved: Terms; save: (next: Terms) => void }) {
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState(String(saved.days));
  const [limit, setLimit] = useState(String(saved.limit));
  const [tried, setTried] = useState(false);
  const formId = useId();
  const termInput = useRef<HTMLInputElement>(null);
  const creditInput = useRef<HTMLInputElement>(null);
  const daysError = !/^\d+$/.test(days) || !Number.isSafeInteger(Number(days)) ? "Enter a whole number of days." : undefined;
  const limitError =
    Number(limit) < 0
      ? "Credit limit cannot be negative."
      : !/^\d+(\.\d{1,2})?$/.test(limit) || !Number.isFinite(Number(limit))
        ? "Enter an amount in dollars and cents."
        : undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setDays(String(saved.days));
          setLimit(String(saved.limit));
          setTried(false);
        }
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button leadingIcon={<Pencil />}>Edit terms</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit terms</DialogTitle>
          <DialogDescription>{customer} · AC001</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Form
            id={formId}
            onSubmit={() => {
              setTried(true);
              if (daysError) return termInput.current?.focus();
              if (limitError) return creditInput.current?.focus();
              save({ days: Number(days), limit: Number(limit) });
              setOpen(false);
            }}
          >
            <FormRow columns={2}>
              <Field label="Payment terms (days)" required error={tried ? daysError : undefined}>
                <Input inputMode="numeric" ref={termInput} value={days} onChange={(e) => setDays(e.target.value)} />
              </Field>
              <Field label="Credit limit ($)" required error={tried ? limitError : undefined}>
                <Input inputMode="decimal" ref={creditInput} value={limit} onChange={(e) => setLimit(e.target.value)} />
              </Field>
            </FormRow>
          </Form>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <Button type="submit" form={formId}>
            Save terms
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CustomerExample() {
  const [saved, setSaved] = useState(false);
  const [showList, setShowList] = useState(false);
  const [terms, setTerms] = useState<Terms>({ days: 30, limit: 80000 });
  const [order, setOrder] = useState(false);
  const [attachments, setAttachments] = useState(false);
  const opener = useRef<HTMLAnchorElement>(null);
  const files = useRef<HTMLButtonElement>(null);
  const payment = `Net ${terms.days}`;
  const limit = terms.limit.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });
  const back = () => {
    setSaved(false);
    setShowList(true);
  };
  if (showList)
    return (
      <RecordList insetByHost header={{ title: "Customers", area: "sales" }}>
        <Table variant="list" aria-label="Customers">
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Terms</TableHead>
              <TableHead numeric>Credit limit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>AC001</TableCell>
              <TableCell>
                <RecordLink href="#record-detail" onOpen={() => setShowList(false)}>
                  {customer}
                </RecordLink>
              </TableCell>
              <TableCell>{payment}</TableCell>
              <TableCell numeric>{limit}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </RecordList>
    );
  return (
    <RecordDetail
      insetByHost
      className="[container-type:inline-size]"
      header={{
        title: customer,
        area: "sales",
        back: { onClick: back },
        path: [
          {
            label: (
              <Button variant="ghost" className="h-auto px-0 text-fg-3 [font:inherit] max-lg:min-h-0" onClick={back}>
                Customers
              </Button>
            ),
          },
        ],
        meta: `AC001 · Gary, IN · ${payment} · Credit limit ${limit}`,
        actions: (
          <>
            <Button variant="ghost" leadingIcon={<Paperclip />} ref={files} onClick={() => setAttachments(true)}>
              Attachments
            </Button>
            <EditTerms
              saved={terms}
              save={(next) => {
                setTerms(next);
                setSaved(true);
              }}
            />
          </>
        ),
      }}
      notice={
        saved && (
          <Notice tone="success" role="status">
            Terms saved for {customer}. Credit limit {limit} · {payment}
          </Notice>
        )
      }
      summary={
        <StatRow className={recordSummaryClassName}>
          <StatTile label="Lifetime shipped" value="128.5 tons" />
          <StatTile label="Lifetime revenue" value="$268,100" />
          <StatTile label="Open AR" value="$13,560.50" />
          <StatTile label="Open orders" value="1" />
        </StatRow>
      }
      aside={
        <PageSection title="Ship to" variant="card">
          <div className="text-sm">
            Lakeport Metals · Main receiving
            <br />
            {address}
          </div>
        </PageSection>
      }
      lines={
        <PageSection title="Open orders" variant="card" className="max-sm:p-4">
          <Table variant="inline" aria-label="Open orders">
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer PO</TableHead>
                <TableHead>Promised</TableHead>
                <TableHead numeric>Open (lb)</TableHead>
                <TableHead numeric>Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>
                  <RecordLink href="#record-detail" ref={opener} onOpen={() => setOrder(true)}>
                    SO-2401
                  </RecordLink>
                </TableCell>
                <TableCell>MA-9001</TableCell>
                <TableCell>Jan 5, 2027</TableCell>
                <TableCell numeric>41,000</TableCell>
                <TableCell numeric>$40,250</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </PageSection>
      }
      overlays={
        <>
          <RecordDialog
            open={order}
            onOpenChange={setOrder}
            kind="Sales order"
            number="SO-2401"
            description={customer}
            returnFocus={opener}
          >
            <PropertyList
              items={[
                { label: "Customer PO", value: "MA-9001" },
                { label: "Promised", value: "Jan 5, 2027" },
                { label: "Open (lb)", value: "41,000" },
                { label: "Value", value: "$40,250" },
              ]}
            />
          </RecordDialog>
          <RecordDialog open={attachments} onOpenChange={setAttachments} kind={customer} number="Attachments" returnFocus={files}>
            No attachments on this sample customer.
          </RecordDialog>
        </>
      }
    >
      <RecordFields
        title="Profile"
        className="max-sm:p-4 [@container(max-width:36rem)]:[&_section]:grid-cols-1"
      >
        <PropertyGroup
          className="max-sm:[&_dl]:grid-cols-1"
          title="Contact"
          columns={2}
          items={[
            { label: "Address", value: address },
            { label: "Phone", value: "219 555 0146" },
            { label: "Billing email", value: "billing@example.com" },
            { label: "Shipping email", value: "shipping@example.com" },
          ]}
        />
        <PropertyGroup
          className="[@container(max-width:46rem)]:[&_dl]:grid-cols-2"
          title="Billing"
          items={[
            { label: "Terms", value: payment },
            { label: "Credit limit", value: <span aria-live="polite">{limit}</span> },
            { label: "Credit hold", value: "No" },
            { label: "Tax", value: "Taxable" },
          ]}
        />
        <PropertyGroup
          title="Sales"
          columns={2}
          items={[
            { label: "Salesperson", value: "Alex Rivera" },
            { label: "Customer PO", value: "Required" },
            { label: "Invoice lines", value: "One per order line" },
            { label: "Last shipment", value: "Dec 18, 2026" },
          ]}
        />
      </RecordFields>
    </RecordDetail>
  );
}

export const recordDetailEntry: KitEntry = {
  ...MANIFEST.find((entry) => entry.id === "record-detail")!,
  examples: [
    {
      title: "Customer, terms and linked orders",
      render: () => <CustomerExample />,
      code: `<RecordDetail header={{ title, status, back, actions }}
  notice={warnings} summary={totals} aside={shipTo}
  lines={openOrders} activity={history} overlays={previews}>
  <RecordFields title="Profile">{groups}</RecordFields>
</RecordDetail>`,
    },
  ],
  props: [
    {
      name: "header, notice, summary",
      type: "PageHeaderProps, ReactNode",
      description: "Keep identity and allowed commands together. Use notices for warnings and StatRow for summary values.",
    },
    {
      name: "children, aside",
      type: "ReactNode",
      description:
        "Start with a single record column. A related address can sit beside the facts when both fit. It stacks below in a smaller host.",
    },
    {
      name: "lines, activity",
      type: "ReactNode",
      description:
        "Keep rows, units, totals, related records and history in their original order. Use RecordLink with a stable opener for a preview.",
    },
    {
      name: "overlays",
      type: "ReactNode",
      description:
        "The owner controls focus, routing, access and changes. Use the current editor, whether inline, in a dialog or on a separate page.",
    },
  ],
};
