import { MANIFEST } from "../manifest";
import type { KitEntry } from "../types";

const meta = MANIFEST.find((m) => m.id === "typography")!;

/** Exactly eight sizes, each with one job (Dec 20 picks), plus the wide-screen page title. */
const SCALE: { cls: string; size: string; px: string; job: string; sample: string }[] = [
  { cls: "font-display text-3xl font-semibold tracking-ls-display", size: "text-3xl", px: "28 / 36", job: "Page titles", sample: "Sales orders" },
  { cls: "text-2xl font-semibold tabular-nums", size: "text-2xl", px: "24 / 32", job: "Big numbers in stat tiles", sample: "$1,284,500" },
  { cls: "text-lg font-semibold tracking-ls-tight", size: "text-lg", px: "18 / 28", job: "Section titles", sample: "Lines" },
  { cls: "text-base", size: "text-base", px: "16 / 24", job: "Floor and scanner screens, phone fields", sample: "Scan coil tag M410074" },
  { cls: "text-sm", size: "text-sm", px: "14 / 20", job: "Body, list rows, record values, fields, form field labels", sample: "Apex Fabrication · 0.0598 × 48\" HDG · 42,180 lbs" },
  { cls: "text-label font-medium text-fg-3", size: "text-label", px: "13 / 18", job: "Column headings, a record's fact labels", sample: "Ship date" },
  { cls: "text-xs text-fg-3", size: "text-xs", px: "12 / 16", job: "Notes, hints, dates, small buttons", sample: "Updated Dec 22, 6:02 AM" },
  { cls: "text-2xs font-semibold text-fg-3", size: "text-2xs", px: "11 / 16", job: "Tag words, group rows in a table", sample: "Apex Fabrication" },
];

function Scale() {
  return (
    <div className="flex w-full flex-col">
      {SCALE.map((row) => (
        <div key={row.size} className="grid grid-cols-[7rem_5rem_1fr] items-baseline gap-4 border-b border-line py-3 last:border-b-0">
          <div className="flex flex-col text-xs text-fg-3">
            <span className="font-medium text-fg-2">{row.size}</span>
            <span>{row.job}</span>
          </div>
          <div className="text-xs tabular-nums text-fg-3">{row.px}px</div>
          <div className={`min-w-0 truncate text-fg ${row.cls}`}>{row.sample}</div>
        </div>
      ))}
      <div className="grid grid-cols-[7rem_5rem_1fr] items-baseline gap-4 py-3">
        <div className="flex flex-col text-xs text-fg-3">
          <span className="font-medium text-fg-2">text-title-wide</span>
          <span>A page title on a wide screen</span>
        </div>
        <div className="text-xs tabular-nums text-fg-3">38 / 44px</div>
        <div className="min-w-0 truncate font-display text-title-wide font-semibold tracking-ls-display text-fg">Run Jobs</div>
      </div>
    </div>
  );
}

function Weights() {
  const rows = [
    { cls: "font-normal", label: "400 regular", job: "Text", sample: "Ships Tuesday on the 6 AM truck." },
    { cls: "font-medium", label: "500 medium", job: "Values and tab names", sample: "Apex Fabrication · 42,180 lbs" },
    { cls: "font-semibold", label: "600 semibold", job: "Titles, buttons, totals and tags", sample: "Total $18,240.50" },
  ];
  return (
    <div className="flex w-full flex-col gap-3 text-base text-fg">
      {rows.map((r) => (
        <div key={r.cls} className="grid grid-cols-[7rem_10rem_1fr] items-baseline gap-4">
          <span className="text-xs text-fg-3">{r.label}</span>
          <span className="text-xs text-fg-3">{r.job}</span>
          <span className={r.cls}>{r.sample}</span>
        </div>
      ))}
      <p className="text-xs text-fg-3">No bold. Anything that was bold is semibold.</p>
    </div>
  );
}

function Fonts() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface-card p-4">
        <div className="text-label font-medium text-fg-3">Lexend</div>
        <div className="font-display text-3xl font-semibold tracking-ls-display text-fg">Sales orders</div>
        <p className="text-sm text-fg-2">Page titles only. One per screen, set by PageHeader.</p>
      </div>
      <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface-card p-4">
        <div className="text-label font-medium text-fg-3">Inter Tight</div>
        <div className="text-lg font-semibold tracking-ls-tight text-fg">Lines</div>
        <p className="text-sm text-fg-2">Everything else: section titles, controls, tables, body.</p>
      </div>
    </div>
  );
}

const ROWS = [
  ["M410074", "0.0598", "48", "42,180", "$18,240.50"],
  ["M410081", "0.1196", "60", "51,900", "$22,117.00"],
  ["M409912", "0.0239", "36.5", "9,480", "$4,111.25"],
];

function Numerals() {
  return (
    <table className="w-full max-w-lg text-sm text-fg">
      <thead>
        <tr className="border-b border-line text-label text-fg-3">
          <th className="py-2 text-left font-medium">Tag</th>
          <th className="py-2 text-right font-medium">Gauge</th>
          <th className="py-2 text-right font-medium">Width</th>
          <th className="py-2 text-right font-medium">Weight</th>
          <th className="py-2 text-right font-medium">Cost</th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((r) => (
          <tr key={r[0]} className="border-b border-line last:border-b-0">
            <td className="py-2">{r[0]}</td>
            <td className="py-2 text-right tabular-nums">{r[1]}</td>
            <td className="py-2 text-right tabular-nums">{r[2]}&quot;</td>
            <td className="py-2 text-right tabular-nums">{r[3]} lbs</td>
            <td className="py-2 text-right tabular-nums">{r[4]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const typographyEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "Eight sizes, one job each",
      render: () => <Scale />,
      wide: true,
      code: `<h1 className="font-display text-3xl font-semibold tracking-ls-display">Sales orders</h1>
<h2 className="text-lg font-semibold">Lines</h2>
<th className="text-label font-medium text-fg-3">Ship date</th>
<td className="text-sm">Apex Fabrication</td>
<span className="text-xs text-fg-3">Updated Dec 22, 6:02 AM</span>`,
    },
    {
      title: "Three weights",
      render: () => <Weights />,
      wide: true,
      code: `<p>…</p>                               /* text */
<span className="font-medium">…</span>   /* values, tab names */
<span className="font-semibold">…</span> /* titles, buttons, totals, tags */`,
    },
    {
      title: "Which font where",
      render: () => <Fonts />,
      wide: true,
    },
    {
      title: "Numbers: the normal font, every digit the same width",
      render: () => <Numerals />,
      wide: true,
      code: `/* Tables and [data-numeric] get tabular figures from base.css; elsewhere add the class */
<td className="text-right tabular-nums">42,180 lbs</td>`,
    },
  ],
};
