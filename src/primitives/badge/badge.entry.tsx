import * as React from "react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Badge } from "./badge";
import { DEFAULT_STATUS_MAP, StatusBadge, StatusText, getStatus } from "./status";

const meta = MANIFEST.find((m) => m.id === "badge")!;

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

const recordLink = (n: string) => <span className="whitespace-nowrap text-link underline underline-offset-2">{n}</span>;
// One entry per label: "cancelled" and "canceled" both read Canceled.
const byTone = (tone: string) => {
  const seen = new Set<string>();
  return Object.keys(DEFAULT_STATUS_MAP).filter((k) => {
    const label = getStatus(k).label;
    if (DEFAULT_STATUS_MAP[k]!.tone !== tone || seen.has(label)) return false;
    seen.add(label);
    return true;
  });
};

export const badgeEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "A status in a list row: plain words",
      render: () => (
        <Rows
          head={["Order", "Customer", "Ship by", "Status"]}
          widths={["w-24 shrink-0", "min-w-0 flex-1", "w-20 shrink-0", "w-36 shrink-0"]}
          rows={[
            [recordLink("SO 10234"), "Apex Fabrication", "Dec 22", <StatusBadge key="s" status="in_production" />],
            [recordLink("SO 10235"), "Delta Machine", "Dec 23", <StatusBadge key="s" status="credit_hold" />],
            [recordLink("SO 10236"), "Barrett Steel", "Jan 6", <StatusBadge key="s" status="open" />],
            [recordLink("SO 10231"), "Apex Fabrication", "Dec 2", <StatusBadge key="s" status="paid" />],
            [recordLink("SO 10229"), "Delta Machine", "Nov 26", <StatusBadge key="s" status="blocked" />],
          ]}
        />
      ),
      code: `<StatusBadge status={order.status} />
// gray words at the row's size; amber when someone may approve or go past it (credit hold);
// red for a hard stop (blocked); green only for a passed check (passed, matched, balanced).`,
      wide: true,
    },
    {
      title: "The shared status map",
      render: () => (
        <div className="flex flex-col gap-2 text-sm">
          {(["neutral", "warn", "danger", "success"] as const).map((tone) => (
            <div key={tone} className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="w-16 shrink-0 text-label text-fg-3">{tone}</span>
              {byTone(tone).map((s) => (
                <StatusBadge key={s} status={s} />
              ))}
            </div>
          ))}
        </div>
      ),
      code: `// Teach the map once, at app start. Labels default to sentence case ("In production").
registerStatus({ awaiting_qc: { tone: "warn", label: "Awaiting QC" } });
// info and accent still compile and render as gray words: blue and orange carry no status meaning.`,
      wide: true,
    },
    {
      title: "A record's own status: a Status field with the other facts",
      render: () => (
        <div className="grid w-full max-w-2xl grid-cols-[96px_1fr] gap-4">
          <span className="text-label font-semibold text-fg-2">Order details</span>
          <div className="grid grid-cols-4 gap-5">
            {[
              ["Status", <StatusText key="s" status="in_production" muted={false} />],
              ["Ship by", "Dec 22"],
              ["Terms", "Net 30"],
              ["Ship via", "Our truck"],
            ].map(([label, value], i) => (
              <div key={i} className="flex flex-col gap-1">
                <span className="text-label text-fg-3">{label}</span>
                <span className="text-sm font-medium text-fg">{value}</span>
              </div>
            ))}
          </div>
          <span />
          <div className="grid grid-cols-4 gap-5">
            <div className="flex flex-col gap-1">
              <span className="text-label text-fg-3">Status</span>
              <span className="text-sm font-medium text-fg">
                <StatusText status="credit_hold" muted={false} />
              </span>
            </div>
          </div>
        </div>
      ),
      code: `// The first field of the record's top group, label above the value like every other field.
// muted={false}: plain statuses take the field value's color; amber and red keep theirs.
{ label: "Status", value: <StatusText status={order.status} muted={false} /> }`,
      wide: true,
    },
    {
      title: "Flags as words, and a status in a sentence",
      render: () => (
        <div className="flex flex-col gap-3 text-sm text-fg">
          <div className="flex flex-wrap items-center gap-6">
            <StatusText tone="danger" icon>
              Needs attention
            </StatusText>
            <StatusText tone="warn">Waiting for approval</StatusText>
            <StatusText>Setting up now</StatusText>
            <StatusText tone="warn">Paused 12 min</StatusText>
          </div>
          <p>
            {recordLink("WO-07006")} is {getStatus("in_progress").label.toLowerCase()}, so its cuts can't change. Pause it first.
          </p>
          <p>
            <span className="text-fg-3">Dec 18 · Status</span> {getStatus("open").label} → {getStatus("in_production").label}
          </p>
        </div>
      ),
      code: `<StatusText tone="danger" icon>Needs attention</StatusText>   // the run cannot go on
<StatusText tone="warn">Waiting for approval</StatusText>        // someone may approve it
<StatusText>Setting up now</StatusText>                          // a plain fact
// Inside a sentence a status is a lowercase word: getStatus(s).label.toLowerCase()`,
    },
    {
      title: "Badge: the gray pill, for a filter that is on or an attached record",
      render: () => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge onRemove={() => {}} removeLabel="Remove filter Status">
            <span className="font-medium text-fg">Status:</span> Open
          </Badge>
          <Badge onRemove={() => {}} removeLabel="Remove filter Customer">
            <span className="font-medium text-fg">Customer:</span> Apex Fabrication
          </Badge>
          <Badge onRemove={() => {}} removeLabel="Detach SO 10234">
            SO 10234
          </Badge>
          <Badge size="sm">HDG</Badge>
          <Badge size="floor">Line SL-62</Badge>
        </div>
      ),
      code: `<Badge onRemove={() => clear("status")} removeLabel="Remove filter Status">
  <span className="font-medium text-fg">Status:</span> Open
</Badge>`,
    },
    {
      title: "Badge variants (rare: prefer words)",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Badge shape="tag" tone="warn">
            shape tag
          </Badge>
          <Badge variant="outline">outline</Badge>
          <Badge variant="solid" tone="danger" shape="tag">
            solid danger
          </Badge>
          <Badge asChild>
            <a href="#count">asChild link</a>
          </Badge>
        </div>
      ),
      code: `// HOT, TOLL and a money difference have their own pieces: HotTag, TollTag, DeltaChip.
<Badge shape="tag" tone="warn">…</Badge>`,
    },
  ],
  props: [
    { name: "StatusBadge.status", type: "string", description: "Raw status; normalized (lowercase, spaces and dashes to underscores) and looked up in the shared map. Renders plain words." },
    { name: "StatusBadge variant / shape / size / dot", type: "—", description: "Deprecated: accepted and ignored. A status has no pill or dot and takes the row's size." },
    { name: "StatusText.status", type: "string", description: "As StatusBadge. Omit it and pass words as children with a tone for a flag or a fact." },
    { name: "StatusText.tone", type: "Tone", description: "warn = amber (may go past), danger = red (hard stop), success = green (passed check). Others render gray." },
    { name: "StatusText.muted", type: "boolean", default: "true", description: "Plain words in the status gray. false inside a record's Status field, so they take the value color." },
    { name: "StatusText.icon", type: "boolean", default: "false", description: "Tick, triangle or no-entry sign before amber, red or green words." },
    { name: "registerStatus(map)", type: "(map: Record<string, { tone, label? }>) => void", description: "Add app-specific statuses to the shared map. Call once at startup." },
    { name: "Badge.variant", type: "'soft' | 'solid' | 'outline'", default: "'soft'", description: "Soft neutral is the gray pill." },
    { name: "Badge.shape", type: "'pill' | 'tag'", default: "'pill'", description: "Pill for filters and attached records; tag (4px corners) for the rare tag." },
    { name: "Badge.size", type: "'sm' | 'md' | 'floor'", default: "'md'", description: "20 / 24 / 28px tall; floor has 14px words." },
    { name: "Badge.onRemove", type: "() => void", description: "Adds an × at the end. Name it with removeLabel." },
    { name: "Badge.tone", type: "Tone", default: "'neutral'", description: "Status color from src/lib/tone.ts. Never for decoration." },
    { name: "Badge.dot", type: "boolean", default: "false", description: "Leading dot in the text color." },
    { name: "Badge.asChild", type: "boolean", default: "false", description: "Style the child element (a link) instead of a span." },
  ],
};
