import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StatRow, StatTile } from "./stat";

describe("StatTile", () => {
  it("is no box: a gray label over a big number, a thin line at the left", () => {
    render(<StatTile data-testid="t" label="Open orders" value="128" />);
    const tile = screen.getByTestId("t");
    expect(tile.tagName).toBe("DIV");
    expect(tile).toHaveClass("border-l-2", "border-line", "pl-4");
    expect(tile).not.toHaveClass("rounded-lg", "bg-surface-card", "shadow-ls-1");
    const value = tile.querySelector("[data-numeric]");
    expect(value).toHaveTextContent("128");
    expect(value).toHaveClass("font-display", "text-2xl", "sm:text-3xl", "font-semibold", "tabular-nums", "leading-none");
    expect(screen.getByText("Open orders")).toHaveClass("text-label", "font-medium", "text-fg-3");
  });

  it("puts the unit beside the number, never under it", () => {
    render(<StatTile label="On hand" value="542,700" unit="lbs" />);
    const unit = screen.getByText("lbs");
    expect(unit).toHaveClass("text-sm", "text-fg-2");
    expect(unit.parentElement).toBe(document.querySelector("[data-numeric]")!.parentElement);
  });

  it("a deprecated delta sits beside the number in its tone", () => {
    const { rerender } = render(<StatTile label="Scrap rate" value="2.0%" delta={{ value: "−0.4 pt", direction: "down", tone: "success" }} />);
    let delta = document.querySelector("[data-delta]");
    expect(delta).toHaveAttribute("data-delta", "down");
    expect(delta).toHaveClass("text-success");
    expect(delta?.parentElement).toBe(document.querySelector("[data-numeric]")!.parentElement);
    rerender(<StatTile label="Open orders" value="128" delta={{ value: "0", direction: "flat", tone: "neutral" }} />);
    delta = document.querySelector("[data-delta]");
    expect(delta).toHaveClass("text-fg-2");
  });

  it("loading draws gray bars beside the same line and no text", () => {
    render(<StatTile data-testid="t" label="Shipped" value="1,204" loading className="w-40" />);
    expect(screen.queryByText("Shipped")).not.toBeInTheDocument();
    const tile = screen.getByTestId("t");
    expect(tile).toHaveAttribute("aria-busy", "true");
    expect(tile).toHaveClass("border-l-2", "w-40");
  });

  it("is a link with href, a pressable filter with onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<StatTile label="Open orders" value="128" href="/orders" />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/orders");
    expect(link).toHaveClass("hover:border-fg", "focus-visible:ring-2");
    rerender(<StatTile label="Late" value="7" onClick={onClick} pressed />);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveClass("border-fg");
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("a tone colors only the number", () => {
    render(<StatTile data-testid="t" label="Late" value="7" tone="warn" />);
    expect(document.querySelector("[data-numeric]")).toHaveClass("text-warn");
    expect(screen.getByText("Late")).toHaveClass("text-fg-3");
    expect(screen.getByTestId("t")).toHaveClass("border-line");
  });

  it("floor size: 16px label, 28px number", () => {
    render(<StatTile label="Coils to slit" value="6" size="floor" />);
    expect(screen.getByText("Coils to slit")).toHaveClass("text-base");
    expect(document.querySelector("[data-numeric]")).toHaveClass("text-3xl");
  });

  it("forwards ref and lets className win", () => {
    const ref = React.createRef<HTMLElement>();
    render(<StatTile ref={ref} label="x" value="1" className="pl-2" />);
    expect(ref.current).toHaveClass("pl-2");
    expect(ref.current).not.toHaveClass("pl-4");
  });
});

describe("StatRow", () => {
  it("derives columns from the number of tiles, clamped to 2–4", () => {
    const { rerender } = render(
      <StatRow data-testid="r">
        <StatTile label="a" value="1" />
        <StatTile label="b" value="2" />
        <StatTile label="c" value="3" />
      </StatRow>,
    );
    expect(screen.getByTestId("r")).toHaveAttribute("data-columns", "3");
    expect(screen.getByTestId("r")).toHaveClass("flex", "snap-x", "overflow-x-auto", "sm:grid", "sm:grid-cols-2", "lg:grid-cols-3");
    rerender(
      <StatRow data-testid="r">
        <StatTile label="a" value="1" />
      </StatRow>,
    );
    expect(screen.getByTestId("r")).toHaveAttribute("data-columns", "2");
    rerender(
      <StatRow data-testid="r" columns={4}>
        <StatTile label="a" value="1" />
        <StatTile label="b" value="2" />
      </StatRow>,
    );
    expect(screen.getByTestId("r")).toHaveClass("lg:grid-cols-4");
  });

  it("warns in development when more than four tiles are given", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <StatRow>
        {Array.from({ length: 5 }, (_, i) => (
          <StatTile key={i} label={`t${i}`} value={i} />
        ))}
      </StatRow>,
    );
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/limit is four/));
    warn.mockRestore();
  });
});
