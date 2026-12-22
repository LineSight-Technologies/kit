import * as React from "react";
import { render, screen } from "@testing-library/react";
import { Notice, NoticeLine, ResultLine } from "./notice";

describe("Notice", () => {
  it("is a pale box with a thin border and words only, gray by default", () => {
    const { container } = render(<Notice>Mill prices were updated Dec 12.</Notice>);
    const box = container.firstElementChild!;
    expect(box).toHaveClass("border", "rounded-lg", "border-neutral-line", "bg-neutral-soft", "text-sm");
    expect(box.querySelector("svg")).toBeNull();
  });

  it.each([
    ["warn", "bg-warn-soft"],
    ["danger", "border-danger-line"],
    ["success", "border-success-line"],
    ["danger", "text-fg"],
  ] as const)("tone %s", (tone, cls) => {
    const { container } = render(<Notice tone={tone}>x</Notice>);
    expect(container.firstElementChild).toHaveClass(cls);
  });

  it("floor size writes 16px words, and an action sits at the right", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Notice ref={ref} tone="warn" size="floor" action={<button type="button">Approve</button>}>
        Credit hold: $18,400 past due.
      </Notice>,
    );
    expect(ref.current).toHaveClass("text-base");
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
  });
});

describe("NoticeLine", () => {
  it("is one amber line with a triangle", () => {
    const { container } = render(<NoticeLine>Coil M410074 is 200 lbs short.</NoticeLine>);
    expect(container.firstElementChild).toHaveClass("text-warn");
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});

describe("ResultLine", () => {
  it("is a green status line with a check", () => {
    const { container } = render(<ResultLine>Route saved</ResultLine>);
    const line = screen.getByRole("status");
    expect(line).toHaveTextContent("Route saved");
    expect(line).toHaveClass("text-success");
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("a failure is a red alert line with no icon", () => {
    const { container } = render(<ResultLine failed>Load 12 has no ship-to address.</ResultLine>);
    expect(screen.getByRole("alert")).toHaveClass("text-danger");
    expect(container.querySelector("svg")).toBeNull();
  });
});
