import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { CopyButton } from "./copy-button";

describe("CopyButton", () => {
  let writeText: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  });

  it("is a 36px white bordered square named by its label", () => {
    render(<CopyButton value="https://example.com/q/10234" label="Copy share link" />);
    const btn = screen.getByRole("button", { name: "Copy share link" });
    expect(btn).toHaveClass("size-9", "border-line-strong", "bg-surface-card");
  });

  it("copies the value, then shows a check for two seconds", async () => {
    vi.useFakeTimers();
    const onCopy = vi.fn();
    render(<CopyButton value="SO 10234" label="Copy order number" onCopy={onCopy} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });
    expect(writeText).toHaveBeenCalledWith("SO 10234");
    expect(onCopy).toHaveBeenCalledWith("SO 10234");
    expect(screen.getByRole("button", { name: "Copied" })).toHaveAttribute("data-copied");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole("button", { name: "Copy order number" })).not.toHaveAttribute("data-copied");
    vi.useRealTimers();
  });

  it("floor size is 48px and the ref forwards", () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<CopyButton ref={ref} value="x" size="floor" />);
    expect(ref.current).toHaveClass("size-12");
    expect(ref.current).not.toHaveClass("size-11");
  });
});
