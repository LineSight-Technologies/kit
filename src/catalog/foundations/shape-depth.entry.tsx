import { Bell, Check, Inbox, Scan } from "lucide-react";
import { MANIFEST } from "../manifest";
import type { KitEntry } from "../types";

const meta = MANIFEST.find((m) => m.id === "shape-depth")!;

/** Four corners (Dec 20 picks). rounded-xl is a legacy alias for 8px and never written in kit code. */
const RADII = [
  { cls: "rounded-sm", px: "4px", use: "Tags, checkboxes" },
  { cls: "rounded-md", px: "6px", use: "Buttons, text boxes" },
  { cls: "rounded-lg", px: "8px", use: "Every box, pop-up, menu and header band" },
  { cls: "rounded-full", px: "round", use: "Counts and dots" },
];

/** Three depths, copied from the ERP; all three turn darker in dark mode. */
const DEPTHS = [
  { cls: "shadow-ls-1", name: "Faint", use: "Boxes and buttons" },
  { cls: "shadow-ls-2", name: "Lifted", use: "Menus and popovers" },
  { cls: "shadow-ls-3", name: "Deep", use: "Pop-ups" },
];

const ICONS = [
  { cls: "size-3.5", px: "14px", use: "Beside small text", Icon: Check },
  { cls: "size-4", px: "16px", use: "Standard", Icon: Bell },
  { cls: "size-5", px: "20px", use: "Floor buttons", Icon: Scan },
  { cls: "size-6", px: "24px", use: "Scanner buttons, above an empty list", Icon: Inbox },
];

function Radii() {
  return (
    <div className="flex flex-wrap gap-8">
      {RADII.map((r) => (
        <div key={r.cls} className="flex w-36 flex-col items-start gap-2">
          <div className={`size-16 border border-line-strong bg-surface-3 ${r.cls}`} />
          <div className="flex flex-col text-xs">
            <span className="font-medium text-fg">{r.cls}</span>
            <span className="text-fg-3">
              {r.px}. {r.use}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Depths() {
  return (
    <div className="flex flex-wrap gap-10 bg-surface p-6">
      {DEPTHS.map((s) => (
        <div key={s.cls} className="flex flex-col items-start gap-3">
          <div className={`h-20 w-36 rounded-lg border border-line bg-surface-card ${s.cls}`} />
          <div className="flex flex-col text-xs">
            <span className="font-medium text-fg">
              {s.cls} · {s.name}
            </span>
            <span className="text-fg-3">{s.use}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Icons() {
  return (
    <div className="flex flex-wrap items-end gap-10">
      {ICONS.map(({ cls, px, use, Icon }) => (
        <div key={cls} className="flex w-32 flex-col items-start gap-2">
          <Icon className={`${cls} text-fg`} aria-hidden="true" />
          <div className="flex flex-col text-xs">
            <span className="font-medium text-fg">
              {cls} · {px}
            </span>
            <span className="text-fg-3">{use}</span>
          </div>
        </div>
      ))}
      <p className="w-full text-xs text-fg-3">Lucide, the standard 2px line. An icon takes the color of the words beside it.</p>
    </div>
  );
}

function Pairings() {
  return (
    <div className="flex flex-wrap items-start gap-6 bg-surface p-6">
      <button type="button" className="inline-flex h-control items-center rounded-md bg-accent px-4 text-sm font-semibold text-accent-fg shadow-ls-1">
        Save
      </button>
      <span className="inline-flex h-control w-44 items-center rounded-md border border-line-strong bg-surface-card px-3 text-sm text-fg-3">Customer PO</span>
      <span className="inline-flex items-center rounded-sm border border-toll-line bg-toll-soft px-1.5 py-0.5 text-2xs font-medium text-toll">TOLL</span>
      <div className="w-60 rounded-lg border border-line bg-surface-card p-4 shadow-ls-1">
        <div className="text-sm font-semibold text-fg">Box: rounded-lg, shadow-ls-1</div>
        <div className="mt-1 text-xs text-fg-3">Hairline border plus the faint depth.</div>
      </div>
      <div className="w-48 rounded-lg border border-line bg-surface-card p-1 shadow-ls-2">
        <div className="rounded-md px-2 py-1.5 text-sm text-fg hover:bg-surface-3">Open full page</div>
        <div className="rounded-md px-2 py-1.5 text-sm text-fg hover:bg-surface-3">Print</div>
      </div>
      <div className="w-72 rounded-lg border border-line bg-surface-card p-5 shadow-ls-3">
        <div className="text-lg font-semibold text-fg">SO 10234</div>
        <div className="mt-1 text-sm text-fg-2">Pop-up: rounded-lg, shadow-ls-3.</div>
      </div>
    </div>
  );
}

export const shapeDepthEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Four corners",
      render: () => <Radii />,
      wide: true,
      code: `<span className="rounded-sm">TOLL</span>
<button className="rounded-md">Save</button>
<div className="rounded-lg border border-line bg-surface-card">box, pop-up, menu, header band</div>
<span className="rounded-full">3</span>`,
    },
    {
      title: "Three depths",
      render: () => <Depths />,
      wide: true,
      code: `<div className="rounded-lg border border-line bg-surface-card shadow-ls-1">box</div>
<div className="rounded-lg border border-line bg-surface-card shadow-ls-2">menu</div>
<div className="rounded-lg bg-surface-card shadow-ls-3">pop-up</div>`,
    },
    {
      title: "Four icon sizes",
      render: () => <Icons />,
      wide: true,
      code: `<Check className="size-3.5" />  <Bell className="size-4" />  <Scan className="size-5" />  <Inbox className="size-6" />`,
    },
    {
      title: "Together",
      render: () => <Pairings />,
      wide: true,
    },
  ],
};
