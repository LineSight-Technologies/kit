import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DocumentActions, DocumentComparison, DocumentFacts, DocumentLine, DocumentReview } from "./document-review";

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
