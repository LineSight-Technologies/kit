import * as React from "react";
import { Bell, ListFilter, Paperclip } from "lucide-react";
import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Count, ShowAllButton } from "./count";

const meta = MANIFEST.find((m) => m.id === "count")!;

function HistoryList() {
  const all = [
    ["Dec 18", "Status: Open → In production"],
    ["Dec 17", "Ship by: Dec 20 → Dec 22"],
    ["Dec 16", 'Line 2 added: 0.0478 × 36" CR'],
    ["Dec 15", "Terms: Net 15 → Net 30"],
    ["Dec 14", "Order SO 10234 entered"],
  ];
  const [open, setOpen] = React.useState(false);
  const rows = open ? all : all.slice(0, 3);
  return (
    <div className="w-full max-w-md rounded-lg border border-line bg-surface-card px-3.5 pt-1.5 text-sm text-fg">
      {rows.map(([d, what], i) => (
        <div key={i} className="flex gap-3.5 border-line py-2 [&:not(:first-child)]:border-t">
          <span className="w-14 shrink-0 text-fg-3">{d}</span>
          <span>{what}</span>
        </div>
      ))}
      <div className="py-2">
        <ShowAllButton total={all.length} expanded={open} onClick={() => setOpen((o) => !o)} />
      </div>
    </div>
  );
}

const outlineButton =
  "inline-flex h-control-sm items-center gap-1.5 rounded-md border border-line-strong bg-surface-card px-3 text-xs font-semibold text-fg";

export const countEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Brackets for how many; orange only for what waits for you",
      render: () => (
        <div className="flex w-full max-w-xl flex-col gap-3.5 rounded-lg border border-line bg-surface-card px-4 pb-3 pt-1">
          <div className="flex h-10 items-stretch gap-5 border-b border-line text-sm font-medium text-fg-3">
            <span className="inline-flex items-center gap-1.5 border-b-2 border-fg font-semibold text-fg">
              Open <Count count={12} />
            </span>
            <span className="inline-flex items-center gap-1.5 border-b-2 border-transparent">
              To approve <Count count={3} waiting />
            </span>
            <span className="inline-flex items-center border-b-2 border-transparent">Paid</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={outlineButton}>
              <ListFilter aria-hidden="true" className="size-3.5" />
              Filters <Count count={2} />
            </span>
            <span className={outlineButton}>
              <Paperclip aria-hidden="true" className="size-3.5" />
              Attachments <Count count={3} />
            </span>
            <span className="relative ml-auto inline-flex size-9 items-center justify-center rounded-md text-fg-2">
              <Bell aria-hidden="true" className="size-5" />
              <Count count={3} corner aria-label="3 unread" />
            </span>
          </div>
          <span className="text-lg font-semibold text-fg">
            Certificates <Count count={3} />
          </span>
        </div>
      ),
      code: `Open <Count count={12} />                 // "Open (12)": the label's own words
To approve <Count count={3} waiting />    // orange: waits for you
<IconButton …><Bell /><Count count={n} corner /></IconButton>   // the bell
// Tabs: <TabsTrigger count={12} attention?>`,
      wide: true,
    },
    {
      title: "Waiting counts cap at 99+",
      render: () => (
        <div className="flex items-center gap-4 text-sm text-fg">
          <span className="inline-flex items-center gap-1.5">
            To approve <Count count={7} waiting />
          </span>
          <span className="inline-flex items-center gap-1.5">
            To approve <Count count={140} waiting />
          </span>
          <span className="inline-flex items-center gap-1.5">
            Coils <Count count={1240} />
          </span>
        </div>
      ),
      code: `<Count count={140} waiting />   // "99+"
<Count count={1240} />          // "(1,240)"`,
    },
    {
      title: "ShowAllButton: a list cut short says how many and opens them",
      render: () => <HistoryList />,
      code: `<ShowAllButton total={events.length} expanded={open} onClick={toggle} />`,
      wide: true,
    },
  ],
  props: [
    { name: "Count.count", type: "number", description: "How many; written with commas." },
    { name: "Count.waiting", type: "boolean", default: "false", description: "An orange number instead of brackets, for things that wait for you. Hidden at 0." },
    { name: "Count.corner", type: "boolean", default: "false", description: "Pinned to the top-right of an icon button (the bell). Needs a relative parent." },
    { name: "Count.max", type: "number", default: "99 when orange", description: "Above it the number reads \"99+\"." },
    { name: "ShowAllButton.total", type: "number", description: "How many in all: \"Show all 14\"." },
    { name: "ShowAllButton.expanded", type: "boolean", default: "false", description: "Reads \"Show fewer\" and sets aria-expanded." },
  ],
};
