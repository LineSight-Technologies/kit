import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  UnsavedChangesDialog,
} from "./dialog";

function Demo(props: { size?: "sm" | "md" | "lg" | "xl"; hideClose?: boolean; className?: string }) {
  return (
    <Dialog>
      <DialogTrigger>Edit coil</DialogTrigger>
      <DialogContent size={props.size} hideClose={props.hideClose} className={props.className} data-testid="content">
        <DialogHeader>
          <DialogTitle>Edit coil M410074</DialogTitle>
        </DialogHeader>
        <DialogBody>Width and gauge</DialogBody>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

describe("Dialog", () => {
  it("opens from the trigger with a dialog role named by the title", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Edit coil" }));
    const dialog = await screen.findByRole("dialog", { name: "Edit coil M410074" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).not.toHaveAttribute("aria-describedby");
    expect(document.body.contains(dialog)).toBe(true);
  });

  it("applies the four widths, default md 512px", () => {
    const { unmount } = render(
      <Dialog defaultOpen>
        <DialogContent data-testid="c">
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByTestId("c")).toHaveClass("max-w-lg", "rounded-lg", "shadow-ls-3", "bg-surface");
    unmount();
    render(
      <Dialog defaultOpen>
        <DialogContent size="lg" data-testid="c">
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByTestId("c")).toHaveClass("max-w-3xl");
  });

  it.each([
    ["sm", "max-w-md"],
    ["xl", "max-w-5xl"],
  ] as const)("size %s is %s", (size, cls) => {
    render(
      <Dialog defaultOpen>
        <DialogContent size={size} data-testid="c">
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByTestId("c")).toHaveClass(cls);
  });

  it("blurs and dims the page behind", () => {
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    const overlay = document.querySelector(".bg-ember\\/40");
    expect(overlay).toHaveClass("backdrop-blur-[4px]", "motion-safe:data-[state=closed]:animate-ls-fade-out");
    expect(screen.getByRole("dialog")).toHaveClass("motion-safe:data-[state=closed]:animate-ls-scale-out");
  });

  it("a click on the dimmed page does not close it", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Edit coil" }));
    await screen.findByRole("dialog");
    await user.click(document.querySelector(".bg-ember\\/40")!);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("title uses the heading font at 18px; floor one size up", () => {
    const { unmount } = render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Edit coil</DialogTitle>
          <DialogDescription>0.0598 × 48" HDG</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("heading", { name: "Edit coil" })).toHaveClass("font-display", "text-lg", "font-semibold");
    expect(screen.getByText('0.0598 × 48" HDG')).toHaveClass("text-sm", "text-fg-2");
    unmount();
    render(
      <Dialog defaultOpen>
        <DialogContent floor>
          <DialogTitle>Complete</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("heading", { name: "Complete" })).toHaveClass("text-2xl");
    expect(screen.getByRole("button", { name: "Close" })).toHaveClass("size-11");
  });

  it("renders a Close control unless hideClose", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Edit coil" }));
    await user.click(await screen.findByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    unmount();
    render(
      <Dialog defaultOpen>
        <DialogContent hideClose>
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });

  it("closes on Escape and via DialogClose", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Edit coil" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Edit coil" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("className wins and ref forwards", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Dialog defaultOpen>
        <DialogContent ref={ref} className="max-w-xs" data-testid="c">
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(ref.current).toBe(screen.getByTestId("c"));
    expect(ref.current).toHaveClass("max-w-xs");
    expect(ref.current).not.toHaveClass("max-w-lg");
  });

  it("sections: header padding, a scrolling body, the footer row with no band", () => {
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader data-testid="h">
            <DialogTitle>T</DialogTitle>
          </DialogHeader>
          <DialogBody data-testid="b">B</DialogBody>
          <DialogFooter data-testid="f" start={<span>Still needed: Heat</span>}>
            F
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByTestId("h")).toHaveClass("sm:px-6", "sm:pt-6", "pb-3", "pr-12");
    expect(screen.getByTestId("b")).toHaveClass("flex-1", "min-h-0", "overflow-y-auto");
    const footer = screen.getByTestId("f");
    expect(footer).toHaveClass("sm:justify-end", "flex-col-reverse");
    expect(footer).not.toHaveClass("bg-surface-2");
    expect(footer).toHaveAttribute("data-dialog-footer");
    expect(screen.getByText("Still needed: Heat").parentElement).toHaveClass("sm:mr-auto");
  });
});

function Dirty(props: { onSave?: () => void }) {
  const [open, setOpen] = React.useState(true);
  return (
    <>
      <span data-testid="state">{open ? "open" : "closed"}</span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dirty onSave={props.onSave} saveLabel="Save bill">
          <DialogTitle>Edit bill</DialogTitle>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

describe("Dialog with unsaved changes", () => {
  it("Escape asks Save your changes?; Keep editing stays", async () => {
    const user = userEvent.setup();
    render(<Dirty />);
    await user.keyboard("{Escape}");
    expect(await screen.findByRole("alertdialog", { name: "Save your changes?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep editing" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("Cancel asks first; Discard changes closes", async () => {
    const user = userEvent.setup();
    render(<Dirty />);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    await user.click(await screen.findByRole("button", { name: "Discard changes" }));
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
  });

  it("the X asks first; the black button is named like the pop-up's Save", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<Dirty onSave={onSave} />);
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.click(await screen.findByRole("button", { name: "Save bill" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("UnsavedChangesDialog leaves out Save without onSave", () => {
    render(<UnsavedChangesDialog open onOpenChange={() => {}} onDiscard={() => {}} />);
    expect(screen.getByText(/Closing it now will lose those changes/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discard changes" })).toHaveClass("text-danger");
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
  });
});
