"use client";

import { useId, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { OptionList, OptionReview, OptionSummary, ReviewBody, ReviewPage, type ReviewOption } from "../option-review/option-review";
import { ReviewPreview, SalesDocument } from "../document-review/document-review.entry";
import { DecisionWorkspace, RelatedDecisionRail } from "./related-decisions";

const sales = { key: "sales-order", label: "Sales order" };
const offers = [
  { lot: "Lot-B", price: "$10,000.00", unit: "$50.00/cwt", date: "Jan 13, 2027", reason: "Lowest landed cost for full coverage" },
  { lot: "Lot-A", price: "$11,000.00", unit: "$55.00/cwt", date: "Jan 11, 2027", reason: "$1,000.00 more per lot" },
];
const choices: ReviewOption[] = offers.map((item, index) => ({
  id: item.lot,
  cells: [
    { value: "Example Mill", detail: item.lot, annotation: index === 0 && "Recommended" },
    { value: "HRPO CS Type B", detail: "0.06″ × 50″ · 20,000 lbs" },
    { value: "20,000 lbs · 100%", detail: "Exact quantity" },
    { value: item.date, detail: item.reason },
    { value: item.price, detail: item.unit + " · Landed" },
  ],
}));

function Purchase() {
  const [lot, setLot] = useState(offers[0]!.lot);
  const selected = offers.find(o => o.lot === lot)!;
  const group = useId();
  return (
    <ReviewBody>
      <OptionReview
        summary={<OptionSummary variant="requirement" title="PO 7781 · Line 1" facts={[
          { label: "Material needed", value: "HRPO CS Type B", detail: "0.06″ × 12.5″" },
          { label: "Need by", value: "Jan 15, 2027" },
          { label: "Required", value: "20,000 lbs" },
          { label: "Already covered", value: "0 lbs" },
          { label: "Shortfall", value: "20,000 lbs", warning: true },
        ]} />}
        options={<OptionList title="Supplier offers" mode="single" name={group}
          label="Choose how to cover the shortfall" rows={choices} selected={lot} onSelect={setLot}
          columns={["Supplier / lot", "Material / dimensions", "Shortfall covered", "Delivery / trade-off", "Cost"]}
          footer={<div className="mt-5 flex justify-end">
            <ReviewPreview action="Review PO proposal" title="Review PO proposal">
              <p>Example Mill · {selected.lot}</p><p>20,000 lbs at {selected.unit} · {selected.price}</p>
            </ReviewPreview>
          </div>}
        />}
      />
    </ReviewBody>
  );
}

function Linked() {
  const [open, setOpen] = useState(false);
  const [active, highlight] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  function switchOwner(next: boolean) {
    setOpen(next);
    highlight([]);
    requestAnimationFrame(() => heading.current?.focus());
  }
  const back = <Button variant="ghost" size="sm" onClick={() => switchOwner(false)}>
    <ArrowLeft size={16} />Return to material purchase
  </Button>;
  return (
    <ReviewPage heading={null}>
      <DecisionWorkspace enabled>
        <div className="rfq-main min-w-0">
          {open && <div className="rfq-mobile-back">{back}</div>}
          <h3 ref={heading} tabIndex={-1} className="mb-5 font-display text-2xl">
            {open ? "Review sales order from North Shore Fabrication" : "Review material purchase for North Shore Fabrication"}
          </h3>
          <div hidden={open}><Purchase /></div>
          <div hidden={!open}><SalesDocument linked /></div>
        </div>
        <RelatedDecisionRail
          items={[sales]} current={open ? sales : undefined} title="Related Decisions"
          hideLabel="Hide related decisions" active={active} highlight={highlight}
          disabled={false} toggle={() => switchOwner(true)} back={<div className="rfq-back">{back}</div>}
          overview={item => <>
            <span className="rfq-decision-heading"><strong>{item.label}</strong>
              {open ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </span>
            <span className="rfq-proposal">Review the order before committing to buy 20,000 lbs.</span>
          </>}
        />
      </DecisionWorkspace>
    </ReviewPage>
  );
}

export const relatedDecisionsEntry: KitEntry = {
  ...MANIFEST.find(entry => entry.id === "related-decisions")!,
  examples: [
    { title: "Purchasing and Sales", render: () => <Linked />,
      code: `<DecisionWorkspace enabled={Boolean(items.length || evidence)}>
  {mountedReviews}
  <RelatedDecisionRail items={items} current={current}
    title={title} hideLabel={hideLabel} active={active}
    highlight={highlight} toggle={openReview} disabled={busy}
    overview={overview} back={back} evidence={evidence} />
</DecisionWorkspace>` },
  ],
  props: [
    { name: "DecisionWorkspace", type: "enabled, children", description: "Place inside a ReviewPage. Keep owners mounted to preserve unsaved changes when the reviewer switches records." },
    { name: "ReviewBody", type: 'sourceLayout="order", source', description: "Keep the order, source and decision list side by side while there is room. On phones, open the list above the order." },
    { name: "RelatedDecisionRail", type: "items, current, active, highlight, toggle, overview", description: "Show decisions to the right or in a disclosure above the review on small screens. The owner decides which records are eligible." },
    { name: "Supporting content", type: "back, changes, explain, evidence", description: "Supply return navigation, changes, explanation or evidence as needed. With no items or evidence the sidebar is absent." },
  ],
};
