import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableCellNote,
  TableFooter,
  TableGroupRow,
  TableHead,
  TableHeader,
  TableRow,
  TableTotalCell,
  TableTotalLabel,
  type TableProps,
} from "./table";

function Demo(props: Partial<TableProps>) {
  return (
    <Table data-testid="table" {...props}>
      <TableCaption>Lines on SO 10234</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Item</TableHead>
          <TableHead numeric>Weight</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-state="selected">
          <TableCell>
            0.0598 × 48" HDG
            <TableCellNote>Line 1</TableCellNote>
          </TableCell>
          <TableCell numeric>24,180 lbs</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>0.0478 × 60" CR</TableCell>
          <TableCell numeric>8,150 lbs</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableTotalCell>
            <TableTotalLabel />
          </TableTotalCell>
          <TableTotalCell numeric>32,330 lbs</TableTotalCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

describe("Table", () => {
  it("renders header, rows, totals and an sr-only caption", () => {
    render(<Demo />);
    const table = screen.getByRole("table", { name: "Lines on SO 10234" });
    expect(table).toHaveClass("w-full", "text-sm", "border-separate");
    expect(screen.getByText("Lines on SO 10234")).toHaveClass("sr-only");
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(screen.getAllByRole("columnheader")).toHaveLength(2);
  });

  it("inline (default): no box, 12px gray names on the page, flush first and last columns", () => {
    render(<Demo />);
    const wrapper = screen.getByTestId("table").parentElement!;
    expect(wrapper).toHaveAttribute("data-variant", "inline");
    expect(wrapper).not.toHaveClass("border", "rounded-lg");
    const head = screen.getByRole("columnheader", { name: "Item" });
    expect(head).toHaveClass("text-xs", "font-medium", "border-b", "border-line", "pl-0");
    expect(head.closest("thead")).toHaveClass("text-fg-3");
    expect(screen.getByRole("cell", { name: /HDG/ })).toHaveClass("py-2.5", "border-b", "border-line");
  });

  it("list: white sheet, 13px names on the gray band, 48px rows, 20px from the edge", () => {
    render(<Demo variant="list" />);
    const wrapper = screen.getByTestId("table").parentElement!;
    expect(wrapper).toHaveClass("rounded-lg", "bg-surface-card");
    const head = screen.getByRole("columnheader", { name: "Item" });
    expect(head).toHaveClass("text-label", "h-11", "first:pl-5");
    expect(head.className).toContain("var(--ls-surface-2)");
    expect(screen.getByRole("cell", { name: /HDG/ })).toHaveClass("py-3.5", "whitespace-nowrap");
  });

  it("list inCard: no sheet and no band", () => {
    render(<Demo variant="list" inCard />);
    const wrapper = screen.getByTestId("table").parentElement!;
    expect(wrapper).not.toHaveClass("rounded-lg", "bg-surface-card");
    expect(screen.getByRole("columnheader", { name: "Item" }).className).not.toContain("var(--ls-surface-2)");
  });

  it("boxed: an outlined box with a gray band", () => {
    render(<Demo variant="boxed" />);
    expect(screen.getByTestId("table").parentElement).toHaveClass("border", "border-line", "rounded-lg");
    expect(screen.getByRole("columnheader", { name: "Item" })).toHaveClass("bg-surface-2", "py-2");
  });

  it("numbers are right-aligned and tabular", () => {
    render(<Demo />);
    expect(screen.getByRole("columnheader", { name: "Weight" })).toHaveClass("text-right", "tabular-nums");
    expect(screen.getByRole("cell", { name: "24,180 lbs" })).toHaveClass("text-right", "tabular-nums");
  });

  it("compact and floor sizes", () => {
    const { unmount } = render(<Demo density="compact" />);
    expect(screen.getByTestId("table")).toHaveAttribute("data-density", "compact");
    expect(screen.getByRole("cell", { name: /HDG/ })).toHaveClass("py-1.5");
    unmount();
    render(<Demo size="floor" />);
    expect(screen.getByTestId("table")).toHaveClass("text-base");
    expect(screen.getByRole("columnheader", { name: "Item" })).toHaveClass("text-sm");
    expect(screen.getByRole("cell", { name: /HDG/ })).toHaveClass("py-3");
  });

  it("totals row: band, 2px line above, small gray Total", () => {
    render(<Demo />);
    const label = screen.getByText("Total");
    expect(label).toHaveClass("text-label");
    expect(label.parentElement).toHaveClass("text-fg-3", "font-normal");
    const cell = screen.getByRole("cell", { name: "32,330 lbs" });
    expect(cell).toHaveClass("border-t-2", "border-b-0", "py-3", "text-right");
    expect(cell.closest("tfoot")).toHaveAttribute("data-row", "totals");
  });

  it("second line is 12px gray", () => {
    render(<Demo />);
    expect(screen.getByText("Line 1")).toHaveClass("block", "text-xs", "text-fg-3");
  });

  it("group rows: small gray words across every column", () => {
    render(
      <Table>
        <TableBody>
          <TableGroupRow colSpan={3}>Apex Fabrication</TableGroupRow>
          <TableRow>
            <TableCell>SO 10234</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const cell = screen.getByRole("cell", { name: "Apex Fabrication" });
    expect(cell).toHaveAttribute("colspan", "3");
    expect(cell).toHaveClass("text-2xs", "font-semibold", "text-fg-3");
    expect(cell.parentElement).toHaveAttribute("data-group-row");
  });

  it("a row with onClick is the button: pointer and faint orange hover", async () => {
    const onClick = vi.fn();
    render(
      <Table variant="boxed">
        <TableBody>
          <TableRow onClick={onClick}>
            <TableCell>M410074</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>M410075</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const [picker, plain] = screen.getAllByRole("row");
    expect(picker).toHaveClass("cursor-pointer");
    expect(picker!.className).toContain("var(--ls-link)_6%");
    expect(plain).not.toHaveClass("cursor-pointer");
    await userEvent.click(screen.getByText("M410074"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("selected rows take the chosen tint", () => {
    render(<Demo />);
    const [, selected, plain] = screen.getAllByRole("row");
    expect(selected).toHaveClass("data-[state=selected]:bg-accent-soft");
    expect(selected).toHaveAttribute("data-state", "selected");
    expect(plain).not.toHaveAttribute("data-state");
  });

  it("className wins, wrapper props land on the wrapper, refs forward", () => {
    const ref = React.createRef<HTMLTableElement>();
    const cellRef = React.createRef<HTMLTableCellElement>();
    const wrapperRef = React.createRef<HTMLDivElement>();
    render(
      <Table ref={ref} className="text-xs" wrapperProps={{ ref: wrapperRef, style: { maxHeight: 200 } }}>
        <TableBody>
          <TableRow>
            <TableCell ref={cellRef} className="px-6">
              x
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(ref.current).toHaveClass("text-xs");
    expect(ref.current).not.toHaveClass("text-sm");
    expect(cellRef.current).toHaveClass("px-6");
    expect(cellRef.current).not.toHaveClass("pr-3");
    expect(wrapperRef.current).toHaveStyle({ maxHeight: "200px" });
  });
});
