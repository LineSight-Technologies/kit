import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { Stepper } from "./stepper";

function Cuts(props: Partial<React.ComponentProps<typeof Stepper>>) {
  const [n, setN] = useState(4);
  return (
    <Stepper
      aria-label="Cuts"
      value={n}
      onValueChange={setN}
      min={1}
      decrementLabel="One fewer cut"
      incrementLabel="One more cut"
      {...props}
    />
  );
}

describe("Stepper", () => {
  it("a beige pill, 36px, reading × 4", () => {
    render(<Cuts />);
    const group = screen.getByRole("group", { name: "Cuts" });
    expect(group).toHaveClass("bg-surface-2", "h-control", "rounded-md");
    expect(group).toHaveTextContent("× 4");
    expect(screen.getByText("× 4")).toHaveClass("font-semibold", "tabular-nums");
  });

  it("minus and plus change the count", async () => {
    const user = userEvent.setup();
    render(<Cuts />);
    await user.click(screen.getByRole("button", { name: "One more cut" }));
    expect(screen.getByRole("group")).toHaveTextContent("× 5");
    await user.click(screen.getByRole("button", { name: "One fewer cut" }));
    await user.click(screen.getByRole("button", { name: "One fewer cut" }));
    expect(screen.getByRole("group")).toHaveTextContent("× 3");
  });

  it("minus is off at min, plus is off at max or when canIncrement is false", () => {
    const { rerender } = render(<Stepper aria-label="c" value={1} min={1} max={1} onValueChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Decrease" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
    rerender(<Stepper aria-label="c" value={2} min={1} canIncrement={false} onValueChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Decrease" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  });

  it("format, floor size, disabled, className, ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Stepper ref={ref} aria-label="c" value={3} onValueChange={() => {}} size="floor" disabled className="ml-2" format={(n) => `${n} pcs`} />,
    );
    expect(ref.current).toBe(screen.getByRole("group"));
    expect(ref.current).toHaveClass("h-control-floor", "ml-2");
    expect(ref.current).toHaveTextContent("3 pcs");
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  });
});
