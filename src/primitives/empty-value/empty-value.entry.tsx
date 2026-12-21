import { MANIFEST } from "../../catalog/manifest";
import type { KitEntry } from "../../catalog/types";
import { formatMoney, formatWeight } from "../../lib/format";
import { EmptyValue, OrEmpty } from "./empty-value";

const meta = MANIFEST.find((m) => m.id === "empty-value")!;

const rows = [
  { customer: "Apex Fabrication", owes: 18240.5, weight: 42180 },
  { customer: "Delta Machine", owes: null, weight: 12345 },
  { customer: "Barrett Steel", owes: 3120, weight: null },
];

export const emptyValueEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "In a list column",
      render: () => (
        <table className="w-full max-w-md text-sm text-fg">
          <thead>
            <tr className="border-b border-line text-left text-label font-medium text-fg-3">
              <th className="py-2 font-medium">Customer</th>
              <th className="py-2 text-right font-medium">Owes us</th>
              <th className="py-2 text-right font-medium">On hand</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.customer} className="border-b border-line">
                <td className="py-2">{r.customer}</td>
                <td className="py-2 text-right tabular-nums">{r.owes === null ? <EmptyValue /> : formatMoney(r.owes)}</td>
                <td className="py-2 text-right tabular-nums">{r.weight === null ? <EmptyValue /> : formatWeight(r.weight)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
      code: `<td className="text-right tabular-nums">{owes == null ? <EmptyValue /> : formatMoney(owes)}</td>`,
      wide: true,
    },
    {
      title: "In a record field",
      render: () => (
        <dl className="grid w-full max-w-md grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <dt className="text-label text-fg-3">Customer PO</dt>
            <dd className="font-medium text-fg">4471-B</dd>
          </div>
          <div>
            <dt className="text-label text-fg-3">Ship date</dt>
            <dd className="font-medium">
              <OrEmpty value={null} />
            </dd>
          </div>
        </dl>
      ),
      code: `<dd><OrEmpty value={order.shipDate && formatDate(order.shipDate)} /></dd>`,
    },
  ],
  props: [
    { name: "label", type: "string", default: '"No value"', description: "What a screen reader says in place of the dash." },
    { name: "OrEmpty value", type: "ReactNode", description: "Draws the value, or EmptyValue when it is null, undefined, an empty string or the EMPTY dash. Zero is a value." },
    { name: "EMPTY", type: '"—"', description: "The dash as text, from lib/format, for strings (a title, a CSV)." },
  ],
};
