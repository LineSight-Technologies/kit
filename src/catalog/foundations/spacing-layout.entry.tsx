import { MANIFEST } from "../manifest";
import type { KitEntry } from "../types";

const meta = MANIFEST.find((m) => m.id === "spacing-layout")!;

/** Control heights (Dec 20 picks). Floor screens use the desk pieces in a floor size. */
const CONTROLS = [
  { cls: "h-control-sm", px: "32", use: "inside tables", text: "text-xs" },
  { cls: "h-control", px: "36", use: "desk: buttons, text boxes, selects", text: "text-sm" },
  { cls: "h-control-lg", px: "40", use: "a roomier desk control", text: "text-sm" },
  { cls: "h-control-floor", px: "48", use: "floor screens: 16px text, 20px icons", text: "text-base" },
  { cls: "h-control-floor-lg", px: "56", use: "big floor step and confirm buttons", text: "text-base" },
];

const GAPS = [
  { cls: "gap-1", px: "4", use: "icon to label" },
  { cls: "gap-2", px: "8", use: "controls in a row" },
  { cls: "gap-3", px: "12", use: "fields in a row" },
  { cls: "gap-4", px: "16", use: "sections inside a panel" },
  { cls: "gap-6", px: "24", use: "sections on a page" },
  { cls: "gap-8", px: "32", use: "page header to content" },
];

const LAYERS = [
  { cls: "z-sticky", value: "10", use: "sticky table headers, form action bars" },
  { cls: "z-sheet", value: "50", use: "side sheets, the chat column on a phone" },
  { cls: "z-dialog", value: "60", use: "dialogs, the search window" },
  { cls: "z-dropdown", value: "70", use: "menus, popovers, selects, pickers: above a pop-up they open from" },
  { cls: "z-toast", value: "80", use: "error messages" },
  { cls: "z-tooltip", value: "90", use: "tooltips" },
];

const MONO = "font-mono text-xs"; // lint-classes-ignore

function Controls() {
  return (
    <div className="flex flex-wrap items-end gap-6">
      {CONTROLS.map((c) => (
        <div key={c.cls} className="flex flex-col items-start gap-2">
          <div className={`flex w-44 items-center rounded-md border border-line-strong bg-surface-card px-3 text-fg-3 ${c.text} ${c.cls}`}>Coil tag</div>
          <div className="text-xs">
            <div className="font-medium text-fg">{c.cls}</div>
            <div className="text-fg-3">{c.px}px, {c.use}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Gaps() {
  return (
    <div className="flex flex-col gap-3">
      {GAPS.map((g) => (
        <div key={g.cls} className="flex items-center gap-6">
          <div className="w-16 shrink-0 text-xs font-medium text-fg">{g.cls}</div>
          <div className={`flex ${g.cls}`}>
            <div className="size-6 rounded-sm bg-surface-3 border border-line" />
            <div className="size-6 rounded-sm bg-surface-3 border border-line" />
            <div className="size-6 rounded-sm bg-surface-3 border border-line" />
          </div>
          <div className="text-xs text-fg-3">{g.px}px, {g.use}</div>
        </div>
      ))}
    </div>
  );
}

function Widths() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end gap-4">
        <div className="flex h-24 w-sidebar flex-col gap-2 rounded-md border border-line bg-surface-2 p-3">
          <div className="h-control-sm rounded-md bg-surface-3" />
          <div className="h-control-sm rounded-md bg-surface" />
        </div>
        <div className="flex h-24 w-rail flex-col items-center gap-2 rounded-md border border-line bg-surface-2 p-3">
          <div className="size-8 rounded-md bg-surface-3" />
          <div className="size-8 rounded-md bg-surface" />
        </div>
      </div>
      <div className="flex gap-6 text-xs">
        <div>
          <div className="font-medium text-fg">w-sidebar</div>
          <div className="text-fg-3">208px, open</div>
        </div>
        <div>
          <div className="font-medium text-fg">w-rail</div>
          <div className="text-fg-3">56px, folded to icons</div>
        </div>
      </div>
    </div>
  );
}

/** Page widths: lists run the full page; record and form pages sit in a centered 1024px column. */
function PageWidths() {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex h-16 w-full flex-col justify-center gap-1.5 rounded-lg border border-line bg-surface-card px-3">
          <div className="h-2 w-full rounded-full bg-surface-3" />
          <div className="h-2 w-full rounded-full bg-surface-3" />
        </div>
        <div className="text-xs">
          <span className="font-medium text-fg">max-w-page</span>
          <span className="text-fg-3"> · 1680px. Lists run its full width.</span>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex w-full justify-center rounded-lg border border-dashed border-line px-3 py-2">
          <div className="flex h-12 w-[61%] flex-col justify-center gap-1.5 rounded-lg border border-line bg-surface-card px-3">
            <div className="h-2 w-2/3 rounded-full bg-surface-3" />
            <div className="h-2 w-1/2 rounded-full bg-surface-3" />
          </div>
        </div>
        <div className="text-xs">
          <span className="font-medium text-fg">max-w-record mx-auto</span>
          <span className="text-fg-3"> · 1024px. A centered column for record and form pages.</span>
        </div>
      </div>
    </div>
  );
}

function Layers() {
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-surface-2 text-xs font-medium text-fg-2">
          <tr>
            <th scope="col" className="px-3 py-2">Class</th>
            <th scope="col" className="px-3 py-2">Value</th>
            <th scope="col" className="px-3 py-2">Used by</th>
          </tr>
        </thead>
        <tbody>
          {LAYERS.map((l) => (
            <tr key={l.cls} className="border-t border-line">
              <td className={`px-3 py-2 ${MONO}`}>{l.cls}</td>
              <td className="px-3 py-2 tabular-nums text-fg-2">{l.value}</td>
              <td className="px-3 py-2 text-fg-2">{l.use}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const spacingLayoutEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Control heights, desk to floor",
      render: () => <Controls />,
      wide: true,
      code: `<input className="h-control-sm" />                  /* inside a table */
<button className="h-control">Save</button>         /* desk */
<Button size="floor">Weigh</Button>                 /* 48px, 16px text, 20px icons */
<Button size="floor-lg">Confirm move</Button>       /* 56px */`,
    },
    {
      title: "Gaps",
      render: () => <Gaps />,
      code: `/* gap between siblings, never margins */
<div className="flex items-center gap-2">
  <Button>Cancel</Button>
  <Button variant="primary">Save</Button>
</div>`,
    },
    {
      title: "Widths",
      render: () => <Widths />,
      code: `<aside className="w-sidebar">…</aside>
<aside className="w-rail">…</aside>
<main className="mx-auto max-w-page px-8">…</main>`,
    },
    {
      title: "Page widths",
      render: () => <PageWidths />,
      wide: true,
      code: `<main className="mx-auto w-full max-w-page">…list…</main>
<div className="mx-auto w-full max-w-record">…record or form…</div>`,
    },
    {
      title: "Layers",
      render: () => <Layers />,
      code: `<thead className="sticky top-0 z-sticky">…</thead>
<PopoverContent className="z-dropdown" />
<DialogContent className="z-dialog" />`,
    },
  ],
};
