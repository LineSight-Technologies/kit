"use client";

import { useRef, useState, type ReactNode } from "react";
import { QuoteExample } from "./quote-example";
import { Pencil } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../primitives/dialog/dialog";
import { Input } from "../../primitives/input/input";
import { ReviewPage, ReviewBody } from "../option-review/option-review";
import { ReviewIssueLabel, ReviewSection } from "../review-section";
import { DocumentActions, DocumentComparison, DocumentFacts, DocumentLine, DocumentReview } from "./document-review";

export function ReviewPreview({ action, title, children }: { action: string; title: string; children: ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild><Button>{action}</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Sample record. No changes will be sent.</DialogDescription>
        </DialogHeader>
        <DialogBody>{children}</DialogBody>
        <DialogFooter><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function SalesDocument({ linked = false }: { linked?: boolean }) {
  const [part, setPart] = useState("P-77");
  const [editing, setEditing] = useState(false);
  const source = (
    <ReviewSection title="Email thread">
      <strong>PO 7781</strong>
      <p className="mt-4 text-sm text-fg-3">Dana · Oct 5, 2026</p>
      <p className="text-sm">Can you quote 20,000 lb?</p>
      <p className="mt-4 border-t border-line pt-4 text-sm text-fg-3">Dana · Oct 6, 2026</p>
      <p className="text-sm">Yes, go ahead.</p>
    </ReviewSection>
  );
  return (
    <ReviewBody sourceLayout="order" source={source}>
      <DocumentReview
        variant="order"
        title="Order details"
        facts={<DocumentFacts items={[
          ["Customer", "North Shore Fabrication"], ["Customer PO", "7781"], ["Due date", "Jan 15, 2027"],
          ["Order type", "Firm"], ["Freight terms", "Prepaid"], ["Salesperson", "Alex Jordan"],
          ["Ship to", <span className="order-long-value">Main dock</span>],
          ["Notes", <span className="order-long-value">Certs with the truck</span>],
        ]} />}
        linesTitle="Order lines (1)"
        lines={
          <DocumentLine
            number={1}
            title={<>Line 1 · HRPO CS Type B{part && " · " + part}</>}
            detail="0.06″ × 12.5″ · Dry · SLIT · ID 16–20"
            action={editing
              ? <Button variant="outline" size="sm" onClick={() => setEditing(false)}>Finish editing</Button>
              : <Button variant="ghost" size="sm" aria-label="Edit line 1" onClick={() => setEditing(true)}><Pencil size={15} /></Button>}
            facts={<DocumentFacts items={[
              ["Quantity", <>20,000 lbs{linked && <span className="block text-fg-3">20,000 lbs short</span>}</>],
              ["Price", "$0.624/lb"], ["Due date", "Jan 15, 2027"],
            ]} />}
          >
            {editing && <label className="mt-4 block text-sm">Part number
              <Input value={part} onChange={e => setPart(e.target.value)} />
            </label>}
          </DocumentLine>
        }
        footer={
          <DocumentActions value={{ label: "Order value", amount: "$12,480.00" }}>
            <ReviewPreview action="Enter sales order" title="Review sales order">
              <p>North Shore Fabrication · PO 7781</p>
              <p>{part} · 20,000 lbs at $0.624/lb</p>
            </ReviewPreview>
          </DocumentActions>
        }
      />
    </ReviewBody>
  );
}

function Payables() {
  const source = useRef<HTMLElement>(null);
  const [account, setAccount] = useState("2100");
  const [draft, setDraft] = useState<string | null>(null);
  const editing = draft != null;
  return (
    <ReviewPage heading={<h3 className="font-display text-2xl">Review Example Mill invoice INV-10482</h3>}>
      <DocumentReview
        variant="bill"
        title={editing ? "Edit bill" : "Proposed bill · On hold"}
        action={!editing && <Button variant="outline" size="sm" onClick={() => setDraft(account)}>Edit bill</Button>}
        issues={!editing && <div className="px-5 pb-4">
          <ReviewIssueLabel severity="warning" inline>The invoice is $300.00 over PO-1842.</ReviewIssueLabel>
        </div>}
        coding={!editing ? <div className="flex flex-col gap-4 px-5 pb-4">
          <DocumentFacts compact items={[["Invoice date", "Dec 18, 2026"], ["Purchase order", "PO-1842"], ["Receipt", "R-40"], ["Voucher", "V-10482"]]} />
          <DocumentFacts compact items={[["Item", "Stainless coil"], ["PO line", "1"], ["Account", account]]} />
        </div> : <div className="flex flex-col gap-3 px-5 pb-4">
          <label className="block text-sm">Account
            <Input value={draft} onChange={e => setDraft(e.target.value)} />
          </label>
          {!draft.trim() && <ReviewIssueLabel severity="error" inline role="alert">Enter an account.</ReviewIssueLabel>}
          <DocumentActions>
            <Button variant="ghost" onClick={() => setDraft(null)}>Cancel</Button>
            <Button disabled={!draft.trim()} onClick={() => { setAccount(draft.trim()); setDraft(null); }}>Save changes</Button>
          </DocumentActions>
        </div>}
        comparison={!editing && <DocumentComparison compact columns={["Measure", "Expected", "Proposed", "Difference"]} rows={[
          { label: "Weight", expected: "2,000 lb", actual: "2,000 lb", delta: "0 lb", mismatch: false },
          { label: "Rate / 100 lb", expected: "$110.00", actual: "$125.00", delta: "+$15.00", mismatch: true },
          { label: "Total", expected: "$2,200.00", actual: "$2,500.00", delta: "+$300.00", mismatch: true },
        ]} />}
        footer={!editing && <div className="px-5 pb-5">
          <DocumentActions>
            <ReviewPreview action="Accept for this bill only" title="Accept this price for one bill?">
              <DocumentFacts compact items={[["Vendor", "Example Mill"], ["Invoice", "INV-10482"], ["Total", "$2,500.00"]]} />
              <p>The PO stays unchanged. Approval is still required.</p>
            </ReviewPreview>
          </DocumentActions>
        </div>}
        sourceLink={<Button variant="link" onClick={() => source.current?.focus()}>View invoice · original.csv</Button>}
        original={<section ref={source} tabIndex={-1} aria-label="Original invoice" className="self-start rounded-lg border border-line bg-surface-card">
          <h2 className="border-b border-line p-5 text-lg font-semibold">Original invoice</h2>
          <div className="p-6">
            <strong className="text-2xl">Example Mill</strong>
            <p className="my-5">INV-10482<br />2026-12-18<br />PO-1842</p>
            <p className="flex flex-wrap justify-between gap-2 border-t border-line py-4"><span>Stainless coil · 2,000 lb</span><span>$2,500.00</span></p>
            <p className="border-t border-line py-5 text-right font-semibold">Total $2,500.00</p>
          </div>
        </section>}
      />
    </ReviewPage>
  );
}

export const documentReviewEntry: KitEntry = {
  ...MANIFEST.find(entry => entry.id === "document-review")!,
  examples: [
    { title: "Quoting", render: () => <QuoteExample />,
      code: `<DocumentReview variant="quote" header={requestAndTerms}
  linesLabel={title} columns={columns} lines={lines}
  footer={<QuoteSummary recipients={recipients} label={totalLabel}
    amount={formattedTotal}>{actions}</QuoteSummary>} />` },
    { title: "Sales order", render: () => <ReviewPage heading={<h3 className="mb-5 font-display text-2xl">Review sales order from North Shore Fabrication</h3>}><SalesDocument /></ReviewPage>,
      code: `<ReviewBody sourceLayout="order" source={thread}>
  <DocumentReview variant="order" title="Order details"
    facts={<DocumentFacts items={facts} />} issues={checks}
    linesTitle={heading} lines={lines} footer={actions} />
</ReviewBody>` },
    { title: "Accounts payable", render: () => <Payables />,
      code: `<DocumentReview variant="bill" title={status} action={edit}
  coding={editing ? editor : proposedEntry} details={evidence}
  issues={<ReviewIssueLabel severity="warning" inline>{explanation}</ReviewIssueLabel>}
  comparison={<DocumentComparison columns={labels} rows={amounts} />}
  footer={actions} sourceLink={jumpToInvoice} original={invoice} />` },
  ],
  props: [
    { name: "DocumentReview", type: "order | bill | quote", description: "Place details, editable rows, checks and actions in order. A bill keeps the original beside the proposal or below it on narrow screens." },
    { name: "QuoteHeading", type: "title, request, children", description: "Pass the customer email in QuoteRequest. Keep delivery, dates and editable terms in the facts." },
    { name: "QuoteLine", type: "material, dimensions, weight, suggested?, price, total", description: "Supply a stable id and number. Omit the suggested column on a read-only quote. Add issue, editor and evidence to the affected line." },
    { name: "QuoteSummary", type: "recipients, label, amount, children", description: "Show the actual recipients and total or partial subtotal. The owner supplies the authorized actions." },
    { name: "DocumentLine", type: "number, title, detail, action, facts, children", description: "Use the action for the line editor. Keep related issues and additional fields with their line." },
    { name: "ReviewIssueLabel", type: "severity, label?, inline?, role?, children?", description: "Pass the message as children for a boxed warning or error. Without children this remains a label for an existing notice." },
    { name: "DocumentFacts, DocumentComparison", type: "compact?: boolean", description: "Use a smaller minimum column width for short facts or closer comparison rows. Default spacing stays unchanged." },
    { name: "Bill details", type: "details?: ReactNode", description: "Keep assignments visible in coding. Reserve details for supporting evidence." },
    { name: "DocumentComparison", type: "columns, rows", description: "The owner supplies all amounts and flags differences. Only the actual and difference cells receive emphasis." },
    { name: "DocumentActions", type: "value, note, children", description: "Include an optional total or note beside the actions the current reviewer can use." },
  ],
};
