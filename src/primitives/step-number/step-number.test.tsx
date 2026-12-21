import * as React from "react";
import { render, screen } from "@testing-library/react";
import { StepNumber } from "./step-number";

describe("StepNumber", () => {
  it("is a 24px black circle with a white number", () => {
    render(<StepNumber>1</StepNumber>);
    expect(screen.getByText("1")).toHaveClass("size-6", "rounded-full", "bg-accent", "text-accent-fg", "font-display", "text-xs", "font-semibold");
  });

  it("forwards ref and className", () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(
      <StepNumber ref={ref} className="ml-2">
        2
      </StepNumber>,
    );
    expect(ref.current).toHaveClass("ml-2");
  });
});
