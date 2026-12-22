import * as React from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { StatusText } from "../badge/status";
import { CheckResult, FactList, PresenceText, ProgressText, RefMarker, StateIcon } from "./status-words";

const meta = MANIFEST.find((m) => m.id === "status-words")!;

/** A list frame for the examples: a white card, gray 13px column names, beige lines between rows. */
function Rows({ head, rows, widths }: { head: string[]; rows: React.ReactNode[][]; widths: string[] }) {
  return (
    <div className="w-full max-w-2xl rounded-lg border border-line bg-surface-card px-3.5 pb-1 text-sm text-fg">
      <div className="flex gap-3.5 py-2.5 text-label font-medium text-fg-3">
        {head.map((h, i) => (
          <span key={i} className={widths[i]}>
            {h}
          </span>
        ))}
      </div>
      {rows.map((r, i) => (
        <div key={i} className="flex items-center gap-3.5 border-t border-line py-2.5">
          {r.map((c, j) => (
            <span key={j} className={widths[j]}>
              {c}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

const link = (n: string) => <span className="whitespace-nowrap text-link underline underline-offset-2">{n}</span>;
const spec = '0.0598 × 48" HDG';

export const statusWordsEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "CheckResult: whether a coil fits, or a check passed",
      render: () => (
        <Rows
          head={["Coil", "Size", ""]}
          widths={["w-24 shrink-0", "w-40 shrink-0", "min-w-0 flex-1"]}
          rows={[
            [link("M410074"), spec, <CheckResult key="r" result="pass">Fits the order</CheckResult>],
            [link("M410082"), spec, <CheckResult key="r" result="warn">Width doesn't match</CheckResult>],
            [link("M410090"), spec, <CheckResult key="r" result="fail">Cert fails the line's limits</CheckResult>],
          ]}
        />
      ),
      code: `<CheckResult result="pass">Fits the order</CheckResult>        // green tick
<CheckResult result="warn">Width doesn't match</CheckResult>   // amber triangle: you may still choose it
<CheckResult result="fail">Cert fails the line's limits</CheckResult>  // red ×: blocks the work
// Also books balanced, credit OK, customer matched, in stock.`,
      wide: true,
    },
    {
      title: "StateIcon: one icon per color, beside the words",
      render: () => (
        <div className="flex w-full max-w-2xl flex-col rounded-lg border border-line bg-surface-card px-3.5 text-sm text-fg">
          <div className="py-2.5">
            <StatusText tone="success" icon>
              Every coil on REC-2 is settled.
            </StatusText>
          </div>
          <div className="border-t border-line py-2.5">
            <StatusText tone="warn" icon>
              Skid 3 is over legal net weight.
            </StatusText>
          </div>
          <div className="border-t border-line py-2.5">
            <StatusText tone="danger" icon>
              Can't run WO-07006: no knives set.
            </StatusText>
          </div>
          <div className="border-t border-line py-2.5">
            {link("PO 4")} expected <span className="font-medium text-warn">Dec 12</span>
          </div>
          <div className="flex items-center gap-1.5 border-t border-line py-2.5">
            {link("WO-07005")}
            <FactList>
              <span>Done</span>
              <span>12 tags</span>
            </FactList>
          </div>
          <div className="flex items-center gap-4 border-t border-line py-2.5">
            <StateIcon tone="success" label="Passed" />
            <StateIcon tone="warn" label="Look at this" />
            <StateIcon tone="danger" label="Hard stop" />
          </div>
        </div>
      ),
      code: `<StatusText tone="danger" icon>Can't run WO-07006: no knives set.</StatusText>
<StateIcon tone="warn" />   // the icon alone
// A late date has no icon: only the date turns amber. A finished job is plain words.`,
      wide: true,
    },
    {
      title: "ProgressText: green when complete, amber when short",
      render: () => (
        <Rows
          head={["Line", "Item", "Received"]}
          widths={["w-16 shrink-0", "min-w-0 flex-1", "w-40 shrink-0"]}
          rows={[
            ["Line 1", spec, <ProgressText key="p" done={5} total={5} unit="coils" />],
            ["Line 2", '0.0478 × 36" CR', <ProgressText key="p" done={2} total={5} unit="coils" />],
            ["Line 3", '0.0747 × 60" HRPO', <ProgressText key="p" done={0} total={3} unit="coils" />],
          ]}
        />
      ),
      code: `<ProgressText done={2} total={5} unit="coils" />   // "2 of 5 coils", never a bar`,
      wide: true,
    },
    {
      title: "FactList: facts as words with dots; amber when someone may need to act",
      render: () => (
        <Rows
          head={["Job", "Customer", "Notes"]}
          widths={["w-24 shrink-0", "w-48 shrink-0", "min-w-0 flex-1"]}
          rows={[
            [link("WO-07006"), "Apex Fabrication", <FactList key="f"><StatusText tone="warn">Not pulled</StatusText></FactList>],
            [link("WO-07007"), "Delta Machine", <FactList key="f"><StatusText tone="warn">Credit hold</StatusText>PVC clear</FactList>],
            [link("WO-07008"), "Barrett Steel", <FactList key="f"><span>Repackage</span><span>Pulled</span></FactList>],
          ]}
        />
      ),
      code: `<FactList>
  {job.creditHold ? <StatusText tone="warn">Credit hold</StatusText> : null}
  {job.film ? "PVC clear" : null}
</FactList>`,
      wide: true,
    },
    {
      title: "RefMarker, counts as words, small words under a value",
      render: () => (
        <div className="flex flex-col gap-4 text-sm text-fg">
          <div className="flex items-baseline gap-1.5 font-display text-3xl font-semibold">
            M410074
            <RefMarker value="18360" />
          </div>
          <div className="flex items-center gap-1.5">
            {link("SO 10234")}
            <RefMarker value="533" />
          </div>
          <div className="flex items-center gap-1.5">
            {link("WO-07007")}
            <FactList>
              <span>3 coils</span>
              <span>3 setups</span>
            </FactList>
          </div>
          <div className="flex flex-col items-end self-start">
            <span className="tabular-nums">$412.00</span>
            <span className="text-2xs font-medium text-warn">minimum</span>
          </div>
          <div className="flex gap-6">
            <span className="font-medium">New</span>
            <span className="text-fg-2">Already on file</span>
          </div>
        </div>
      ),
      code: `<RefMarker value={order.customerRef} />         // "· Ref 533" in gray, after LineSight's number
<FactList><span>3 coils</span><span>3 setups</span></FactList>   // never a pill`,
    },
    {
      title: "PresenceText: who else has this open",
      render: () => (
        <Rows
          head={["Coil", "Size", "Weight", ""]}
          widths={["w-20 shrink-0", "w-36 shrink-0", "w-24 shrink-0", "min-w-0 flex-1"]}
          rows={[
            [link("M410074"), spec, "18,400 lbs", <PresenceText key="p" name="Sam" minutes={4} />],
            [link("M410082"), spec, "17,950 lbs", <PresenceText key="p" mine />],
            [link("M410090"), spec, "16,200 lbs", null],
          ]}
        />
      ),
      code: `<PresenceText name={o.name} minutes={o.minutes} />   // amber words with a people icon
<PresenceText mine />                                // "you", in gray`,
      wide: true,
    },
  ],
  props: [
    { name: "CheckResult.result", type: "'pass' | 'warn' | 'fail'", description: "Green tick, amber triangle (you may still choose it) or red × (blocks the work)." },
    { name: "StateIcon.tone", type: "'success' | 'warn' | 'danger'", description: "Tick, triangle or no-entry sign in that color. Hidden from assistive tech unless `label` is given." },
    { name: "ProgressText.done / total / unit", type: "number / number / string", description: "\"2 of 5 coils\". Green when done ≥ total, amber when short, gray when total is 0." },
    { name: "FactList.children", type: "ReactNode", description: "Facts; joined with gray dots. Empty children are skipped. Strings read gray." },
    { name: "RefMarker.value / label", type: "ReactNode / string", default: "label 'Ref'", description: "Another number for the same thing: \"· Ref 533\", in the size of the text around it." },
    { name: "PresenceText.name / minutes / mine", type: "string / number / boolean", description: "\"Sam has this open · 4 min\" in amber; mine reads \"you\" in gray." },
  ],
};
