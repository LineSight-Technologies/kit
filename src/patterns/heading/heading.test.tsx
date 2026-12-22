import * as React from "react";
import { render, screen } from "@testing-library/react";
import { Heading } from "./heading";

describe("Heading", () => {
  it("draws the four sizes on their default elements", () => {
    render(
      <>
        <Heading level="page">Sales Orders</Heading>
        <Heading level="section">Lines</Heading>
        <Heading level="card">Shipping</Heading>
        <Heading level="group">Customer</Heading>
      </>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Sales Orders" })).toHaveClass("text-2xl", "font-semibold", "font-display");
    expect(screen.getByRole("heading", { level: 2, name: "Lines" })).toHaveClass("text-lg", "font-semibold");
    expect(screen.getByRole("heading", { level: 3, name: "Shipping" })).toHaveClass("text-base", "font-semibold");
    const group = screen.getByRole("heading", { level: 4, name: "Customer" });
    expect(group).toHaveClass("text-label", "font-semibold", "text-fg-3");
    expect(group).not.toHaveClass("uppercase");
  });

  it("defaults to the section size and takes another element", () => {
    render(
      <>
        <Heading>Today</Heading>
        <Heading level="group" as="p">
          Bill to
        </Heading>
      </>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Today" })).toHaveAttribute("data-level", "section");
    expect(screen.getByText("Bill to").tagName).toBe("P");
  });

  it("forwards ref and lets className win", () => {
    const ref = React.createRef<HTMLHeadingElement>();
    render(
      <Heading ref={ref} level="card" className="text-fg-2">
        x
      </Heading>,
    );
    expect(ref.current).toHaveClass("text-fg-2", "text-base");
    expect(ref.current).not.toHaveClass("text-fg");
  });
});
