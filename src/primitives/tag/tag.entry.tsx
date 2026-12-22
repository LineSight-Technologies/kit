import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { StatusText } from "../badge/status";
import { DeltaChip, HotTag, TollTag } from "./tag";

const meta = MANIFEST.find((m) => m.id === "tag")!;

const link = (n: string) => <span className="whitespace-nowrap text-link underline underline-offset-2">{n}</span>;

export const tagEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "HOT beside the number; the other act-now flags are words",
      render: () => (
        <div className="flex w-full max-w-2xl flex-col rounded-lg border border-line bg-surface-card px-3.5 text-sm text-fg">
          {[
            ["WO-07006", '0.0598 × 48" HDG', <HotTag key="f" />],
            ["WO-07007", '0.0478 × 36" CR', <StatusText key="f" tone="danger" icon>Needs attention</StatusText>],
            ["WO-07008", '0.0747 × 60" HRPO', <StatusText key="f" tone="warn">Waiting for approval</StatusText>],
            ["WO-07009", '0.0598 × 48" HDG', <StatusText key="f">Setting up now</StatusText>],
          ].map(([wo, spec, flag], i) => (
            <div key={i} className="flex items-center gap-3.5 border-line py-2.5 [&:not(:first-child)]:border-t">
              <span className="w-24 shrink-0">{link(wo as string)}</span>
              <span className="min-w-0 flex-1">{spec}</span>
              <span className="w-48 shrink-0">{flag}</span>
            </div>
          ))}
        </div>
      ),
      code: `<HotTag />                                              // the only red tag
<StatusText tone="danger" icon>Needs attention</StatusText>  // the run can't go on
<StatusText tone="warn">Waiting for approval</StatusText>`,
      wide: true,
    },
    {
      title: "TOLL after the customer",
      render: () => (
        <div className="flex flex-col gap-3 text-sm text-fg">
          <span className="inline-flex items-center gap-1.5">
            Apex Fabrication <TollTag />
          </span>
          <span className="inline-flex items-center gap-1.5">
            Delta Machine
          </span>
        </div>
      ),
      code: `{customer.name} {job.toll ? <TollTag /> : null}`,
    },
    {
      title: "Floor size: 14px beside the job number on Run Jobs",
      render: () => (
        <div className="flex flex-wrap items-center gap-3 text-base font-semibold text-fg">
          WO-07006 <HotTag size="floor" /> <TollTag size="floor" />
        </div>
      ),
      code: `<HotTag size="floor" /> <TollTag size="floor" />`,
    },
    {
      title: "DeltaChip: a difference in money",
      render: () => (
        <div className="w-full max-w-2xl rounded-lg border border-line bg-surface-card px-3.5 pb-1 text-sm text-fg">
          <div className="flex gap-3.5 py-2.5 text-label font-medium text-fg-3">
            <span className="w-20 shrink-0">Bill</span>
            <span className="min-w-0 flex-1">Vendor</span>
            <span className="w-24 shrink-0 text-right">Amount</span>
            <span className="w-36 shrink-0">Match</span>
          </div>
          {[
            ["Bill 2231", "Barrett Steel", "$3,870.00", <DeltaChip key="d" amount={120} percent={3.2} />],
            ["Bill 2232", "Delta Machine", "$1,105.00", <DeltaChip key="d" amount={-85} percent={-7.1} />],
            ["Bill 2233", "Apex Fabrication", "$9,400.00", <span key="d" className="text-xs text-fg-2">matched</span>],
          ].map(([bill, vendor, amount, match], i) => (
            <div key={i} className="flex items-center gap-3.5 border-t border-line py-2.5">
              <span className="w-20 shrink-0">{bill}</span>
              <span className="min-w-0 flex-1">{vendor}</span>
              <span className="w-24 shrink-0 text-right tabular-nums">{amount}</span>
              <span className="w-36 shrink-0">{match}</span>
            </div>
          ))}
        </div>
      ),
      code: `<DeltaChip amount={bill.total - receipt.total} percent={pct} />
// amber when more, light blue when less (as picked), gray when equal`,
      wide: true,
    },
  ],
  props: [
    { name: "HotTag.size / TollTag.size", type: "'sm' | 'floor'", default: "'sm'", description: "sm: 11px words beside a number in a desk list. floor: 14px, beside the job number on floor screens." },
    { name: "HotTag.label / TollTag.label", type: "string", default: "'HOT' / 'TOLL'", description: "The word, for translation." },
    { name: "DeltaChip.amount", type: "number", description: "The difference in dollars; the sign picks the color." },
    { name: "DeltaChip.percent", type: "number", description: "The same difference in percent, shown in brackets with one decimal." },
    { name: "DeltaChip.whole", type: "boolean", default: "false", description: "Whole dollars (dashboards). Records show cents." },
  ],
};
