import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RecordList } from "./record-list/record-list";
import { RecordDetail } from "./record-detail/record-detail";
import { RecordForm } from "./record-form/record-form";
import { recordDetailEntry } from "./record-detail/record-detail.entry";
import { recordListEntry } from "./record-list/record-list.entry";
import { recordFormEntry } from "./record-form/record-form.entry";

describe("Record layouts", () => {
  it("uses one kit header and leaves out absent regions", () => {
    const { container } = render(
      <RecordList header={{ title: "Inventory", area: "materials" }}>
        <p>SK-1</p>
      </RecordList>,
    );
    const page = container.firstElementChild!;
    expect(page.children).toHaveLength(2);
    expect(page).toHaveAttribute("data-width", "default");
    expect(screen.getByRole("heading", { name: "Inventory" }).closest("header")).toHaveAttribute("data-area", "materials");
    expect(screen.getByText("SK-1").parentElement).toBe(page);
  });

  it.each([RecordList, RecordDetail, RecordForm])("uses comfortable headers by default and accepts compact headers", (Layout) => {
    const { container, rerender } = render(<Layout header={{ title: "Record" }}>Body</Layout>);
    expect(container.querySelector("header")).toHaveAttribute("data-density", "comfortable");
    rerender(<Layout header={{ title: "Record", density: "compact" }}>Body</Layout>);
    expect(container.querySelector("header")).toHaveAttribute("data-density", "compact");
  });

  it("keeps a custom header, specialist grid and nested controls under the owner", async () => {
    const user = userEvent.setup();
    const clear = vi.fn();
    const { container } = render(
      <RecordList
        insetByHost
        header={<h1>Coils</h1>}
        notice="Held"
        summary="1 tag"
        views="Available"
        pagination="1 of 2"
        selection={<button onClick={clear}>Clear</button>}
      >
        <div role="grid">SK-1</div>
      </RecordList>,
    );
    expect(container).toHaveTextContent("CoilsHeld1 tagAvailableSK-11 of 2Clear");
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(clear).toHaveBeenCalledTimes(1);
  });

  it("keeps identity, owner fields, lines and history in reading order", () => {
    const { container } = render(
      <RecordDetail header={{ title: "SO-101" }} notice="Credit hold" summary="20,000 lb" lines="Slit" activity="Received">
        Net 30
      </RecordDetail>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-width", "record");
    expect(container).toHaveTextContent("SO-101Credit hold20,000 lbNet 30SlitReceived");
  });

  it("keeps user input across feedback and places dialog buttons outside the submit boundary", async () => {
    const submit = vi.fn();
    const user = userEvent.setup();
    const editor = (failed: boolean) => (
      <RecordForm
        header={{ title: "Edit vendor" }}
        form={{ onSubmit: submit }}
        lines="Two items"
        feedback={failed && "Check the code"}
        actions={<button type="submit">Save</button>}
        overlays={<button>Preview</button>}
      >
        <input aria-label="Code" />
      </RecordForm>
    );
    const { rerender, container } = render(editor(false));
    await user.type(screen.getByLabelText("Code"), "VN-001");
    await user.click(screen.getByText("Preview"));
    expect(submit).not.toHaveBeenCalled();
    await user.click(screen.getByText("Save"));
    rerender(editor(true));
    expect(submit).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Code")).toHaveValue("VN-001");
    expect(container.querySelectorAll("form")).toHaveLength(1);
    expect(container.querySelector("form")).toHaveTextContent("Two itemsCheck the codeSave");
  });

  it("keeps a host form intact when it already owns submission", () => {
    const { container } = render(
      <RecordForm header={null}>
        <form aria-label="Existing editor" />
      </RecordForm>,
    );
    expect(container.querySelectorAll("form")).toHaveLength(1);
  });

  it("blocks other vendors, preserves line identity, and restores the preview opener", async () => {
    const user = userEvent.setup();
    render(recordListEntry.examples[0]!.render());
    const first = screen.getByLabelText("Select PO-7101 · Line 1");
    await user.click(first);
    expect(screen.getByLabelText(/Select PO-7102 · Line 1/)).toBeDisabled();
    expect(screen.getByText(/1 line selected/)).toHaveTextContent("PO-7101 · Line 1");
    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.getByLabelText(/Select PO-7102 · Line 1/)).toBeEnabled();
    const link = screen.getByRole("link", { name: "PO-7101" });
    link.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toHaveTextContent("Lakeport Metals");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(link).toHaveFocus());
  });

  it("keeps invalid edits out of the saved record", async () => {
    const user = userEvent.setup();
    render(recordDetailEntry.examples[0]!.render());
    await user.click(screen.getByText("Edit terms"));
    const dialog = within(screen.getByRole("dialog"));
    const limit = dialog.getByLabelText(/Credit limit/);
    await user.clear(limit);
    await user.type(limit, "-50");
    await user.click(dialog.getByText("Save terms"));
    expect(dialog.getByText(/negative/)).toBeVisible();
    await user.click(dialog.getByText("Cancel"));
    expect(screen.getByText("$80,000")).toBeVisible();
  });

  it("recovers the same vendor after a failed save", async () => {
    const user = userEvent.setup();
    render(recordFormEntry.examples[0]!.render());
    await user.click(screen.getByRole("button", { name: "Add vendor" }));
    expect(screen.getByLabelText(/Name/)).toHaveFocus();
    expect(screen.getByRole("button", { name: "Add vendor" })).toBeDisabled();
    await user.type(screen.getByLabelText(/Name/), "Lakeport Metals");
    await user.type(screen.getByLabelText(/Code/), "VN-001");
    await user.click(screen.getByText("Add vendor"));
    expect(screen.getByRole("alert")).toHaveFocus();
    await user.click(screen.getByText("Retry save"));
    expect(screen.getByRole("status")).toHaveTextContent("Lakeport Metals (VN-001)");
  });
});
