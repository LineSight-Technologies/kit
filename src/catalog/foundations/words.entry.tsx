"use client";

import * as React from "react";
import { MANIFEST } from "../manifest";
import type { KitEntry } from "../types";
import { defaultKitLabels, KitLabelsProvider, type KitLabels } from "../../lib/labels";
import { ShowAllButton } from "../../primitives/count/count";
import { Pagination } from "../../primitives/pagination/pagination";
import { DayStepper } from "../../primitives/day-stepper/day-stepper";
import { ErrorState } from "../../patterns/empty-state/empty-state";
import { BulkBar, ExportButton } from "../../patterns/toolbar/toolbar";
import { Button } from "../../primitives/button/button";

const meta = MANIFEST.find((m) => m.id === "words")!;

/** Made-up values to show what each word that takes a value says. */
const SAMPLES: Partial<Record<keyof KitLabels, unknown[]>> = {
  removeNamed: ["Apex Fabrication"],
  copyNamed: ["Share link"],
  showAll: [14],
  unread: ["Notifications", 3],
  account: ["Dana Reyes"],
  selected: [3],
  moveColumnUp: ["Weight"],
  moveColumnDown: ["Weight"],
  filterColumn: ["Customer"],
  filterContains: ["Customer"],
  findValue: ["Customer"],
  filterContainsValue: ["HDG"],
  filterSince: ["Dec 1, 2026"],
  filterThrough: ["Dec 31, 2026"],
  rowCount: [12, 1240],
  pageRange: [1, 25, 240],
  perPage: [25],
  typeToConfirm: ["VOID"],
  create: ["Rack 9"],
  moreCount: [2],
  noAccess: ["Void invoices"],
  progress: [2, 5, "coils"],
  hasThisOpen: ["Dana"],
  minutes: [5],
};

function say(key: keyof KitLabels): React.ReactNode {
  const word = defaultKitLabels[key];
  if (typeof word !== "function") return word;
  const args = SAMPLES[key] ?? [];
  return (word as (...a: unknown[]) => React.ReactNode)(...args);
}

function call(key: keyof KitLabels): string {
  const word = defaultKitLabels[key];
  if (typeof word !== "function") return key;
  const args = (SAMPLES[key] ?? []).map((a) => (typeof a === "string" ? `"${a}"` : String(a)));
  return `${key}(${args.join(", ")})`;
}

function Table() {
  const keys = Object.keys(defaultKitLabels) as (keyof KitLabels)[];
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-line text-left text-label text-fg-3">
          <th className="py-2 pr-4 font-medium">Key</th>
          <th className="py-2 font-medium">English</th>
        </tr>
      </thead>
      <tbody>
        {keys.map((k) => (
          <tr key={k} className="border-b border-line last:border-b-0">
            <td className="py-1.5 pr-4 text-xs text-fg-2">{call(k)}</td>
            <td className="py-1.5 text-fg">{say(k)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A made-up Spanish set, to show the switch. An app supplies its own words. */
const SPANISH: Partial<KitLabels> = {
  exportToExcel: "Exportar a Excel",
  exporting: "Exportando…",
  showAll: (count) => `Ver los ${count}`,
  showFewer: "Ver menos",
  pagination: "Páginas",
  pageRange: (start, end, total) => `${start}–${end} de ${total}`,
  rowsPerPage: "Filas por página",
  perPage: (count) => `${count} por página`,
  previousPage: "Página anterior",
  nextPage: "Página siguiente",
  couldNotLoad: "No se pudo cargar",
  tryAgain: "Reintentar",
  selection: "Selección",
  selected: (count) => `${count} seleccionados`,
  clearSelection: "Quitar la selección",
  clear: "Quitar",
  previousDay: "Día anterior",
  nextDay: "Día siguiente",
  today: "Hoy",
  day: "Día",
};

function Spanish() {
  const [page, setPage] = React.useState(1);
  const [day, setDay] = React.useState("2026-12-21");
  return (
    <KitLabelsProvider labels={SPANISH}>
      <div className="flex w-full max-w-xl flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <ExportButton onExport={() => {}} />
          <ShowAllButton total={14} />
        </div>
        <DayStepper value={day} onChange={setDay} today="2026-12-21" />
        <Pagination page={page} pageSize={25} total={240} onPageChange={setPage} />
        <ErrorState size="inline" onRetry={() => {}} />
        <BulkBar
          count={3}
          onClear={() => {}}
          className="static"
          actions={
            <Button size="sm" variant="outline">
              Imprimir etiquetas
            </Button>
          }
        />
      </div>
    </KitLabelsProvider>
  );
}

export const wordsEntry: KitEntry = {
  ...meta,
  examples: [
    {
      title: "The same pieces with a made-up Spanish set",
      wide: true,
      render: () => <Spanish />,
      code: `import { KitLabelsProvider } from "@linesight/kit";

<KitLabelsProvider labels={{
  exportToExcel: "Exportar a Excel",
  selected: (n) => \`\${n} seleccionados\`,     // the number goes where the language puts it
  pageRange: (start, end, total) => \`\${start}–\${end} de \${total}\`,
  tryAgain: "Reintentar",
}}>
  <App />
</KitLabelsProvider>

// A prop that takes words still wins: <ExportButton>Descargar</ExportButton>
// Outside a component: defaultKitLabels.noAccess("Void invoices")`,
    },
    {
      title: "Every word the kit draws by itself, in English",
      wide: true,
      render: () => <Table />,
    },
  ],
};
