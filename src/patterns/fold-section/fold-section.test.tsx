import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FoldSection } from "./fold-section";

describe("FoldSection", () => {
  it("is a white card with an arrow, an 18px title and a gray summary", () => {
    render(
      <FoldSection data-testid="f" title="Lines" summary="3 lines · 26,650 lbs" actions={<button type="button">Add line</button>}>
        <p>SL-62</p>
      </FoldSection>,
    );
    expect(screen.getByTestId("f")).toHaveClass("rounded-lg", "border-line", "bg-surface-card", "shadow-ls-1");
    const toggle = screen.getByRole("button", { name: /Lines/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Lines")).toHaveClass("text-lg", "font-semibold");
    expect(screen.getByText("3 lines · 26,650 lbs")).toHaveClass("text-sm", "text-fg-3");
    expect(screen.getByText("SL-62").parentElement).toHaveClass("border-t", "border-line");
    expect(screen.getByRole("button", { name: "Add line" })).toBeInTheDocument();
  });

  it("folds and unfolds; actions show only while open", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <FoldSection title="Lines" actions={<button type="button">Add line</button>} onOpenChange={onOpenChange}>
        <p>SL-62</p>
      </FoldSection>,
    );
    await user.click(screen.getByRole("button", { name: /Lines/ }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByText("SL-62")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add line" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Lines/ }).querySelector("svg")).toHaveClass("-rotate-90");
    await user.click(screen.getByRole("button", { name: /Lines/ }));
    expect(screen.getByText("SL-62")).toBeInTheDocument();
  });

  it("starts folded with defaultOpen={false}; foldable={false} has no arrow and stays open", () => {
    const { rerender } = render(
      <FoldSection title="History" defaultOpen={false}>
        <p>body</p>
      </FoldSection>,
    );
    expect(screen.queryByText("body")).not.toBeInTheDocument();
    rerender(
      <FoldSection title="History" foldable={false} open={false}>
        <p>body</p>
      </FoldSection>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "History" })).toBeInTheDocument();
  });

  it("forwards ref and lets className win", () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <FoldSection ref={ref} title="x" className="shadow-ls-2">
        y
      </FoldSection>,
    );
    expect(ref.current).toHaveClass("shadow-ls-2");
    expect(ref.current).not.toHaveClass("shadow-ls-1");
  });
});
