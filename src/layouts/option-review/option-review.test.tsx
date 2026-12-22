import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OptionList, OptionReview, OptionSummary, OptionTableRow, ReviewBody, ReviewPage, type ReviewOption } from "./option-review";

const offer: ReviewOption = {
  id: "lot-2",
  cells: [
    { value: "Second mill", detail: "Lot 2" },
    { value: "304" },
    { value: "2,500 lbs" },
    { value: "Jan 12" },
    { value: "$1,200", detail: "Landed" },
  ],
};
const common = {
  title: "Supplier offers",
  label: "Select lot",
  columns: ["Supplier", "Grade", "Available", "ETA", "Cost"] as const,
  rows: [offer],
};

describe("Option review", () => {
  it("orders the host sections and preserves a real zero, one radio change and independent actions", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const refresh = vi.fn();
    render(
      <ReviewPage heading={<h1>Review purchase</h1>}>
        <ReviewBody>
          <OptionReview
            summary={<OptionSummary variant="requirement" title="Line 1" facts={[{ label: "Covered", value: 0 }]} />}
            notices={<p role="alert">Late pickup</p>}
            options={<OptionList {...common} mode="single" name="supplier" onSelect={change}
              action={<button onClick={refresh}>Refresh</button>} footer={<button>Review PO</button>} />}
            followUp={<p>Supplier reply</p>}
          />
        </ReviewBody>
      </ReviewPage>,
    );
    const group = screen.getByRole("group", { name: "Select lot" });
    expect(screen.getByText("0")).toBeVisible();
    expect(screen.getByRole("alert").compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(group.compareDocumentPosition(screen.getByText("Supplier reply")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Refresh" }));
    expect(refresh).toHaveBeenCalledOnce();
    expect(change).not.toHaveBeenCalled();
    await user.click(within(group).getByText("Lot 2"));
    expect(change).toHaveBeenCalledExactlyOnceWith("lot-2");
    expect(within(group).queryByRole("button")).toBeNull();
  });

  it("keeps the alternative available with no stock and preserves managed edits without introducing radios", () => {
    const { rerender } = render(<OptionList {...common} mode="single" name="lot" onSelect={vi.fn()}
      rows={[]} empty="No matches" alternative={<button>Request quotes</button>} />);
    expect(screen.getByRole("group")).toHaveTextContent("No matches");
    expect(screen.getByRole("button", { name: "Request quotes" })).toBeVisible();
    rerender(<OptionList {...common} mode="managed" marker={() => "✓"} editor={(id) => <input aria-label={id} />} />);
    expect(screen.getByRole("listitem")).toHaveTextContent("Second mill");
    expect(screen.getByRole("textbox", { name: "lot-2" })).toBeVisible();
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("separates row actions, native selection and locked rows", async () => {
    const user = userEvent.setup();
    const select = vi.fn();
    const explain = vi.fn();
    render(
      <OptionList mode="table" id="offers" title="Quotes" showHeadings={false}
        columns={[{ label: "Select", hidden: true }, { label: "Carrier" }, { label: "Actions" }]}>
        <OptionTableRow heading="Summit" onSelect={select}
          control={<input type="checkbox" aria-label="Summit" onChange={select} />}>
          <td><button onClick={explain}>Rate details</button></td>
        </OptionTableRow>
        <OptionTableRow heading="Closed" control={<input type="checkbox" aria-label="Closed" disabled />}>
          <td>Unavailable</td>
        </OptionTableRow>
      </OptionList>,
    );
    expect(screen.getByRole("table", { name: "Quotes" })).toBeVisible();
    await user.click(screen.getByText("Rate details"));
    await user.click(screen.getByText("Closed"));
    expect(explain).toHaveBeenCalledOnce();
    expect(select).not.toHaveBeenCalled();
    await user.click(screen.getByRole("checkbox", { name: "Summit" }));
    expect(select).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("rowheader", { name: "Summit" }));
    expect(select).toHaveBeenCalledTimes(2);
  });
});
