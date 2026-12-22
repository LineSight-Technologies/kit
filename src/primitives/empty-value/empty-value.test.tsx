import * as React from "react";
import { render, screen } from "@testing-library/react";
import { EmptyValue, OrEmpty } from "./empty-value";

describe("EmptyValue", () => {
  it("draws a long dash in the medium gray, with words for a screen reader", () => {
    const { container } = render(<EmptyValue data-testid="e" />);
    const el = screen.getByTestId("e");
    expect(el).toHaveClass("text-fg-3");
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe("—");
    expect(screen.getByText("No value")).toHaveClass("sr-only");
  });

  it("takes a label, forwards its ref and lets className win", () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<EmptyValue ref={ref} label="No ship date" className="text-xs" />);
    expect(ref.current?.tagName).toBe("SPAN");
    expect(ref.current).toHaveClass("text-xs", "text-fg-3");
    expect(screen.getByText("No ship date")).toBeInTheDocument();
  });
});

describe("OrEmpty", () => {
  it("draws the value when there is one", () => {
    render(<OrEmpty value="$1,234.56" />);
    expect(screen.getByText("$1,234.56")).toBeInTheDocument();
  });

  it.each([null, undefined, "", "—"])("draws the dash for %j", (value) => {
    render(<OrEmpty value={value} />);
    expect(screen.getByText("No value")).toBeInTheDocument();
  });

  it("keeps a zero", () => {
    render(<OrEmpty value={0} />);
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});
