import * as React from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColumnVisibilityMenu, DataTable, col, type DataTableColumn, type DataTableExport } from "./data-table";

interface Coil {
  id: string;
  grade: string;
  widthIn: number;
  weightLbs: number | null;
  status: string;
  receivedAt: string;
}

const coils: Coil[] = [
  { id: "C-10422", grade: "HDG G90", widthIn: 48, weightLbs: 42180, status: "available", receivedAt: "2026-03-04T10:00:00" },
  { id: "C-10423", grade: "HDG G90", widthIn: 60, weightLbs: 38900, status: "scheduled", receivedAt: "2026-03-05T10:00:00" },
  { id: "C-10431", grade: "CR", widthIn: 36, weightLbs: 21450, status: "available", receivedAt: "2026-03-06T10:00:00" },
  { id: "C-10440", grade: "HRPO", widthIn: 72, weightLbs: 51020, status: "on_hold", receivedAt: "2026-03-07T10:00:00" },
  { id: "C-10441", grade: "CR", widthIn: 24, weightLbs: 12300, status: "available", receivedAt: "2026-03-08T10:00:00" },
  { id: "C-10450", grade: "HRPO", widthIn: 54, weightLbs: 44010, status: "scheduled", receivedAt: "2026-03-09T10:00:00" },
];

const columns: DataTableColumn<Coil>[] = [
  col.text<Coil>("id", "Coil"),
  col.text<Coil>("grade", "Grade"),
  col.number<Coil>("widthIn", "Width (in)", { digits: 3 }),
  col.number<Coil>("weightLbs", "Weight (lb)", { digits: 0 }),
  col.status<Coil>("status", "Status"),
  col.date<Coil>("receivedAt", "Received"),
];

const filterColumns: DataTableColumn<Coil>[] = [
  col.text<Coil>("id", "Coil"),
  col.text<Coil>("grade", "Grade", { filter: "select" }),
  col.weight<Coil>("weightLbs", "Weight", { filter: "range", total: true }),
];

const bodyRows = (container: HTMLElement) => Array.from(container.querySelectorAll("tbody:not([data-load-more]) tr"));
const firstCellText = (container: HTMLElement) => bodyRows(container).map((r) => r.querySelector("td")?.textContent);

beforeEach(() => window.localStorage.clear());

describe("DataTable", () => {
  it("renders declared columns, formats numbers and dates, aligns numeric cells", () => {
    const { container } = render(<DataTable columns={columns} data={coils} caption="Coil inventory" getRowId={(c) => c.id} />);
    expect(screen.getByRole("table", { name: "Coil inventory" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /Width \(in\)/ })).toHaveClass("text-right", "tabular-nums");
    expect(bodyRows(container)).toHaveLength(6);
    expect(screen.getByRole("cell", { name: "48.000" })).toHaveClass("text-right", "tabular-nums");
    expect(screen.getByRole("cell", { name: "42,180" })).toBeInTheDocument();
    expect(screen.getByText("Mar 4, 2026").closest("time")).toHaveAttribute("dateTime");
    expect(screen.getAllByText("Available")[0]!.closest("[data-status]")).toHaveAttribute("data-status", "available");
  });

  it("is the list look by default: white sheet, 13px names on the band, 48px rows", () => {
    const { container } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} data-testid="dt" />);
    expect(screen.getByTestId("dt")).toHaveAttribute("data-variant", "list");
    expect(container.querySelector("table")!.parentElement).toHaveClass("rounded-lg", "bg-surface-card");
    expect(screen.getByRole("columnheader", { name: /Grade/ })).toHaveClass("text-label", "h-11");
    expect(screen.getByRole("cell", { name: "C-10422" })).toHaveClass("py-3.5");
  });

  it("empty cells show the gray dash", () => {
    render(<DataTable columns={columns} data={[{ ...coils[0]!, weightLbs: null, grade: "" }]} getRowId={(c) => c.id} />);
    const dashes = screen.getAllByText("—");
    expect(dashes).toHaveLength(2);
    expect(dashes[0]!.parentElement).toHaveClass("text-fg-3");
    expect(screen.getAllByText("No value")[0]).toHaveClass("sr-only");
  });

  it("sorts on header click, with an arrow on the sorted column only", async () => {
    const user = userEvent.setup();
    const { container } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} />);
    expect(container.querySelectorAll("[data-sort-arrow]")).toHaveLength(0);
    const header = screen.getByRole("columnheader", { name: /Width \(in\)/ });
    const button = within(header).getByRole("button");
    await user.click(button);
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(container.querySelectorAll("[data-sort-arrow]")).toHaveLength(1);
    expect(header.querySelector("[data-sort-arrow]")).not.toBeNull();
    expect(firstCellText(container)[0]).toBe("C-10441");
    await user.click(button);
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(firstCellText(container)[0]).toBe("C-10440");
    await user.click(button);
    expect(header).not.toHaveAttribute("aria-sort");
    expect(container.querySelectorAll("[data-sort-arrow]")).toHaveLength(0);
    expect(firstCellText(container)[0]).toBe("C-10422");
  });

  it("manualSorting only reports the change and leaves the order to the server", async () => {
    const user = userEvent.setup();
    const onSortingChange = vi.fn();
    const { container } = render(
      <DataTable columns={columns} data={coils} getRowId={(c) => c.id} manualSorting sorting={[]} onSortingChange={onSortingChange} />,
    );
    await user.click(within(screen.getByRole("columnheader", { name: /Grade/ })).getByRole("button"));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "grade", desc: false }]);
    expect(firstCellText(container)[0]).toBe("C-10422");
  });

  it("toolbar: Columns on a list, nothing on an inline table", () => {
    const { unmount } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} />);
    expect(screen.getByRole("button", { name: "Columns" })).toBeInTheDocument();
    unmount();
    render(<DataTable variant="inline" columns={columns} data={coils} getRowId={(c) => c.id} />);
    expect(screen.queryByRole("button", { name: "Columns" })).not.toBeInTheDocument();
  });

  it("search narrows the rows on every column", async () => {
    const user = userEvent.setup();
    const { container } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} searchable searchPlaceholder="Search coils" />);
    await user.type(screen.getByRole("searchbox", { name: "Search coils" }), "hrpo");
    expect(firstCellText(container)).toEqual(["C-10440", "C-10450"]);
  });

  it("funnel sits right of the name; ticking a value filters, shows a gray chip, and the chip removes it", async () => {
    const user = userEvent.setup();
    const { container } = render(<DataTable columns={filterColumns} data={coils} getRowId={(c) => c.id} />);
    const header = screen.getByRole("columnheader", { name: /Grade/ });
    const [sortButton, funnel] = within(header).getAllByRole("button");
    expect(sortButton).toHaveTextContent("Grade");
    expect(funnel).toHaveAccessibleName("Filter Grade");
    await user.click(funnel!);
    expect(await screen.findByText("Filter · Grade")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "CR" }));
    expect(firstCellText(container)).toEqual(["C-10431", "C-10441"]);
    expect(funnel).toHaveAttribute("data-active", "true");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Grade: CR" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Filters (1)" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove Grade" }));
    expect(bodyRows(container)).toHaveLength(6);
  });

  it("the Filters button opens the panel on the left, which edits the same filters", async () => {
    const user = userEvent.setup();
    const onColumnFiltersChange = vi.fn();
    const { container } = render(<DataTable columns={filterColumns} data={coils} getRowId={(c) => c.id} onColumnFiltersChange={onColumnFiltersChange} />);
    expect(screen.queryByRole("complementary", { name: "Filters" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Filters" }));
    const panel = screen.getByRole("complementary", { name: "Filters" });
    expect(within(panel).getByText("Grade")).toHaveClass("text-2xs", "font-semibold");
    await user.click(within(panel).getByRole("checkbox", { name: /HRPO/ }));
    expect(onColumnFiltersChange).toHaveBeenLastCalledWith({ grade: { kind: "select", values: ["HRPO"] } });
    expect(firstCellText(container)).toEqual(["C-10440", "C-10450"]);
  });

  it("totals row sums over every row the filters leave in", () => {
    render(<DataTable columns={filterColumns} data={coils} getRowId={(c) => c.id} defaultColumnFilters={{ grade: { kind: "select", values: ["CR"] } }} />);
    const foot = document.querySelector("tfoot")!;
    expect(within(foot as HTMLElement).getByText("Total")).toHaveClass("text-label");
    expect(within(foot as HTMLElement).getByText("33,750 lbs")).toBeInTheDocument();
  });

  it("Export to Excel hands over the columns and rows the person sees", async () => {
    const user = userEvent.setup();
    const onExport = vi.fn<(d: DataTableExport<Coil>) => void>();
    render(
      <DataTable
        columns={filterColumns}
        data={coils}
        getRowId={(c) => c.id}
        onExport={onExport}
        defaultColumnFilters={{ grade: { kind: "select", values: ["CR"] } }}
        columnVisibility={{ grade: false }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Export to Excel" }));
    const arg = onExport.mock.calls[0]![0];
    expect(arg.columns).toEqual([
      { id: "id", label: "Coil" },
      { id: "weightLbs", label: "Weight" },
    ]);
    expect(arg.values).toEqual([
      ["C-10431", 21450],
      ["C-10441", 12300],
    ]);
  });

  it("Columns menu: tick to hide, arrows to move, reset; the layout is remembered under storageKey", async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} storageKey="coils" />);
    await user.click(screen.getByRole("button", { name: "Columns" }));
    expect(await screen.findByText("Customize columns")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Move Coil down" }));
    expect(screen.getAllByRole("columnheader")[0]).toHaveTextContent("Grade");
    await user.click(screen.getByRole("checkbox", { name: "Grade" }));
    expect(screen.queryByRole("columnheader", { name: /Grade/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")[0]).toHaveTextContent("Coil");
    const saved = JSON.parse(window.localStorage.getItem("ls-table:coils")!);
    expect(saved.visibility).toEqual({ grade: false });
    expect(saved.order.slice(0, 2)).toEqual(["grade", "id"]);
    await user.click(screen.getByRole("button", { name: "Reset table to defaults" }));
    expect(screen.getAllByRole("columnheader")[0]).toHaveTextContent("Coil");
    expect(screen.getByRole("columnheader", { name: /Grade/ })).toBeInTheDocument();
  });

  it("selection: row checkboxes, indeterminate header, onSelectionChange with records", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = render(
      <DataTable columns={columns} data={coils} getRowId={(c) => c.id} enableRowSelection onSelectionChange={onSelectionChange} />,
    );
    const header = screen.getByRole("checkbox", { name: "Select all rows" });
    const rowBoxes = screen.getAllByRole("checkbox", { name: "Select row" });
    expect(rowBoxes).toHaveLength(6);
    await user.click(rowBoxes[2]!);
    expect(onSelectionChange).toHaveBeenLastCalledWith([coils[2]]);
    expect(header).toHaveAttribute("data-state", "indeterminate");
    expect(bodyRows(container)[2]).toHaveAttribute("data-state", "selected");
    await user.click(header);
    expect(header).toHaveAttribute("data-state", "checked");
    expect(onSelectionChange).toHaveBeenLastCalledWith(coils);
  });

  it("shift-click picks a range; a blocked row shows a faded box that says why", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={coils}
        getRowId={(c) => c.id}
        enableRowSelection
        selectionBlockedReason={(c) => (c.status === "on_hold" ? "On hold: release it first" : null)}
        onSelectionChange={onSelectionChange}
      />,
    );
    const boxes = screen.getAllByRole("checkbox", { name: "Select row" });
    expect(boxes[3]).toBeDisabled();
    expect(boxes[3]!.parentElement).toHaveAttribute("title", "On hold: release it first");
    await user.click(boxes[1]!);
    await user.keyboard("{Shift>}");
    await user.click(boxes[4]!);
    await user.keyboard("{/Shift}");
    expect(onSelectionChange.mock.lastCall![0].map((c: Coil) => c.id)).toEqual(["C-10423", "C-10431", "C-10441"]);
  });

  it("renderBulkBar shows while rows are selected and clear() resets", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={coils}
        getRowId={(c) => c.id}
        enableRowSelection
        renderBulkBar={(count, clear) => (
          <div data-testid="bulk">
            {count} selected <button onClick={clear}>Clear</button>
          </div>
        )}
      />,
    );
    expect(screen.queryByTestId("bulk")).not.toBeInTheDocument();
    await user.click(screen.getAllByRole("checkbox", { name: "Select row" })[0]!);
    expect(screen.getByTestId("bulk")).toHaveTextContent("1 selected");
    await user.click(screen.getByText("Clear"));
    expect(screen.queryByTestId("bulk")).not.toBeInTheDocument();
  });

  it("rows that open: an arrow in its own column at the left, details on a band under the row", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DataTable columns={columns} data={coils} getRowId={(c) => c.id} enableRowSelection renderExpanded={(c) => <p>Heat for {c.id}</p>} />,
    );
    const firstRow = bodyRows(container)[0] as HTMLElement;
    const cells = within(firstRow).getAllByRole("cell");
    expect(within(cells[0]!).getByRole("checkbox")).toBeInTheDocument();
    const arrow = within(cells[1]!).getByRole("button", { name: "Show details" });
    await user.click(arrow);
    expect(arrow).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Heat for C-10422").closest("tr")).toHaveAttribute("data-expanded-row");
  });

  it("onRowClick: click and Enter activate, controls inside the row do not", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const { container } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} enableRowSelection onRowClick={onRowClick} />);
    const [first, second] = bodyRows(container) as HTMLElement[];
    expect(first).toHaveAttribute("tabindex", "0");
    expect(first).toHaveClass("cursor-pointer");
    await user.click(within(first!).getByText("C-10422"));
    expect(onRowClick).toHaveBeenLastCalledWith(coils[0]);
    second!.focus();
    await user.keyboard("{Enter}");
    expect(onRowClick).toHaveBeenLastCalledWith(coils[1]);
    await user.click(within(first!).getByRole("checkbox"));
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it("rowHref wraps the first data cell in a link; col.record draws an orange underlined number", () => {
    const { container } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} enableRowSelection rowHref={(c) => `/coils/${c.id}`} />);
    const link = within(bodyRows(container)[0] as HTMLElement).getByRole("link", { name: "C-10422" });
    expect(link).toHaveAttribute("href", "/coils/C-10422");
    render(
      <DataTable
        columns={[col.record<Coil>("id", "Coil", { href: (c) => `/c/${c.id}` })]}
        data={coils.slice(0, 1)}
        getRowId={(c) => `r-${c.id}`}
      />,
    );
    expect(screen.getAllByRole("link", { name: "C-10422" }).find((a) => a.getAttribute("href") === "/c/C-10422")).toHaveClass("text-link", "underline");
  });

  it("loads more as you scroll: the first rows, a count, and Load more", async () => {
    const user = userEvent.setup();
    const { container } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} rowsPerLoad={2} />);
    expect(bodyRows(container)).toHaveLength(2);
    expect(screen.getByText("2 of 6 rows")).toHaveClass("text-xs", "text-fg-3");
    await user.click(screen.getByRole("button", { name: "Load more" }));
    expect(bodyRows(container)).toHaveLength(4);
    await user.click(screen.getByRole("button", { name: "Load more" }));
    expect(bodyRows(container)).toHaveLength(6);
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  it("server load-more: count from the total, Load more asks for the next page, three placeholder rows while it loads", async () => {
    const user = userEvent.setup();
    const onLoadMore = vi.fn();
    const { container, rerender } = render(
      <DataTable columns={columns} data={coils} getRowId={(c) => c.id} loadMore={{ hasMore: true, total: 40, onLoadMore }} />,
    );
    expect(screen.getByText("6 of 40 rows")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Load more" }));
    expect(onLoadMore).toHaveBeenCalled();
    rerender(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} loadMore={{ hasMore: true, loading: true, total: 40, onLoadMore }} />);
    expect(container.querySelector("tbody[data-load-more] td")!.children).toHaveLength(3);
  });

  it("group rows: small gray words between groups", () => {
    const { container } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} groupBy={(c) => c.grade} />);
    const groups = Array.from(container.querySelectorAll("[data-group-row] td"));
    expect(groups.map((g) => g.textContent)).toEqual(["HDG G90", "CR", "HRPO", "CR", "HRPO"]);
    const group = groups[0]!;
    expect(group).toHaveClass("text-2xs", "text-fg-3");
  });

  it("phone cards: first column bold, the second under it, the rest as label and value", () => {
    render(<DataTable columns={columns} data={coils.slice(0, 2)} getRowId={(c) => c.id} cards="always" onRowClick={() => {}} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(within(items[0]!).getByText("C-10422").closest("div")).toHaveClass("font-semibold");
    expect(within(items[0]!).getByText("Width (in)").tagName).toBe("DT");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("loading renders skeleton rows and sets aria-busy", () => {
    const { container } = render(<DataTable columns={columns} data={[]} loading data-testid="dt" />);
    expect(screen.getByTestId("dt")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector("[data-loading]")!.children).toHaveLength(8);
    expect(screen.getAllByRole("columnheader")).toHaveLength(6);
  });

  it("empty body defaults to an EmptyState and accepts a custom node", () => {
    const { unmount } = render(<DataTable columns={columns} data={[]} />);
    expect(screen.getByText("No results")).toBeInTheDocument();
    unmount();
    render(<DataTable columns={columns} data={[]} empty={<p>No coils in Bay 4</p>} />);
    expect(screen.getByText("No coils in Bay 4")).toBeInTheDocument();
  });

  it("a search that matches nothing offers to clear", async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} searchable />);
    await user.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("No rows match")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("error renders an ErrorState in the body", () => {
    const { container } = render(<DataTable columns={columns} data={coils} error={new Error("boom")} onRetry={() => {}} />);
    expect(container.querySelector("[data-error]")).toBeInTheDocument();
    expect(bodyRows(container)).toHaveLength(1);
  });

  it("pages on the client when total is omitted", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const { container } = render(
      <DataTable columns={columns} data={coils} getRowId={(c) => c.id} pagination={{ page: 1, pageSize: 2, onPageChange }} />,
    );
    expect(bodyRows(container)).toHaveLength(2);
    expect(screen.getByText("1–2 of 6")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("renders every given row when total is server-side", () => {
    const { container } = render(
      <DataTable columns={columns} data={coils} getRowId={(c) => c.id} pagination={{ page: 2, pageSize: 6, total: 1204, onPageChange: () => {} }} />,
    );
    expect(bodyRows(container)).toHaveLength(6);
    expect(screen.getByText("7–12 of 1,204")).toBeInTheDocument();
  });

  it("rowActions appends an ActionMenu column", () => {
    render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} rowActions={() => [{ label: "Edit", onSelect: () => {} }]} />);
    expect(screen.getAllByRole("button", { name: "Row actions" })).toHaveLength(6);
  });

  it("columnVisibility hides columns; ColumnVisibilityMenu toggles them", async () => {
    const user = userEvent.setup();
    const onColumnVisibilityChange = vi.fn();
    render(
      <>
        <ColumnVisibilityMenu columns={columns} columnVisibility={{ grade: false }} onColumnVisibilityChange={onColumnVisibilityChange} label="Show columns" />
        <DataTable columns={columns} data={coils} getRowId={(c) => c.id} columnVisibility={{ grade: false }} toolbar={false} />
      </>,
    );
    expect(screen.queryByRole("columnheader", { name: /Grade/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(5);
    await user.click(screen.getByRole("button", { name: "Show columns" }));
    const dialog = await screen.findByRole("dialog");
    const boxes = within(dialog).getAllByRole("checkbox");
    expect(boxes.map((b) => b.getAttribute("aria-label"))).toEqual(["Coil", "Grade", "Width (in)", "Weight (lb)", "Status", "Received"]);
    expect(boxes[1]).toHaveAttribute("data-state", "unchecked");
    await user.click(boxes[1]!);
    expect(onColumnVisibilityChange).toHaveBeenCalledWith({ grade: true });
  });

  it("compact density, floor size, pinned first column, className and ref", () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container, unmount } = render(
      <DataTable ref={ref} className="gap-0" columns={columns} data={coils} getRowId={(c) => c.id} density="compact" pinFirstColumn stickyHeader />,
    );
    expect(ref.current).toHaveClass("gap-0");
    expect(ref.current).not.toHaveClass("gap-3");
    expect(ref.current).toHaveAttribute("data-density", "compact");
    expect(screen.getByRole("cell", { name: "C-10422" })).toHaveClass("py-2", "sticky", "left-0");
    const head = screen.getByRole("columnheader", { name: /Coil/ });
    expect(head).toHaveClass("sticky", "top-0", "z-sticky");
    expect(container.querySelector("table")).toHaveClass("border-separate");
    unmount();
    render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} size="floor" />);
    expect(screen.getByRole("button", { name: "Columns" })).toHaveClass("h-control-floor-lg");
    expect(screen.getByRole("cell", { name: "C-10422" })).toHaveClass("py-4");
  });

  it("a list scrolls in its own box so the names stay at the top; maxHeight none lets the page scroll", () => {
    const { container, unmount } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} data-testid="dt" />);
    expect(container.querySelector("table")!.parentElement).toHaveClass("max-h-[var(--dt-max-h)]");
    expect(screen.getByTestId("dt").style.getPropertyValue("--dt-max-h")).toBe("calc(100vh - 8rem)");
    unmount();
    const { container: c2 } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} maxHeight="none" />);
    expect(c2.querySelector("table")!.parentElement).not.toHaveClass("max-h-[var(--dt-max-h)]");
  });
});

describe("DataTable intersection loading", () => {
  it("asks for more when the end of the list comes near", () => {
    const observers: { cb: IntersectionObserverCallback; el?: Element }[] = [];
    const original = window.IntersectionObserver;
    window.IntersectionObserver = class {
      cb: IntersectionObserverCallback;
      constructor(cb: IntersectionObserverCallback) {
        this.cb = cb;
        observers.push({ cb });
      }
      observe(el: Element) {
        observers[observers.length - 1]!.el = el;
      }
      disconnect() {}
      unobserve() {}
      takeRecords() {
        return [];
      }
    } as unknown as typeof IntersectionObserver;
    try {
      const { container } = render(<DataTable columns={columns} data={coils} getRowId={(c) => c.id} rowsPerLoad={2} />);
      expect(bodyRows(container)).toHaveLength(2);
      const last = observers[observers.length - 1]!;
      act(() => last.cb([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
      expect(bodyRows(container)).toHaveLength(4);
    } finally {
      window.IntersectionObserver = original;
    }
  });
});
