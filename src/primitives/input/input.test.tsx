import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Search } from "lucide-react";
import { Field } from "../field/field";
import { Input } from "./input";

describe("Input", () => {
  it("renders the picked text box: white, gray outline, 36px by default", () => {
    render(<Input placeholder="Coil ID" />);
    const el = screen.getByPlaceholderText("Coil ID");
    expect(el).toHaveClass("h-control", "rounded-md", "border-line-strong", "bg-surface-card", "md:text-sm");
  });

  it.each([
    ["sm", ["h-control-sm", "text-label"]],
    ["md", ["h-control", "text-base", "md:text-sm"]],
    ["floor", ["h-control-floor", "text-base"]],
    ["floor-lg", ["h-control-floor-lg", "text-lg"]],
  ] as const)("size %s", (size, classes) => {
    render(<Input size={size} aria-label="w" />);
    expect(screen.getByLabelText("w")).toHaveClass(...classes);
  });

  it("deprecated lg renders as the 36px desk box", () => {
    render(<Input size="lg" aria-label="w" />);
    expect(screen.getByLabelText("w")).toHaveClass("h-control");
    expect(screen.getByLabelText("w")).not.toHaveClass("h-control-lg");
  });

  it("a floor Field makes the box floor-sized", () => {
    render(
      <Field label="Weight (lbs)" size="floor">
        <Input />
      </Field>,
    );
    expect(screen.getByLabelText("Weight (lbs)")).toHaveClass("h-control-floor");
  });

  it("typing shows the orange outline and glow", () => {
    render(<Input aria-label="w" />);
    expect(screen.getByLabelText("w")).toHaveClass("focus-visible:border-focus", "focus-visible:ring-[3px]");
  });

  it("className wins and ref forwards", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} className="h-10" aria-label="w" />);
    expect(ref.current).toBe(screen.getByLabelText("w"));
    expect(ref.current).toHaveClass("h-10");
    expect(ref.current).not.toHaveClass("h-control");
  });

  it("invalid + disabled states", () => {
    render(<Input aria-label="w" aria-invalid disabled />);
    const el = screen.getByLabelText("w");
    expect(el).toHaveAttribute("aria-invalid", "true");
    expect(el).toBeDisabled();
    expect(el).toHaveClass("aria-invalid:border-danger", "disabled:opacity-50");
  });

  it("a missing required Field marks the box", () => {
    render(
      <Field label="Ship by" required missing>
        <Input type="date" />
      </Field>,
    );
    const el = screen.getByLabelText(/Ship by/);
    expect(el).toHaveAttribute("data-missing", "true");
    expect(el).toHaveClass("data-[missing=true]:border-danger", "data-[missing=true]:bg-danger-soft");
  });

  it("number type sets decimal inputMode and tabular nums; dates are tabular too", () => {
    render(
      <>
        <Input type="number" aria-label="g" />
        <Input type="date" aria-label="d" />
      </>,
    );
    expect(screen.getByLabelText("g")).toHaveAttribute("inputmode", "decimal");
    expect(screen.getByLabelText("g")).toHaveClass("tabular-nums");
    expect(screen.getByLabelText("d")).toHaveClass("tabular-nums");
  });

  it("align right puts numbers on the right (table rows); left is the default", () => {
    render(
      <>
        <Input type="number" align="right" aria-label="r" />
        <Input type="number" aria-label="l" />
      </>,
    );
    expect(screen.getByLabelText("r")).toHaveClass("text-right");
    expect(screen.getByLabelText("l")).not.toHaveClass("text-right");
  });

  it("the wheel over a focused number box lets go of focus instead of changing it", () => {
    render(<Input type="number" aria-label="n" defaultValue="12" />);
    const el = screen.getByLabelText("n");
    el.focus();
    fireEvent.wheel(el);
    expect(el).not.toHaveFocus();
  });

  it("renders slots inside the chrome and moves state onto the wrapper", () => {
    render(<Input aria-label="g" trailing="in" leading={<Search data-testid="icon" />} aria-invalid disabled />);
    const el = screen.getByLabelText("g");
    const wrapper = el.parentElement!;
    expect(wrapper).toHaveClass("border-line-strong", "h-control", "[&_svg]:size-4");
    expect(wrapper).toHaveAttribute("data-invalid", "true");
    expect(wrapper).toHaveAttribute("data-disabled", "true");
    expect(screen.getByText("in")).toBeInTheDocument();
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(el).not.toHaveClass("border-line-strong");
  });

  it("search box: the magnifier grows with the box (14 / 16 / 20px)", () => {
    render(
      <>
        <Input size="sm" aria-label="s" leading={<Search />} />
        <Input size="floor" aria-label="f" leading={<Search />} />
      </>,
    );
    expect(screen.getByLabelText("s").parentElement).toHaveClass("[&_svg]:size-3.5");
    expect(screen.getByLabelText("f").parentElement).toHaveClass("[&_svg]:size-5", "h-control-floor");
  });

  it("types", async () => {
    const user = userEvent.setup();
    render(<Input aria-label="w" />);
    await user.type(screen.getByLabelText("w"), "48.5");
    expect(screen.getByLabelText("w")).toHaveValue("48.5");
  });
});
