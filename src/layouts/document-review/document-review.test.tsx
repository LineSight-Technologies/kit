import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DocumentActions, DocumentComparison, DocumentFacts, DocumentLine, DocumentReview, QuoteComparison, QuoteHistoryGroup } from "./document-review";

import { ReviewIssueLabel } from "../review-section";

describe("Review notices", () => {
  it("preserves the existing label and boxes only messages", () => {
    const view = render(<ReviewIssueLabel severity="warning" />);
    expect(screen.getByText("Warning").closest("[data-tone]")).toBeNull();
    view.rerender(<ReviewIssueLabel severity="warning" inline>Over the order</ReviewIssueLabel>);
    expect(screen.getByText("Over the order").closest("[data-tone]")).toHaveAttribute("data-tone", "warn");
    view.rerender(<ReviewIssueLabel severity="error" role="alert" count={2}>Fix both lines</ReviewIssueLabel>);
    expect(screen.getByRole("alert")).toHaveAttribute("data-tone", "danger");
    expect(screen.getByRole("alert")).toHaveTextContent("Errors");
    view.rerender(<ReviewIssueLabel severity="error" count={0}>None</ReviewIssueLabel>);
    expect(view.container).toBeEmptyDOMElement();
  });
  it("allows read-only bills with additional details between comparison and actions", () => {
    const { container } = render(<DocumentReview variant="bill" title="Bill" comparison="Rates" details="Accounts"
      footer="Decide" sourceLink="Source" original="Invoice" />);
    expect(container.textContent).toContain("BillRatesAccountsDecideInvoice");
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe("Document review", () => {
  it("keeps the order of facts, warnings, lines and commands and treats zero as a value", async () => {
    const user = userEvent.setup();
    const edit = vi.fn();
    const submit = vi.fn();
    const { container } = render(
      <DocumentReview variant="order" title="Order details"
        facts={<DocumentFacts items={[["On hand", 0], ["ETA", null]]} />}
        issues={<p>Stock check unavailable</p>} linesTitle="Order lines (1)"
        lines={<DocumentLine number={1} title="P-77" facts="12.5″" action={<button onClick={edit}>Edit line</button>} />}
        footer={<DocumentActions value={{ label: "Order value", amount: "$0.00" }}>
          <button onClick={submit}>Submit</button>
        </DocumentActions>}
      />
    );
    expect(container.textContent).toMatch(/On hand0ETA—Stock check unavailableOrder lines.*P-77.*Order value\$0.00Submit/);
    await user.click(screen.getByRole("button", { name: "Edit line" }));
    expect(edit).toHaveBeenCalledTimes(1);
    expect(submit).not.toHaveBeenCalled();
  });

  it("compares the supplied values, marks discrepancies and keeps the source after the action", () => {
    const { container } = render(
      <DocumentReview variant="bill" title="Proposed credit" references="PO-1842"
        coding="Account 2100" sourceLink="View credit memo" original={<article>Original credit</article>}
        comparison={<DocumentComparison columns={["Source", "Expected", "Credit", "Difference"]} rows={[
          { label: "Weight", expected: 0, actual: 0, delta: 0, mismatch: false },
          { label: "Total", expected: 20, actual: "Missing", delta: "—", mismatch: true },
        ]} />}
        footer={<button>Review credit</button>}
      />
    );
    const table = within(screen.getByRole("table"));
    expect(table.getByRole("columnheader", { name: "Credit" })).toBeInTheDocument();
    expect(table.getByRole("row", { name: /Weight/ })).not.toHaveAttribute("data-mismatch");
    expect(table.getByRole("row", { name: /Total/ })).toHaveAttribute("data-mismatch");
    expect(container.textContent).toMatch(/Account 2100Source.*Missing—Review creditOriginal credit/);
  });
});

it("keeps quote details under the correct line as the suggested column changes", async () => {
  const user = userEvent.setup();
  const columns = { material: "Material", dimensions: "Size", weight: "Weight", price: "Price", total: "Amount" };
  const line = { id: "one", number: 1, material: "HDG", dimensions: "12″", weight: "20,000 lbs", price: "$0.55", total: "$11,000" };
  const second = { ...line, id: "two", number: 2, material: "HRPO", suggested: "$0.4080",
    issue: "Price below cost", editor: <input aria-label="Line price" />,
    evidence: { id: "cost-2", content: "Landed cost" } };
  const view = (editable: boolean) => (
    <DocumentReview variant="quote" linesLabel="Quote lines" header="Quote QT-00031"
      columns={editable ? { ...columns, suggested: "Suggested" } : columns}
      lines={editable ? [line, second] : [line, { ...second, issue: null, editor: null }]}
      footer="Quote total" />
  );
  const { rerender } = render(view(true));
  const groups = screen.getAllByRole("rowgroup");
  expect(within(groups[1]!).queryByText("Landed cost")).toBeNull();
  expect(within(groups[2]!).getByText("Landed cost")).toHaveAttribute("colspan", "6");
  expect(screen.getByText("Price below cost")).toHaveAttribute("colspan", "6");
  await user.type(screen.getByRole("textbox"), "0.55");
  rerender(view(true));
  expect(screen.getByRole("textbox")).toHaveValue("0.55");
  rerender(view(false));
  expect(screen.getAllByRole("columnheader")).toHaveLength(5);
  expect(screen.getByText("Landed cost")).toHaveAttribute("colspan", "5");
  expect(screen.queryByText("$0.4080")).toBeNull();
  expect(screen.queryByRole("textbox")).toBeNull();
});

it("keeps empty and populated sales histories beside the cost, with the owner’s price action", async () => {
  const user = userEvent.setup();
  const apply = vi.fn();
  const columns = ["Order", "Date", "Size", "Weight", "Price"] as const;
  render(<QuoteComparison costs={<section>Cost breakdown</section>} history={
    <section>
      <QuoteHistoryGroup label="This customer" columns={columns} empty="No matches"
        rows={[{ id: "a", record: "SO-1", date: "Jan 4", dimensions: "12″", weight: "500 lbs",
          price: <button onClick={apply}>$0.3950</button> }]} />
      <QuoteHistoryGroup label="Other customers" columns={columns} rows={[]} empty="No matches" />
    </section>
  } />);
  const table = screen.getByRole("table", { name: "This customer" });
  expect(within(table).getByRole("rowheader")).toHaveTextContent("SO-1");
  expect(within(table).getByText("500 lbs")).toHaveAttribute("data-label", "Weight");
  expect(screen.getByText("No matches")).toBeInTheDocument();
  await user.click(within(table).getByRole("button"));
  expect(apply).toHaveBeenCalledOnce();
});

it("uses compact spacing only when requested and keeps bill values outside disclosures", () => {
  const review = (compact?: boolean) => (
    <DocumentReview variant="bill" title="Proposed bill" original="Invoice" sourceLink="View invoice"
      coding={<DocumentFacts compact={compact} items={[["Account", "2100"], ["Receipt", "R-40"]]} />}
      comparison={<DocumentComparison compact={compact} columns={["Field","Expected","Proposed","Difference"]}
        rows={[{ label: "Total", expected: 50, actual: 60, delta: 10, mismatch: true }]} />} />
  );
  const { container, rerender } = render(review());
  expect(container.querySelector("[data-compact]")).toBeNull();
  rerender(review(true));
  expect(container.querySelectorAll("[data-compact]")).toHaveLength(2);
  expect(screen.getByText("2100").closest("details")).toBeNull();
  expect(screen.getByText("R-40")).toBeVisible();
  expect(screen.getByRole("row", { name: /Total/ })).toHaveAttribute("data-mismatch");
});
