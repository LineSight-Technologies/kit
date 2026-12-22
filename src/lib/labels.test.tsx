import * as React from "react";
import { render, screen } from "@testing-library/react";
import { defaultKitLabels, KitLabelsProvider, useKitLabels, type KitLabels } from "./labels";
import { PageHeader } from "../patterns/page/page";
import { ErrorState } from "../patterns/empty-state/empty-state";
import { BulkBar, ExportButton, FilterChip } from "../patterns/toolbar/toolbar";
import { MobileTopBar } from "../patterns/app-shell/app-shell";
import { RowCount } from "../patterns/list/list";
import { Pagination } from "../primitives/pagination/pagination";
import { ShowAllButton } from "../primitives/count/count";
import { StillNeeded } from "../primitives/field/field";
import { CopyButton } from "../primitives/copy-button/copy-button";
import { Spinner } from "../primitives/spinner/spinner";
import { FormActions } from "../patterns/form/form";

const SPANISH: Partial<KitLabels> = {
  back: "Volver",
  couldNotLoad: "No se pudo cargar",
  tryAgain: "Reintentar",
  exportToExcel: "Exportar a Excel",
  pageRange: (start, end, total) => `${start}–${end} de ${total}`,
  previousPage: "Página anterior",
  nextPage: "Página siguiente",
  showAll: (count) => `Ver los ${count}`,
  selection: "Selección",
  selected: (count) => `${count} seleccionados`,
  clearSelection: "Quitar la selección",
  clear: "Quitar",
  stillNeeded: "Falta:",
  copy: "Copiar",
  removeNamed: (name) => `Quitar ${name}`,
  loading: "Cargando",
  openNavigation: "Abrir el menú",
  rowCount: (shown, total) => `${shown} de ${total}`,
  cancel: "Cancelar",
};

const es = (ui: React.ReactNode) => render(<KitLabelsProvider labels={SPANISH}>{ui}</KitLabelsProvider>);

describe("kit words", () => {
  it("are English with no provider", () => {
    render(
      <>
        <PageHeader title="Sales Orders" back={{ onClick: () => {} }} />
        <ErrorState onRetry={() => {}} />
        <ExportButton onExport={() => {}} />
        <ShowAllButton total={1240} />
        <BulkBar count={3} onClear={() => {}} />
        <Spinner />
      </>,
    );
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
    expect(screen.getByText("This could not load")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Export to Excel/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show all 1,240" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Selection" })).toHaveTextContent("3 selected");
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
  });

  it("follow a provider, numbers where the language puts them", () => {
    es(
      <>
        <PageHeader title="Pedidos" back={{ onClick: () => {} }} />
        <ErrorState onRetry={() => {}} />
        <ExportButton onExport={() => {}} />
        <Pagination page={2} pageSize={25} total={240} onPageChange={() => {}} />
        <ShowAllButton total={14} />
        <BulkBar count={3} onClear={() => {}} />
        <StillNeeded items={["Cliente"]} />
        <CopyButton value="abc" />
        <FilterChip label="Cliente" value="Apex Fabrication" onRemove={() => {}} />
        <Spinner />
        <MobileTopBar title="Pedidos" onBack={() => {}} />
        <RowCount shown={12} total={40} />
        <FormActions submitLabel="Guardar" onCancel={() => {}} />
      </>,
    );
    expect(screen.getAllByRole("button", { name: "Volver" })).toHaveLength(2);
    expect(screen.getByText("No se pudo cargar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Exportar a Excel/ })).toBeInTheDocument();
    expect(screen.getByText("26–50 de 240")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Página siguiente" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver los 14" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Selección" })).toHaveTextContent("3 seleccionados");
    expect(screen.getByRole("button", { name: "Quitar la selección" })).toBeInTheDocument();
    expect(screen.getByText(/Falta:/)).toHaveTextContent("Falta: Cliente");
    expect(screen.getByRole("button", { name: "Copiar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quitar Cliente" })).toBeInTheDocument();
    expect(screen.getAllByRole("status").some((s) => s.textContent?.includes("Cargando"))).toBe(true);
    expect(screen.getByRole("button", { name: "Abrir el menú" })).toBeInTheDocument();
    expect(screen.getByText("12 de 40")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeInTheDocument();
  });

  it("a prop that takes words still wins", () => {
    es(
      <>
        <ErrorState title="Los pedidos no cargaron" retryLabel="Otra vez" onRetry={() => {}} />
        <ExportButton onExport={() => {}}>Descargar</ExportButton>
        <BulkBar count={2} label="Dos rollos" onClear={() => {}} />
      </>,
    );
    expect(screen.getByText("Los pedidos no cargaron")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Otra vez" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Descargar/ })).toBeInTheDocument();
    expect(screen.getByRole("region")).toHaveTextContent("Dos rollos");
  });

  it("nested providers change only the words they name", () => {
    function Probe() {
      const l = useKitLabels();
      return (
        <span data-testid="p">
          {l.back}|{l.tryAgain}|{l.cancel}
        </span>
      );
    }
    render(
      <KitLabelsProvider labels={{ back: "Volver", tryAgain: "Reintentar" }}>
        <KitLabelsProvider labels={{ tryAgain: "Probar de nuevo" }}>
          <Probe />
        </KitLabelsProvider>
      </KitLabelsProvider>,
    );
    expect(screen.getByTestId("p")).toHaveTextContent("Volver|Probar de nuevo|Cancel");
  });

  it("English defaults write numbers with commas", () => {
    expect(defaultKitLabels.selected(1240)).toBe("1,240 selected");
    expect(defaultKitLabels.pageRange(1, 25, 1240)).toBe("1–25 of 1,240");
    expect(defaultKitLabels.rowCount(1, 1)).toBe("1 of 1 row");
    expect(defaultKitLabels.rowCount(12, 40, "coil")).toBe("12 of 40 coils");
    expect(defaultKitLabels.progress(2, 5, "coils")).toBe("2 of 5 coils");
  });
});
