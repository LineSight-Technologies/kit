import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SplitPane } from "./split-pane";

beforeEach(() => window.localStorage.clear());

describe("SplitPane", () => {
  it("puts two lists side by side with a labelled grip, half each by default", () => {
    render(<SplitPane data-testid="s" label="Resize the lists" left={<p>Orders</p>} right={<p>Coils</p>} />);
    const pane = screen.getByTestId("s");
    expect(pane).toHaveClass("grid", "md:[grid-template-columns:calc((100%-1.5rem)*var(--split,50)/100)_1.5rem_minmax(0,1fr)]");
    expect(pane.style.getPropertyValue("--split")).toBe("50");
    const grip = screen.getByRole("separator", { name: "Resize the lists" });
    expect(grip).toHaveAttribute("aria-valuenow", "50");
    expect(grip).toHaveAttribute("aria-orientation", "vertical");
    expect(screen.getByText("Orders")).toBeInTheDocument();
    expect(screen.getByText("Coils")).toBeInTheDocument();
  });

  it("moves with the keys, within 20 to 80, and remembers the split", async () => {
    const user = userEvent.setup();
    render(<SplitPane label="Resize" storageKey="ls:test-split" left="a" right="b" />);
    const grip = screen.getByRole("separator");
    grip.focus();
    await user.keyboard("{ArrowRight}");
    expect(grip).toHaveAttribute("aria-valuenow", "52");
    await user.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    expect(grip).toHaveAttribute("aria-valuenow", "42");
    await user.keyboard("{End}");
    expect(grip).toHaveAttribute("aria-valuenow", "80");
    expect(window.localStorage.getItem("ls:test-split")).toBe("80");
    await user.keyboard("{Home}");
    expect(grip).toHaveAttribute("aria-valuenow", "20");
    await user.keyboard("{Enter}");
    expect(grip).toHaveAttribute("aria-valuenow", "50");
  });

  it("double-click halves; a saved split is read back", () => {
    window.localStorage.setItem("ls:test-split", "64");
    render(<SplitPane label="Resize" storageKey="ls:test-split" left="a" right="b" />);
    const grip = screen.getByRole("separator");
    expect(grip).toHaveAttribute("aria-valuenow", "64");
    fireEvent.doubleClick(grip);
    expect(grip).toHaveAttribute("aria-valuenow", "50");
  });

  it("forwards ref and lets className win", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<SplitPane ref={ref} label="Resize" left="a" right="b" className="gap-2" defaultSplit={30} />);
    expect(ref.current).toHaveClass("gap-2");
    expect(ref.current).toHaveAttribute("data-split", "30");
  });
});
