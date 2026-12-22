import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RecordDialog, RecordDialogFacts } from "./record-dialog";

function Demo(props: Partial<React.ComponentProps<typeof RecordDialog>>) {
  const [open, setOpen] = React.useState(true);
  return (
    <RecordDialog
      open={open}
      onOpenChange={setOpen}
      kind="Invoice"
      number="INV-3"
      status="Open"
      description="Apex Fabrication · Due Jan 18, 2027"
      href="/invoices/3"
      {...props}
    >
      <RecordDialogFacts
        facts={[
          { label: "Amount", value: "$18,400.00" },
          { label: "Terms", value: "Net 30" },
        ]}
      />
    </RecordDialog>
  );
}

describe("RecordDialog", () => {
  it("is a 768px pop-up named by the record number, with kind, status and facts", () => {
    render(<Demo />);
    const dialog = screen.getByRole("dialog", { name: "INV-3" });
    expect(dialog).toHaveClass("max-w-3xl");
    expect(screen.getByText("Invoice")).toHaveClass("text-2xs", "text-fg-3");
    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByText("Amount")).toBeInTheDocument();
    expect(screen.getByText("$18,400.00")).toBeInTheDocument();
  });

  it("has Open full page as an orange link and a new-tab icon link", () => {
    render(<Demo />);
    const full = screen.getByRole("link", { name: "Open full page" });
    expect(full).toHaveAttribute("href", "/invoices/3");
    expect(full).toHaveClass("text-link");
    const newTab = screen.getByRole("link", { name: "Open full page in a new tab" });
    expect(newTab).toHaveAttribute("target", "_blank");
  });

  it("lets a router take the Open full page click", async () => {
    const onOpenFullPage = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(<Demo onOpenFullPage={onOpenFullPage} />);
    await userEvent.click(screen.getByRole("link", { name: "Open full page" }));
    expect(onOpenFullPage).toHaveBeenCalledTimes(1);
  });

  it("shows Back only when onBack is given, and closes from the X", async () => {
    const onBack = vi.fn();
    const { unmount } = render(<Demo />);
    expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    unmount();
    render(<Demo onBack={onBack} />);
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onBack).toHaveBeenCalled();
  });

  it("renders the actions slot in the header", () => {
    render(<Demo actions={<button type="button">Actions</button>} />);
    expect(screen.getByRole("button", { name: "Actions" })).toBeInTheDocument();
  });

  it("returns keyboard focus to the opening control after Escape", async () => {
    function LinkedInvoice() {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>View invoice</button>
          <RecordDialog open={open} onOpenChange={setOpen} kind="Invoice" number="INV-3" />
        </>
      );
    }
    const user = userEvent.setup();
    render(<LinkedInvoice />);
    const opener = screen.getByRole("button", { name: "View invoice" });
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toHaveAccessibleName("INV-3");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("returns to an explicit target when the original menu item is gone", async () => {
    const target = React.createRef<HTMLButtonElement>();
    render(
      <>
        <button ref={target}>Invoice menu</button>
        <Demo returnFocus={target} />
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(target.current).toHaveFocus());
  });
});
