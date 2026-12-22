"use client";

import { type ReactNode, useId, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../../primitives/button/button";
import { Input } from "../../primitives/input/input";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../primitives/dialog/dialog";
import { OptionList, OptionReview, OptionSummary, ReviewPage, type ReviewOption } from "../option-review/option-review";
import { PlanReview, ProductionDetails, ProductionRun, ScheduleBoard, ScheduleFacts, ScheduleRun } from "../plan-review/plan-review";
import { DecisionWorkspace, RelatedDecisionRail } from "../related-decisions/related-decisions";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../primitives/table/table";
import { FourCutExample } from "../plan-review/four-cut-example";
import { DocumentFacts, DocumentReview, QuoteComparison, QuoteHistoryGroup, QuoteHeading, QuoteRequest, QuoteSummary, ReviewSection } from "./document-review";

const decisions = [
  { key: "supplier", title: "Purchasing", value: "Landed $6,800", detail: "Review 2 lots for 22,000 lb of new stock.", heading: "Review material purchase" },
  { key: "production", title: "Production", value: "Suggested $0.4080/lb", detail: "Review the cut plan behind the proposed price.", heading: "Review work order" },
  { key: "scheduling", title: "Scheduling", value: "Jan 12, 11:30 AM", detail: "Check the proposed finish on SL-1.", heading: "Review schedule" },
];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const lots: ReviewOption[] = ["North Mill", "Steel Co"].map((vendor, i) => ({
  id: vendor,
  cells: [
    { value: vendor, detail: i ? "Lot B" : "Lot A" },
    { value: "HDG CS G90", detail: "0.036″ × 49″" },
    { value: "11,000 lbs", detail: "$30.00/cwt" },
    { value: "Receipt Jan 8", detail: "Expires Jan 22" },
    { value: "$3,400.00", detail: "Incl. $100.00 freight" },
  ],
}));

function Purchasing() {
  return (
    <div className="grid min-w-0 gap-5">
      <OptionReview
        summary={<OptionSummary variant="requirement" title="QT-00031" facts={[
          { label: "Material needed", value: "HDG CS G90", detail: "0.036″ × 49″" },
          { label: "Need by", value: "Jan 12, 2027" }, { label: "Cut input", value: "21,000 lbs" },
          { label: "Stock + inbound", value: "0 lbs" }, { label: "Planned purchase", value: "22,000 lbs" },
        ]} />}
        options={<OptionList title="Supplier offers" mode="managed" label="Planned lots"
          columns={["Supplier / lot", "Material / dimensions", "Weight / rate", "Delivery / trade-off", "Cost"]}
          rows={lots} marker={() => <Check size={16} aria-label="Included" />}
          footer={<p className="mt-4">Landed cost for 22,000 lbs <strong>$6,800.00</strong></p>} />}
      />
    </div>
  );
}

function Production() {
  return (
    <PlanReview variant="production">
      <ProductionDetails summary={<ReviewSection title="Production plan" action="Unreserved">
        <DocumentFacts items={[["Machine", "SL-1"], ["Start, plant time", "Jan 12, 10:00 AM"], ["Finish, plant time", "Jan 12, 11:30 AM"]]} />
      </ReviewSection>}>
        <ProductionRun tag="MASTER-21" first
          material={<ReviewSection className="mt-5" title="Master coil" action="SL-1">
            <DocumentFacts items={[["Tag", "MASTER-21"], ["Spec", "0.0360″ × 49″ HDG CS"], ["Weight", "21,000 lbs"]]} />
          </ReviewSection>}
          setups={<ReviewSection className="mt-5" title="Knife setup" action="SL-1">
            <DocumentFacts items={[
              ["Master width", "49″"], ["Setup weight", "21,000 lbs"], ["PIW", "429"], ["Est. scrap", "1,000 lbs (4.8%)"],
            ]} />
            <FourCutExample width={49} />
            <DocumentFacts items={[["Total cut", "48″"], ["Edge trim", "1″ (2 × 0.5″)"], ["Drop", "0″"]]} />
            <h3 className="mb-2 mt-5 font-semibold">North Shore Fabrication</h3>
            <Table aria-label="Cuts for North Shore Fabrication" density="compact">
              <TableHeader><TableRow>
                {["Order", "Width", "Cuts", "Gauge tolerance", "Target lbs"].map(label => <TableHead key={label}>{label}</TableHead>)}
              </TableRow></TableHeader>
              <TableBody><TableRow>
                <TableCell>QT-00031</TableCell><TableCell>12″</TableCell><TableCell>4</TableCell>
                <TableCell>—</TableCell><TableCell>20,000</TableCell>
              </TableRow></TableBody>
            </Table>
          </ReviewSection>}
        />
      </ProductionDetails>
    </PlanReview>
  );
}

function Timing() {
  const [details, show] = useState(false);
  return (
    <PlanReview variant="schedule" label="Production estimate"
      facts={<ScheduleFacts due={{ label: "Due date", value: "Jan 15, 2027" }} availability={{ label: "Material availability", value: "Jan 8, 2027" }}>
        <div><dt>Run time</dt><dd>75 min</dd></div><div><dt>Setup change</dt><dd>15 min</dd></div>
      </ScheduleFacts>}
      feedback={details && <p className="mt-4">SL-1 · 20,000 lbs · Four 12″ cuts. No machine time reserved.</p>}>
      <ScheduleBoard label="Proposed machine schedule" lineLabel="Line" lines={["SL-1"]}
        days={["Mon, Jan 11", "Tue, Jan 12", "Wed, Jan 13"]} dayLabel={day => day}
        navigation={<strong className="text-sm">Mon, Jan 11 – Wed, Jan 13</strong>}
        legend={{ label: "Schedule legend", proposed: "Proposed order", shifted: "Rescheduled", late: "Misses due date", unchanged: "Unchanged", reserved: "Reserved" }}
        renderCell={(_, day) => day === "Tue, Jan 12" && <div className="schedule-item">
          <ScheduleRun number="QT-00031" proposed interval="10:00 AM – 11:30 AM" aria-expanded={details} onClick={() => show(!details)}>
            <span>Run 1 · 90 min</span>
          </ScheduleRun>
        </div>} />
    </PlanReview>
  );
}

function PricingExample({ price, onPrice, total, select }: {
  price: string;
  onPrice: (value: string) => void;
  total: number | null;
  select: (key: string) => void;
}) {
  const id = useId();
  const [entry, setEntry] = useState<string | null>(null);
  const original = useRef(price);
  const rate = Number(price);
  const margin = rate > 0 ? ((1 - 0.34 / rate) * 100).toFixed(2) : "";
  const invalid = entry != null && entry !== "" && !(+entry >= 0 && +entry < 100);
  function changeMargin(value: string) {
    if (entry == null) original.current = price;
    setEntry(value);
    onPrice(value && +value >= 0 && +value < 100
      ? String(Math.ceil(3400 / (1 - +value / 100) - 1e-8) / 10000)
      : original.current);
  }
  const linked = (label: string, value: string, key: "supplier" | "production") => (
    <button type="button" data-linked={key} data-kind={key} onClick={() => select(key)}
      aria-label={`Review ${key === "supplier" ? "Purchasing" : "Production"} for ${label}`}>{value}</button>
  );
  const row = (label: string, value: ReactNode, strong = false, name?: string) => (
    <div data-row={name} className={`flex justify-between gap-3 py-2 ${strong ? "font-semibold" : "text-fg-3"}`}>
      <dt>{label}</dt><dd className="text-right tabular-nums">{value}</dd>
    </div>
  );
  return (
    <QuoteComparison
      costs={
        <ReviewSection title="Cost breakdown" className="rfq-costs">
          <dl className="text-sm" aria-label="Selected material calculation">
            {row("Material", linked("Material", "$6,600.00", "supplier"))}
            {row("Inbound freight", linked("Inbound freight", "+ $200.00", "supplier"))}
            {row("Landed cost", linked("Landed cost", "$6,800.00", "supplier"), true)}
            {row("Processing cost", linked("Processing cost", "Not included", "production"))}
            {row("Cost per lb", "$0.3400/lb")}
            {row("Suggested price per lb", "$0.4080/lb", false, "basis")}
            {row("Suggested total", "$8,160.00")}
            <div className="rfq-margin">
              <dt><label htmlFor={id}>Margin before processing</label></dt>
              <dd><span className="rfq-margin-field">
                <input id={id} type="number" inputMode="decimal" step="any" aria-label="Margin before processing (%)"
                  aria-invalid={invalid} aria-describedby={id + "-rule"} value={entry ?? margin}
                  onChange={event => changeMargin(event.target.value)} onBlur={() => setEntry(null)} /> %
              </span></dd>
              <dd id={id + "-rule"} className="rfq-margin-rule">{invalid
                ? <span role="alert" className="text-danger">Enter a margin from 0% to less than 100%.</span>
                : "Price = cost ÷ (100% − margin)"}</dd>
            </div>
            {row("Margin in dollars", total && total > 0 ? money.format(total - 6800) : "—")}
            {row("Your price per lb", rate > 0 ? `$${rate.toFixed(4)}/lb` : "—", true)}
            {row("Your total", total && total > 0 ? money.format(total) : "—", true)}
          </dl>
        </ReviewSection>
      }
      history={
        <section>
          <h3>Previous sales and quotes</h3>
          <div className="grid gap-6">
            {["This customer", "Other customers"].map((label, index) => (
              <QuoteHistoryGroup key={label} label={label}
                columns={["Quote / order", "Date", "Gauge × width", "Weight", "Price ($/lb)"]}
                empty="No matching quotes or sales orders"
                rows={index === 0 ? [{
                  id: "SO-30008", record: "SO-30008", date: "Dec 11, 2026", dimensions: "0.0360″ × 12″", weight: "18,000 lbs",
                  price: <span className="rfq-choice">
                    <button type="button" className="text-link" aria-label="Use $0.3950/lb from SO-30008"
                      onClick={() => onPrice("0.395")}>$0.3950</button>
                  </span>,
                }] : []} />
            ))}
          </div>
        </section>
      }
    />
  );
}

/** Local examples of the owner's decisions. There is no send or save API here. */
export function QuoteExample() {
  const [price, setPrice] = useState("0.408");
  const [approved, approve] = useState(false);
  const [open, setOpen] = useState<string>();
  const [active, highlight] = useState<string[]>([]);
  const [expanded, expand] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const evidence = useId();
  const current = decisions.find(item => item.key === open);
  const value = price ? Math.round(Number(price) * 20000 * 100) / 100 : null;
  const low = value == null || value < 6800;
  const amount = value == null ? "—" : money.format(value);
  const manual = Number(price) !== 0.408;
  function select(key?: string) {
    setOpen(key);
    highlight([]);
    requestAnimationFrame(() => heading.current?.focus());
  }
  const back = <Button variant="ghost" size="sm" onClick={() => select()}><ArrowLeft />Return to QT-00031</Button>;
  const actions = (
    <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-line pt-4">
      {!approved && <Dialog>
        <DialogTrigger asChild><Button>Approve 3 decisions</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve 3 estimates for QT-00031?</DialogTitle>
            <DialogDescription>Sample quote only. No stock or capacity will be reserved.</DialogDescription>
          </DialogHeader>
          <DialogBody><p>Two lots at $6,800 landed. Cut 20,000 lbs on SL-1 by Jan 12 at 11:30 AM.</p></DialogBody>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
            <DialogClose asChild><Button onClick={() => approve(true)}>Approve estimates</Button></DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>}
      <Dialog>
        <DialogTrigger asChild>
          <Button variant={approved || manual ? "primary" : "outline"} disabled={low || (!approved && !manual)}>Review reply</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review RFQ reply</DialogTitle>
            <DialogDescription>Sample reply to buyer@example.com. No email will be sent.</DialogDescription>
          </DialogHeader>
          <DialogBody><p>20,000 lbs of HDG CS G90, 0.036″ × 12″, at {price} USD/lb.</p><strong>Quote total {amount}</strong></DialogBody>
          <DialogFooter><DialogClose asChild><Button variant="outline">Close reply</Button></DialogClose></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
  return (
    <ReviewPage heading={null}>
      <DecisionWorkspace enabled>
        <div className="rfq-main min-w-0">
          {current && <div className="rfq-mobile-back">{back}</div>}
          <h3 ref={heading} tabIndex={-1} className="mb-5 font-display text-2xl">
            {current ? current.heading + " for" : "Review RFQ from"} North Shore Fabrication
          </h3>
          <div hidden={!!current}>
            <DocumentReview variant="quote"
              header={<QuoteHeading title="Quote QT-00031" request={
                <QuoteRequest label="Show email thread">
                  <p>Dana · buyer@example.com</p>
                  <p>Can you price 20,000 lbs of .036 × 12 HDG G90 for pickup in Springfield?</p>
                </QuoteRequest>}>
                <div><dt>Received</dt><dd>Jan 4, 2027</dd></div>
                <div><dt>Ship to</dt><dd>Springfield, OH</dd></div>
                <div><dt>Processing</dt><dd>Slit</dd></div>
                <div><dt>Production finish</dt><dd><button type="button" className="underline" onClick={() => select("scheduling")}>Jan 12, 11:30 AM</button></dd></div>
                <div><dt>Good until</dt><dd>Jan 20, 2027</dd></div>
              </QuoteHeading>}
              columns={{ material: "Material", dimensions: "Gauge × width", weight: "Weight", suggested: "Suggested ($/lb)", price: "Your price ($/lb)", total: "Line total" }}
              linesLabel="Quote lines"
              lines={[{
                id: "hdg", number: 1, material: <>HDG CS G90
                  <button type="button" className="rfq-compare" aria-expanded={expanded} aria-controls={expanded ? evidence : undefined} onClick={() => expand(!expanded)}>
                    <ChevronDown size={15} className={expanded ? "rotate-180" : ""} />Costs and past sales
                  </button>
                </>,
                dimensions: "0.036″ × 12″", weight: "20,000 lbs", suggested: "$0.4080",
                price: <>
                  <Input aria-label="Your price for line 1 ($/lb)" type="number" step="any" min="0" inputMode="decimal"
                    value={price} onChange={event => setPrice(event.target.value)} aria-invalid={low} />
                  <div className="rfq-price-actions">{manual && <button type="button" onClick={() => setPrice("0.408")}>Reset</button>}</div>
                </>,
                total: <strong>{amount}</strong>,
                issue: low && <span role="alert">Enter a price of at least $0.34/lb to cover the $6,800 estimated cost, or choose Reset.</span>,
                evidence: expanded ? {
                  id: evidence,
                  content: <PricingExample price={price} onPrice={setPrice} total={value} select={select} />,
                } : undefined,
              }]}
              footer={<>
                <QuoteSummary recipients={<div><span>To</span> buyer@example.com</div>} label="Quote total" amount={<strong>{amount}</strong>} />
                {actions}
              </>}
            />
          </div>
          {open === "supplier" && <Purchasing />}
          {open === "production" && <Production />}
          {open === "scheduling" && <Timing />}
        </div>
        <RelatedDecisionRail items={decisions} current={current} title="Related Decisions" hideLabel="Hide related decisions"
          active={active} highlight={highlight} disabled={false} toggle={select} back={<div className="rfq-back">{back}</div>}
          overview={item => <>
            <span className="rfq-decision-heading"><strong>{item.title}</strong>
              <span className="inline-flex items-center gap-1">{item.value}{current === item ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}</span>
            </span>
            <span className="rfq-proposal">{item.detail}</span>
            {approved && <span className="inline-flex items-center gap-1"><Check size={14} />Approved</span>}
          </>} />
      </DecisionWorkspace>
    </ReviewPage>
  );
}
