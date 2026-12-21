import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Dialog, DialogContent, DialogTitle } from "../dialog/dialog";
import { Sheet, SheetContent, SheetTitle } from "../sheet/sheet";
import { InlineEdit } from "./inline-edit";

function Price(props: Partial<React.ComponentProps<typeof InlineEdit>>) {
  return (
    <InlineEdit value="42.50" onCommit={() => {}} label="Price per cwt" prefix="$" suffix="/cwt" {...props}>
      $42.50
    </InlineEdit>
  );
}

describe("InlineEdit", () => {
  it("at rest: the value with a dotted underline", () => {
    render(<Price />);
    const btn = screen.getByRole("button", { name: "Price per cwt" });
    expect(btn).toHaveTextContent("$42.50");
    expect(btn).toHaveClass("underline", "decoration-dotted", "tabular-nums");
  });

  it("a click turns it into a small right-aligned box; Enter keeps the new value", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Price onCommit={onCommit} />);
    await user.click(screen.getByRole("button", { name: "Price per cwt" }));
    const box = screen.getByRole("textbox", { name: "Price per cwt" });
    expect(box).toHaveFocus();
    expect(box).toHaveClass("h-control-sm", "text-right");
    expect(screen.getByText("/cwt")).toBeInTheDocument();
    await user.clear(box);
    await user.type(box, "44.00{Enter}");
    expect(onCommit).toHaveBeenCalledWith("44.00");
    expect(screen.getByRole("button", { name: "Price per cwt" })).toBeInTheDocument();
  });

  it("Esc puts it back without committing; an unchanged value does not commit", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Price onCommit={onCommit} />);
    await user.click(screen.getByRole("button"));
    await user.type(screen.getByRole("textbox"), "9{Escape}");
    expect(onCommit).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button"));
    await user.tab();
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("validate: a bad value shows red and is dropped", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Price onCommit={onCommit} validate={(t) => Number(t) > 0} />);
    await user.click(screen.getByRole("button"));
    const box = screen.getByRole("textbox");
    await user.clear(box);
    await user.type(box, "-3");
    expect(box).toHaveAttribute("aria-invalid", "true");
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button")).toHaveTextContent("$42.50");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("retains invalid input with an explanation until corrected", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Price onCommit={onCommit} validate={(t) => Number(t) > 0} validationMessage="Use a positive price" />);
    await user.click(screen.getByRole("button"));
    const box = screen.getByRole("textbox");
    await user.clear(box);
    await user.type(box, "0{Enter}");
    expect(box).toHaveAccessibleDescription("Use a positive price");
    expect(box).toHaveValue("0");
    expect(onCommit).not.toHaveBeenCalled();
    await user.clear(box);
    await user.type(box, "45{Enter}");
    expect(onCommit).toHaveBeenCalledExactlyOnceWith("45");
  });

  it("keeps an invalid draft on blur when a message is supplied and cancels it on Escape", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Price onCommit={onCommit} validate={(t) => Number(t) > 0} validationMessage="Use a positive price" />);
    await user.click(screen.getByRole("button"));
    const box = screen.getByRole("textbox");
    await user.clear(box);
    await user.tab();
    expect(box).toHaveAccessibleDescription("Use a positive price");
    await user.click(box);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button")).toHaveTextContent("$42.50");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("className and ref on the resting button", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Price ref={ref} className="font-medium" />);
    expect(ref.current).toBe(screen.getByRole("button"));
    expect(ref.current).toHaveClass("font-medium");
  });

  it.each([
    ["pop-up", "with a validation message", "Use a positive price"],
    ["pop-up", "without one", undefined],
    ["side panel", "with a validation message", "Use a positive price"],
  ])("inside a %s, Esc cancels the edit and leaves it open (%s)", async (where, _m, validationMessage) => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const field = <Price validate={(t) => Number(t) > 0} validationMessage={validationMessage} />;
    render(
      where === "pop-up" ? (
        <Dialog open onOpenChange={onOpenChange}>
          <DialogContent>
            <DialogTitle>Edit coil</DialogTitle>
            {field}
          </DialogContent>
        </Dialog>
      ) : (
        <Sheet open onOpenChange={onOpenChange}>
          <SheetContent>
            <SheetTitle>Unscheduled work orders</SheetTitle>
            {field}
          </SheetContent>
        </Sheet>
      ),
    );
    await user.click(screen.getByRole("button", { name: "Price per cwt" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
