import * as React from "react";
import { render, screen } from "@testing-library/react";
import { DeltaChip, HotTag, TollTag } from "./tag";

describe("HotTag", () => {
  it("is a filled red tag with a flame and the word HOT", () => {
    const { container } = render(<HotTag />);
    const el = screen.getByText("HOT");
    expect(el).toHaveClass("bg-danger", "text-fg-inverse", "rounded-sm", "uppercase", "font-semibold", "text-2xs");
    expect(el).not.toHaveClass("font-bold");
    expect(container.querySelector("svg")).toHaveClass("fill-current", "size-3");
  });

  it("floor size is 14px with a bigger flame", () => {
    const { container } = render(<HotTag size="floor" />);
    expect(screen.getByText("HOT")).toHaveClass("text-sm");
    expect(container.querySelector("svg")).toHaveClass("size-4");
  });

  it("forwards ref and className", () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<HotTag ref={ref} className="ml-2" />);
    expect(ref.current).toHaveClass("ml-2");
  });
});

describe("TollTag", () => {
  it("is the small plum tag", () => {
    render(<TollTag />);
    expect(screen.getByText("TOLL")).toHaveClass("bg-toll-soft", "text-toll", "ring-toll-line", "rounded-sm", "text-2xs", "font-medium");
  });

  it("takes a translated label and the floor size", () => {
    render(<TollTag label="MAQUILA" size="floor" />);
    expect(screen.getByText("MAQUILA")).toHaveClass("text-sm");
  });
});

describe("DeltaChip", () => {
  it("amber when more, with the percent in brackets", () => {
    render(<DeltaChip amount={120} percent={3.2} />);
    const el = screen.getByText("+$120.00 (+3.2%)");
    expect(el).toHaveClass("bg-warn-soft", "text-warn", "rounded-sm", "font-semibold");
    expect(el).toHaveAttribute("data-direction", "more");
  });

  it("light blue when less, with a true minus sign", () => {
    render(<DeltaChip amount={-85} percent={-7.1} />);
    const el = screen.getByText("\u2212$85.00 (\u22127.1%)");
    expect(el).toHaveClass("bg-info-soft", "text-info");
  });

  it("gray when equal; whole dollars on request", () => {
    render(<DeltaChip amount={0} whole />);
    const el = screen.getByText("$0");
    expect(el).toHaveClass("bg-neutral-soft");
    expect(el).toHaveAttribute("data-direction", "same");
  });
});
