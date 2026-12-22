"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../primitives/dialog/dialog";
import { Sheet, SheetBody, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTrigger } from "../../primitives/sheet/sheet";
import { OptionList, OptionReview, OptionSummary, OptionTableRow, OptionTableCell, OptionMobileLabel, ReviewBody, ReviewPage, type ReviewOption } from "./option-review";

const lots = [
  { lot: "Lot-B", price: "$42,150.00", unit: "$100.36/cwt", arrival: "Jan 13, 2027", reason: "Lowest landed cost for full coverage" },
  { lot: "Lot-A", price: "$46,200.00", unit: "$110.00/cwt", arrival: "Jan 11, 2027", reason: "$4,050.00 more per lot" },
];
const choices: ReviewOption[] = lots.map((lot, index) => ({
  id: lot.lot,
  cells: [
    { value: "Example Mill", detail: lot.lot, annotation: index === 0 && "Recommended" },
    { value: "STAINLESS 304 2B", detail: "0.03″ × 48.5″ · 42,000 lbs" },
    { value: "40,000 lbs · 100%", detail: "2,000 lbs extra" },
    { value: lot.arrival, detail: lot.reason },
    { value: lot.price, detail: `${lot.unit} · Landed` },
  ],
}));

function Purchasing() {
  const [lot, setLot] = useState(lots[0]!.lot);
  const current = lots.find((item) => item.lot === lot)!;
  const group = useId();
  return (
    <ReviewPage heading={<h3 className="mb-5 font-display text-2xl">Review material purchase for SO-451</h3>}>
      <ReviewBody>
        <OptionReview
          summary={<OptionSummary variant="requirement" title="SO-451 · Line 1" facts={[
            { label: "Material needed", value: "STAINLESS 304 2B", detail: "0.03″ × 12″" },
            { label: "Need by", value: "Jan 15, 2027" },
            { label: "Required", value: "40,000 lbs" },
            { label: "Already covered", value: "0 lbs" },
            { label: "Shortfall", value: "40,000 lbs", warning: true },
          ]} />}
          options={<OptionList
            title="Supplier offers" mode="single" name={group} label="Choose how to cover the shortfall"
            columns={["Supplier / lot", "Material / dimensions", "Shortfall covered", "Delivery / trade-off", "Cost"]}
            rows={choices} selected={lot} onSelect={setLot}
            footer={
              <div className="mt-5 flex justify-end">
                <Sheet>
                  <SheetTrigger asChild><Button>Review PO proposal</Button></SheetTrigger>
                  <SheetContent aria-describedby={undefined}>
                    <SheetHeader title="Review PO proposal" />
                    <SheetBody>
                      <p className="font-semibold">Example Mill · {current.lot}</p>
                      <p>42,000 lbs at {current.unit}</p>
                      <p>Expected receipt {current.arrival}</p>
                      <p className="mt-4 font-semibold">Landed cost {current.price}</p>
                      <p className="mt-4 text-fg-3">Sample proposal. No purchase order will be sent.</p>
                    </SheetBody>
                    <SheetFooter><SheetClose asChild><Button variant="outline">Cancel</Button></SheetClose></SheetFooter>
                  </SheetContent>
                </Sheet>
              </div>
            }
          />}
        />
      </ReviewBody>
    </ReviewPage>
  );
}

const offers = [
  { name: "Lakeway", rate: "$2,350", difference: "$50 under budget" },
  { name: "Summit", rate: "$2,390", difference: "$10 under budget" },
];

function Shipping() {
  const [selected, select] = useState(offers[0]!);
  const [details, expand] = useState(false);
  const id = useId();
  return (
    <ReviewPage heading={<h3 className="mb-5 font-display text-2xl">SH-451 / Gary, IN 46401 → Tulsa, OK 74101</h3>}>
      <ReviewBody>
        <OptionReview
          summary={
            <OptionSummary
              variant="compact"
              facts={[
                { label: "Target pickup", value: "Jan 12 at 12:00 PM" },
                { label: "Est. transit", value: "2 days" },
                { label: "Deliver by", value: "Jan 15, 2027" },
                { label: "Equipment", value: "FTL Flatbed" },
                { label: "Weight", value: "40,000 lbs" },
                { label: "Freight budget", value: "$2,400" },
              ]}
              disclosure={<Button variant="ghost" size="sm" aria-expanded={details} aria-controls={id} onClick={() => expand(!details)}>
                Load details <ChevronDown aria-hidden className={details ? "rotate-180" : ""} />
              </Button>}
            >
              <div id={id} hidden={!details} className="mt-4 border-t border-line pt-4 text-sm">
                <p>Freight terms · Prepaid</p>
                <p>Staging · 60 minutes</p>
              </div>
            </OptionSummary>
          }
          options={
            <OptionList
              mode="table" title="Carrier quotes" id={id + "-quotes"} showHeadings
              action={<span className="text-sm text-fg-3">2 carriers</span>}
              columns={[{ label: "Select carrier", hidden: true }, { label: "Carrier" }, { label: "Response" }, { label: "Est. delivery" }, { label: "Rate valid until" }, { label: "All-in rate" }]}
              footer={
                <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                  <div role="status">
                    <strong className="font-semibold">{selected.name} at {selected.rate}</strong>
                    <p className="text-sm text-fg-3">{selected.difference}, 1 day early</p>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild><Button>Review carrier booking</Button></DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Review carrier booking</DialogTitle>
                        <DialogDescription>Sample booking. No carrier will be contacted.</DialogDescription>
                      </DialogHeader>
                      <DialogBody>
                        <p className="font-semibold">{selected.name} at {selected.rate}</p>
                        <p>Gary, IN to Tulsa, OK · 40,000 lbs</p>
                        <p>Pickup Jan 12 at 12:00 PM · Estimated delivery Jan 14</p>
                      </DialogBody>
                      <DialogFooter><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose></DialogFooter>
                    </DialogContent>
                  </Dialog>
                </footer>
              }
            >
              {offers.map((offer, index) => (
                <OptionTableRow
                  key={offer.name} selected={offer === selected} onSelect={() => select(offer)}
                  control={<input type="radio" name={id} aria-label={offer.name} checked={offer === selected} onChange={() => select(offer)} />}
                  heading={offer.name}
                >
                  <OptionTableCell column="response">{index === 0 ? "Recommended" : "Quoted"}</OptionTableCell>
                  <OptionTableCell column="estimate"><OptionMobileLabel>Est. delivery</OptionMobileLabel><strong>Jan 14</strong><small>Based on planned transit</small></OptionTableCell>
                  <OptionTableCell column="validity"><OptionMobileLabel>Rate valid until</OptionMobileLabel>Jan 12</OptionTableCell>
                  <OptionTableCell column="amount"><strong>{offer.rate}</strong><small>{offer.difference}</small></OptionTableCell>
                </OptionTableRow>
              ))}
            </OptionList>
          }
        />
      </ReviewBody>
    </ReviewPage>
  );
}

export const optionReviewEntry: KitEntry = {
  ...MANIFEST.find((entry) => entry.id === "option-review")!,
  examples: [
    { title: "Purchasing", render: () => <Purchasing />, code: `<OptionReview
  summary={<OptionSummary variant="requirement" title={line} facts={facts} />}
  notices={blockers}
  options={<OptionList mode="single" title="Supplier offers" name={group}
    label="Select an offer" columns={columns} rows={rows}
    selected={selected} onSelect={select} alternative={inquiry} footer={actions} />}
/>` },
    { title: "Shipping", render: () => <Shipping />, code: `<OptionReview
  summary={<OptionSummary variant="compact" facts={facts} disclosure={toggle}>{details}</OptionSummary>}
  options={<OptionList mode="table" title="Carrier quotes" id={id}
    columns={columns} showHeadings action={refresh} footer={actions}>
    {rows}
  </OptionList>}
  followUp={messages}
/>` },
  ],
  props: [
    { name: "ReviewPage", type: "heading, feedback, children", description: "Host navigation and an optional related session. Use one ReviewBody per active review." },
    { name: "OptionReview", type: "summary, notices, options, followUp", description: "Keep required facts first, then blockers, alternatives and any correspondence." },
    { name: "OptionList", type: "single | managed | table", description: "Use radio selection, externally managed lots with inline edits, or native table rows with independent controls." },
    { name: "OptionTableRow", type: "control, heading, onSelect, children", description: "Supply an accessible selection control. Additional actions remain independent of row selection." },
  ],
};
