import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Count, ShowAllButton } from "./count";

describe("Count", () => {
  it("writes how many in brackets, with commas, uncapped", () => {
    render(
      <>
        <Count count={12} />
        <Count count={1240} />
      </>,
    );
    expect(screen.getByText("(12)")).toHaveClass("tabular-nums");
    expect(screen.getByText("(12)").className).not.toMatch(/bg-/);
    expect(screen.getByText("(1,240)")).toBeInTheDocument();
  });

  it("waiting: an orange number, capped at 99+", () => {
    render(
      <>
        <Count count={3} waiting />
        <Count count={140} waiting />
      </>,
    );
    expect(screen.getByText("3")).toHaveClass("bg-attention", "text-attention-fg", "rounded-full", "text-2xs");
    expect(screen.getByText("99+")).toBeInTheDocument();
  });

  it("waiting at zero shows nothing; brackets show (0)", () => {
    const { container } = render(<Count count={0} waiting />);
    expect(container).toBeEmptyDOMElement();
    render(<Count count={0} />);
    expect(screen.getByText("(0)")).toBeInTheDocument();
  });

  it("corner pins it to an icon", () => {
    render(<Count count={5} corner aria-label="5 unread" />);
    expect(screen.getByLabelText("5 unread")).toHaveClass("absolute", "right-0.5", "top-0.5", "ring-2", "ring-surface", "bg-attention");
  });

  it("forwards ref and className", () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<Count ref={ref} count={2} className="ml-1" />);
    expect(ref.current).toHaveClass("ml-1");
  });
});

describe("ShowAllButton", () => {
  it("says how many, then Show fewer", async () => {
    function Harness() {
      const [open, setOpen] = React.useState(false);
      return <ShowAllButton total={14} expanded={open} onClick={() => setOpen((o) => !o)} />;
    }
    render(<Harness />);
    const btn = screen.getByRole("button", { name: "Show all 14" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    expect(btn).toHaveClass("text-xs", "text-fg-2");
    await userEvent.click(btn);
    expect(screen.getByRole("button", { name: "Show fewer" })).toHaveAttribute("aria-expanded", "true");
  });
});
