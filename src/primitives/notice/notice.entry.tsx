import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { Lock } from "lucide-react";
import { Button } from "../button/button";
import { Notice, NoticeLine, ResultLine } from "./notice";

const meta = MANIFEST.find((m) => m.id === "notice")!;

export const noticeEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Notice boxes: thin border, words only",
      render: () => (
        <div className="flex w-full max-w-xl flex-col gap-2.5">
          <Notice tone="danger">This invoice is void. It no longer counts toward the balance.</Notice>
          <Notice tone="warn">Credit hold: $18,400 past due. Approve to ship anyway.</Notice>
          <Notice>Mill prices were updated Dec 12.</Notice>
        </div>
      ),
      code: `<Notice tone="danger">This invoice is void. It no longer counts toward the balance.</Notice>
<Notice tone="warn">Credit hold: $18,400 past due. Approve to ship anyway.</Notice>
<Notice>Mill prices were updated Dec 12.</Notice>`,
      wide: true,
    },
    {
      title: "With one action; floor size",
      render: () => (
        <div className="flex w-full max-w-xl flex-col gap-2.5">
          <Notice
            tone="warn"
            action={
              <Button size="sm" variant="outline">
                Approve
              </Button>
            }
          >
            Delta Machine is on credit hold.
          </Notice>
          <Notice tone="warn" size="floor">
            SL-62 is paused. Resume it before scanning the next coil.
          </Notice>
        </div>
      ),
      code: `<Notice tone="warn" action={<Button size="sm" variant="outline">Approve</Button>}>Delta Machine is on credit hold.</Notice>
<Notice tone="warn" size="floor">SL-62 is paused.</Notice>`,
      wide: true,
    },
    {
      title: "With an icon, only when it says something the words do not",
      render: () => (
        <div className="flex w-full max-w-xl flex-col gap-2.5">
          <Notice icon={<Lock />}>This run has started on SL-62. Its cuts are locked.</Notice>
          <Notice tone="danger" size="floor" icon={<Lock />}>
            Only a supervisor can release this hold.
          </Notice>
        </div>
      ),
      code: `<Notice icon={<Lock />}>This run has started on SL-62. Its cuts are locked.</Notice>`,
      wide: true,
    },
    {
      title: "Notice line: amber, with a triangle",
      render: () => <NoticeLine>Coil M410074 is 200 lbs short of the order.</NoticeLine>,
      code: `<NoticeLine>Coil M410074 is 200 lbs short of the order.</NoticeLine>`,
    },
    {
      title: "Result line after an action: green with a check, red when it failed",
      render: () => (
        <div className="flex w-full max-w-xl flex-col gap-3">
          <div className="flex items-center justify-end gap-3">
            <ResultLine>Route saved</ResultLine>
            <Button size="sm">Save route</Button>
          </div>
          <div className="flex items-center justify-end gap-3">
            <ResultLine failed>Load 12 has no ship-to address.</ResultLine>
            <Button size="sm">Save route</Button>
          </div>
        </div>
      ),
      code: `{result && <ResultLine failed={!result.ok}>{result.message}</ResultLine>}
<Button size="sm" onClick={save}>Save route</Button>`,
      wide: true,
    },
  ],
  props: [
    { name: "Notice.tone", type: "'neutral' | 'warn' | 'danger' | 'success'", default: "'neutral'", description: "Red: hard stop. Amber: may go past. Gray: information. Green: a passed check only." },
    { name: "Notice.size / NoticeLine.size / ResultLine.size", type: "'md' | 'floor'", default: "'md'", description: "floor writes 16px words." },
    { name: "Notice.action", type: "ReactNode", description: "One small button or link at the right." },
    { name: "Notice.icon", type: "ReactNode", description: "Optional, none by default: an icon before the words in their color (16px; 20px on the floor). Only when it says something the words do not, like a lock." },
    { name: "ResultLine.failed", type: "boolean", default: "false", description: "Red, no icon, role=alert. Otherwise green with a check, role=status." },
  ],
};
