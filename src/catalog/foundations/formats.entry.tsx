import { MANIFEST } from "../manifest";
import type { KitEntry } from "../types";
import {
  EMPTY,
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
  formatPercent,
  formatSpec,
  formatUnitPrice,
  formatWeight,
  formatWidth,
} from "../../lib/format";
import { EmptyValue } from "../../primitives/empty-value/empty-value";

const meta = MANIFEST.find((m) => m.id === "formats")!;

// A fixed moment so the page reads the same for everyone: Dec 22, 2026, 6:02 AM in Chicago.
const AT = "2026-12-22T12:02:00Z";
const ZONE = { timeZone: "America/Chicago" };

const ROWS: { call: string; out: string; where: string }[] = [
  { call: "formatMoney(18240.5)", out: formatMoney(18240.5), where: "Records: orders, invoices, bills. Cents." },
  { call: "formatMoney(1284500, { whole: true })", out: formatMoney(1284500, { whole: true }), where: "Dashboards and stat tiles. Whole dollars." },
  { call: 'formatUnitPrice(0.4235, "lb")', out: formatUnitPrice(0.4235, "lb"), where: "A price per pound, four decimals." },
  { call: 'formatUnitPrice(42.35, "cwt")', out: formatUnitPrice(42.35, "cwt"), where: "A price per hundredweight, two decimals." },
  { call: "formatNumber(12345)", out: formatNumber(12345), where: "Every number has commas." },
  { call: "formatPercent(12.34)", out: formatPercent(12.34), where: "One decimal. Takes the percent, not a fraction." },
  { call: "formatWeight(42180)", out: formatWeight(42180), where: "Always lbs." },
  { call: 'formatDate("2026-12-22")', out: formatDate("2026-12-22"), where: "Short month, always with the year." },
  { call: "formatDateTime(at, { timeZone })", out: formatDateTime(AT, ZONE), where: "A date with a time leaves the year off." },
  { call: "formatWidth(3.6875)", out: formatWidth(3.6875), where: "Exactly as entered, straight inch mark." },
  { call: 'formatSpec({ gauge: 0.0598, width: 48, product: "HDG" })', out: formatSpec({ gauge: 0.0598, width: 48, product: "HDG" }), where: "Gauge first, no mark on the gauge." },
  { call: "formatMoney(null)", out: EMPTY, where: "No value: the long dash." },
];

function Table() {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-line text-left text-label text-fg-3">
          <th className="py-2 pr-4 font-medium">Call</th>
          <th className="py-2 pr-4 text-right font-medium">Reads</th>
          <th className="py-2 font-medium">Where</th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((r) => (
          <tr key={r.call} className="border-b border-line last:border-b-0">
            <td className="py-2 pr-4 text-xs text-fg-2">{r.call}</td>
            <td className="whitespace-nowrap py-2 pr-4 text-right font-medium tabular-nums text-fg">
              {r.out === EMPTY ? <EmptyValue /> : r.out}
            </td>
            <td className="py-2 text-fg-2">{r.where}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const formatsEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "How values are written",
      render: () => <Table />,
      wide: true,
      code: `import { formatMoney, formatDate, formatSpec, formatWeight } from "@linesight/kit";

formatMoney(18240.5)                 // "$18,240.50"  on a record
formatMoney(1284500, { whole: true }) // "$1,284,500"  on a dashboard
formatDate("2026-12-22")             // "Dec 22, 2026"
formatDateTime(shippedAt)            // "Dec 22, 6:02 AM"
formatWeight(42180)                  // "42,180 lbs"
formatSpec({ gauge: 0.0598, width: 48, product: "HDG" }) // '0.0598 × 48" HDG'`,
    },
  ],
  props: [
    { name: "formatMoney(n, { whole? })", type: "string", description: "Cents on records; whole dollars on dashboards and stat tiles." },
    { name: "formatUnitPrice(n, unit)", type: "string", description: "$0.4235/lb or $42.35/cwt." },
    { name: "formatNumber(n, digits?)", type: "string", default: "0", description: "Commas; fixed decimals." },
    { name: "formatPercent(n, digits?)", type: "string", default: "1", description: "The percent itself (12.5), one decimal." },
    { name: "formatWeight(lbs)", type: "string", description: "12,345 lbs." },
    { name: "formatDate(v, { timeZone? })", type: "string", description: "Dec 22, 2026. A plain YYYY-MM-DD is that day for everyone." },
    { name: "formatDateTime(v, { timeZone? })", type: "string", description: "Dec 22, 6:02 AM: no year. Never wraps inside the date or the time." },
    { name: "formatSpec({ gauge, width, length?, product, grade?, finish? })", type: "string", description: '0.0598 × 48" HDG. Gauge first; straight " marks; no mark on the gauge.' },
    { name: "formatWidth(in) / formatGauge(in)", type: "string", description: '48" exactly as entered / 0.0598" on its own.' },
    { name: "EMPTY", type: '"—"', description: "Every formatter returns it for null, undefined or NaN. On screen draw <EmptyValue/>." },
  ],
};
