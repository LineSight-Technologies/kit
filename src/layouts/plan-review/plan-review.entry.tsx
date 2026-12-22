"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Flame } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Button } from "../../primitives/button/button";
import { IconButton } from "../../primitives/icon-button/icon-button";
import { Input } from "../../primitives/input/input";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../primitives/dialog/dialog";
import { ReviewBody, ReviewPage } from "../option-review/option-review";
import { ReviewIssueLabel, ReviewSection } from "../review-section";
import { DocumentFacts } from "../document-review/document-review";
import { ReviewPreview } from "../document-review/document-review.entry";
import { PlanReview, PlanToolbar, ProductionDetails, ProductionRun, ScheduleBoard, ScheduleFacts, ScheduleRun } from "./plan-review";

function Production() {
  const actions = <PlanToolbar primary={
    <ReviewPreview action="Approve work order" title="Approve and save work order?">
      <p>SO-30012 · MC-4458 · Slitter 1</p>
      <p>Four 12″ cuts for line 1. Line 2 is outside the gauge range and remains open.</p>
    </ReviewPreview>
  } />;
  return (
    <ReviewPage heading={<h3 className="mb-5 font-display text-2xl">Review work order for North Shore Fabrication</h3>}>
      <ReviewBody>
        <PlanReview variant="production" actions={actions}>
          <ProductionDetails notices={
            <div className="mb-4 rounded-lg bg-warn-soft px-4 py-3 text-sm">
              <ReviewIssueLabel severity="warning" inline />
              <strong>Line 2 · HRPO CS · 0.08″ × 10″ · 2,000 lbs</strong>
              <p>Line 2 needs 0.077–0.083″. The selected coil is 0.0600″.</p>
            </div>
          }>
            <ProductionRun first tag="MC-4458"
              material={
                <ReviewSection title="Master coil" action={<span className="text-sm text-fg-3">Slitter 1</span>}>
                  <DocumentFacts items={[
                    ["Tag", "MC-4458"], ["Spec", "0.0600″ × 48.5″"], ["Run weight (partial)", "4,900 lbs"],
                    ["PIW", "101"], ["Back to stock", "100 lbs"], ["Customer", "North Shore Fabrication"],
                  ]} />
                </ReviewSection>
              }
              setups={
                <div className="mt-4">
                  <ReviewSection title="Knife setup">
                    <DocumentFacts items={[
                      ["Master width", "48.5″"], ["Setup weight", "4,900 lbs"], ["PIW", "101"], ["Est. scrap", "100 lbs (2.0%)"],
                    ]} />
                    {/* Static sample of the host's four-cut ArborBar. Real plans supply the existing tooling renderer. */}
                    <div className="my-5" role="img" aria-label="Four 12 inch cuts and a quarter inch of trim on each side">
                      <div className="mb-1 flex justify-between text-xs text-fg-3">
                        <span>0″</span><span>12″</span><span>24″</span><span>36″</span><span>48.5″</span>
                      </div>
                      <div className="grid grid-cols-4 border-x-4 border-line-strong">
                        {[1, 2, 3, 4].map(n => <span className="py-4 text-center font-semibold" key={n}
                          style={{ background: "#C7DDF0", color: "#1a1a1a", border: "0.5px solid currentColor" }}>12″</span>)}
                      </div>
                    </div>
                    <DocumentFacts items={[
                      ["Total cut", "48″"], ["Edge trim", "0.5″ (2 × 0.25″)"], ["Drop", "0″"], ["SO-30012 L1", "4,800 lbs"],
                    ]} />
                  </ReviewSection>
                </div>
              }
            />
          </ProductionDetails>
        </PlanReview>
      </ReviewBody>
    </ReviewPage>
  );
}

const days = ["Mon, Jan 11", "Tue, Jan 12", "Wed, Jan 13", "Thu, Jan 14", "Fri, Jan 15", "Sat, Jan 16"];
const legend = { label: "Schedule legend", proposed: "Proposed order", shifted: "Rescheduled", late: "Misses due date", unchanged: "Unchanged", reserved: "Reserved" };

function Schedule() {
  const [rush, setRush] = useState(false);
  const [next, setNext] = useState(false);
  const [run, setRun] = useState("75");
  const [setup, setSetup] = useState("15");
  const [detail, setDetail] = useState("");
  const validRun = /^\d+$/.test(run) && +run > 0;
  const validSetup = /^\d+$/.test(setup);
  const fits = +run + +setup <= 120;
  const valid = validRun && validSetup && fits;
  const duration = valid ? +run + +setup : 90;
  const start = rush ? 7 : 10;
  const hour = start + Math.floor(duration / 60);
  const interval = `${start}:00 AM – ${hour}:${String(duration % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
  const runs = [
    { line: "SL-1", day: 0, number: "WO-07002", time: "8:00 AM – 10:00 AM" },
    { line: "SL-1", day: 1, number: "WO-07003", time: rush ? "9:00 AM – 11:00 AM" : "7:00 AM – 9:00 AM", shifted: rush },
    { line: "SL-1", day: 1, number: "WO-07005", time: interval, proposed: true },
    { line: "SL-2", day: 1, number: "WO-07004", time: "8:00 AM – 10:00 AM" },
    { line: "SL-2", day: 3, number: "WO-07006", time: "10:00 AM – 11:00 AM" },
  ];
  const visibleDays = days.slice(next ? 3 : 0, next ? 6 : 3);
  return (
    <ReviewPage heading={<h3 className="mb-5 font-display text-2xl">Review schedule for North Shore Fabrication</h3>}>
      <ReviewBody>
        <PlanReview variant="schedule" label="Suggested schedule"
          facts={<ScheduleFacts due={{ label: "Due date", value: "Jan 13, 2027" }} availability={{ label: "Material availability", value: "Available" }}>
            <div className="schedule-time">
              <dt><label htmlFor="kit-run">Run time</label></dt>
              <dd><Input id="kit-run" value={run} inputMode="numeric" aria-invalid={!validRun} onChange={e => setRun(e.target.value)}
                onKeyDown={e => { if (e.key === "Escape") setRun("75"); }} /><span>min</span></dd>
              {!validRun && <p role="alert">Enter a positive number of minutes.</p>}
            </div>
            <div className="schedule-time">
              <dt><label htmlFor="kit-setup">Setup change</label></dt>
              <dd><Input id="kit-setup" value={setup} inputMode="numeric" aria-invalid={!validSetup} onChange={e => setSetup(e.target.value)}
                onKeyDown={e => { if (e.key === "Escape") setSetup("15"); }} /><span>min</span></dd>
              {!validSetup && <p role="alert">Enter zero or more minutes.</p>}
            </div>
          </ScheduleFacts>}
          constraint={<p data-pickup="" className="mb-3">Aim to finish by Jan 12, 2027 · 1:00 PM for pickup</p>}
          feedback={validRun && validSetup && !fits && <p role="alert"><ReviewIssueLabel severity="error" inline />The sample has a two-hour opening. Shorten the run or setup to fit.</p>}
          actions={<>
            {rush && <Button size="sm" variant="ghost" onClick={() => setDetail("WO-07003 · 7:00 AM → 9:00 AM")}>Review 1 move</Button>}
            <Dialog>
              <DialogTrigger asChild><Button className="schedule-confirm" disabled={!valid}>Schedule work order
                {rush && <span className="schedule-impact">Also moves 1 other order</span>}
              </Button></DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Schedule work order WO-07005?</DialogTitle>
                  <DialogDescription>Sample schedule. No capacity will be reserved.</DialogDescription>
                </DialogHeader>
                <DialogBody>
                  <p>SL-1 · Jan 12 · {interval}</p>
                  {rush && <p>WO-07003 moves from 7:00 AM to 9:00 AM.</p>}
                </DialogBody>
                <DialogFooter><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose></DialogFooter>
              </DialogContent>
            </Dialog>
          </>}
          overlays={<Dialog open={!!detail} onOpenChange={value => { if (!value) setDetail(""); }}>
            <DialogContent>
              <DialogHeader><DialogTitle>Run details</DialogTitle><DialogDescription>{detail}</DialogDescription></DialogHeader>
              <DialogFooter><DialogClose asChild><Button variant="outline">Close</Button></DialogClose></DialogFooter>
            </DialogContent>
          </Dialog>}
        >
          <ScheduleBoard label="Proposed machine schedule" lineLabel="Line" lines={["SL-1", "SL-2"]}
            days={visibleDays} dayLabel={day => day} legend={legend}
            navigation={<div className="flex items-center gap-1">
              <IconButton label="Previous three days" disabled={!next} onClick={() => setNext(false)}><ChevronLeft /></IconButton>
              <strong className="text-sm">{visibleDays[0]} – {visibleDays[2]}</strong>
              <IconButton label="Next three days" disabled={next} onClick={() => setNext(true)}><ChevronRight /></IconButton>
            </div>}
            action={<Button variant="outline" size="sm" className="rush-toggle" aria-label="Rush / hot order" aria-pressed={rush}
              onClick={() => { setRush(!rush); setNext(false); }}>{rush ? <Check /> : <Flame />}{rush ? "Rush on" : "Rush / hot order"}</Button>}
            renderCell={(line, day) => runs.filter(r => line === r.line && days[r.day] === day).sort((a,b) =>
              rush ? Number(!!b.proposed) - Number(!!a.proposed) : 0
            ).map(r => (
              <div key={r.number} className="schedule-item">
                <ScheduleRun number={r.number} proposed={r.proposed} shifted={r.shifted}
                  previous={r.shifted && "Was 7:00 AM"} interval={r.time} aria-pressed={r.proposed}
                  onClick={() => setDetail([r.number, line, day, r.time].join(" · "))}>
                  {r.proposed && <span>Run 1 · {duration} min</span>}
                </ScheduleRun>
              </div>
            ))}
          />
        </PlanReview>
      </ReviewBody>
    </ReviewPage>
  );
}

export const planReviewEntry: KitEntry = {
  ...MANIFEST.find(entry => entry.id === "plan-review")!,
  examples: [
    { title: "Scheduling", render: () => <Schedule />, code: `<PlanReview variant="schedule" label={title} facts={times}
  constraint={pickup} feedback={conflicts} actions={approval}>
  <ScheduleBoard ref={board} {...calendar} renderCell={renderRuns} />
</PlanReview>` },
    { title: "Production", render: () => <Production />, code: `<PlanReview variant="production" actions={toolbar}>
  <ProductionDetails summary={totals} location={site}
    notices={exceptions} documents={files}>
    {runs}
  </ProductionDetails>
</PlanReview>` },
  ],
  props: [
    { name: "PlanReview", type: "schedule | production", description: "Keep a single sticky action area for the schedule. Repeat the same authorized toolbar before and after a long production plan." },
    { name: "ScheduleBoard", type: "days, lines, navigation, legend, action, renderCell", description: "Supply the displayed dates, machines and the runs in each cell. The host owns drag handling and recalculation." },
    { name: "ReviewIssueLabel", type: "severity, count, inline, label", description: "Name an error or warning next to its explanation. Use one label for a group of the same severity." },
    { name: "ScheduleRun", type: "number, interval, previous, proposed, shifted, reserved, pending, warning", description: "Show before and after times on the same run. Keep the move control independent." },
    { name: "ProductionDetails", type: "summary, location, notices, children, documents", description: "Place exceptions ahead of the runs they affect. Keep saved files and handoffs with the plan." },
    { name: "ProductionRun", type: "tag, first, material, setups", description: "Use the existing material details and setup renderer for each coil in order." },
  ],
};
