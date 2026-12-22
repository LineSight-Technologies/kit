import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ClipboardList } from "lucide-react";
import { FoldRow } from "./fold-row";

describe("FoldRow", () => {
  it("is a native details: a white box, the arrow at the left, words, gray meta", () => {
    const { container } = render(
      <FoldRow data-testid="f" summary="Customer spec" meta="A653 · 3 notes" icon={<ClipboardList />}>
        <label>
          Min gauge <input defaultValue="0.0598" />
        </label>
      </FoldRow>,
    );
    const details = screen.getByTestId("f");
    expect(details.tagName).toBe("DETAILS");
    expect(details).toHaveClass("rounded-lg", "border-line", "bg-surface-card");
    expect(details).not.toHaveAttribute("open");
    const summary = container.querySelector("summary")!;
    expect(summary).toHaveClass("text-sm", "font-medium", "text-fg");
    // Arrow first, then the gray icon, then the words.
    const arrow = summary.firstElementChild!;
    expect(arrow.tagName.toLowerCase()).toBe("svg");
    expect(arrow).toHaveClass("size-4", "text-fg-3", "duration-150", "ease-ls-out", "-rotate-90");
    expect(summary.querySelector("[data-fold-row-icon]")).toHaveClass("text-fg-3");
    expect(screen.getByText("A653 · 3 notes")).toHaveClass("font-normal", "text-fg-3");
    // Closed, the field is still in the document (and so in its form).
    expect(screen.getByLabelText(/Min gauge/)).toHaveValue("0.0598");
  });

  it("opens from its row, turns the arrow down and says so", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container } = render(
      <FoldRow data-testid="f" summary="Material details" onOpenChange={onOpenChange}>
        <p>Restrictions</p>
      </FoldRow>,
    );
    await user.click(screen.getByText("Material details"));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true));
    expect(screen.getByTestId("f")).toHaveAttribute("open");
    expect(container.querySelector("summary svg")).not.toHaveClass("-rotate-90");
  });

  it("starts open with defaultOpen; controlled open follows the parent", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <FoldRow data-testid="f" summary="Saved buying plans" defaultOpen>
        <p>Plan 1</p>
      </FoldRow>,
    );
    expect(screen.getByTestId("f")).toHaveAttribute("open");

    const onOpenChange = vi.fn();
    rerender(
      <FoldRow key="controlled" data-testid="f" summary="Saved buying plans" open={false} onOpenChange={onOpenChange}>
        <p>Plan 1</p>
      </FoldRow>,
    );
    await user.click(screen.getByText("Saved buying plans"));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    // The parent did not open it, so it stays closed.
    expect(screen.getByTestId("f")).not.toHaveAttribute("open");
  });

  it("plain is the row alone; warn is the amber box", () => {
    const { rerender, container } = render(
      <FoldRow data-testid="f" variant="plain" summary="Monthly forecast">
        <p>Body</p>
      </FoldRow>,
    );
    expect(screen.getByTestId("f")).not.toHaveClass("border");
    expect(container.querySelector("summary")).toHaveClass("-ml-2", "w-fit");
    rerender(
      <FoldRow data-testid="f" variant="warn" summary="Offers to archive" meta="(4)">
        <p>Body</p>
      </FoldRow>,
    );
    expect(screen.getByTestId("f")).toHaveClass("border-warn-line", "bg-warn-soft");
    expect(screen.getByText("Body").parentElement).toHaveClass("border-t", "border-warn-line");
  });

  it("className, contentClassName and summaryClassName land where they say; ref forwards", () => {
    const ref = React.createRef<HTMLDetailsElement>();
    const { container } = render(
      <FoldRow ref={ref} className="mt-3" contentClassName="grid gap-4" summaryClassName="items-start" summary="Spec">
        <p>Body</p>
      </FoldRow>,
    );
    expect(ref.current).toBeInstanceOf(HTMLDetailsElement);
    expect(ref.current).toHaveClass("mt-3");
    expect(container.querySelector("summary")).toHaveClass("items-start");
    expect(screen.getByText("Body").parentElement).toHaveClass("grid", "gap-4");
  });
});
