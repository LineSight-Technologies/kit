import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { Field } from "../field/field";
import { Slider } from "./slider";

describe("Slider", () => {
  it("a native range with the beige track and orange knob", () => {
    render(<Slider aria-label="Target margin percent" defaultValue={18} max={60} />);
    const el = screen.getByRole("slider", { name: "Target margin percent" });
    expect(el).toHaveAttribute("type", "range");
    expect(el).toHaveAttribute("max", "60");
    expect(el).toHaveValue("18");
    expect(el.className).toContain("[&::-webkit-slider-runnable-track]:bg-line");
    expect(el.className).toContain("[&::-webkit-slider-thumb]:bg-focus");
  });

  it("onValueChange gets a number; onChange still fires", () => {
    const onValueChange = vi.fn();
    const onChange = vi.fn();
    render(<Slider aria-label="m" defaultValue={10} onValueChange={onValueChange} onChange={onChange} />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "25" } });
    expect(onValueChange).toHaveBeenCalledWith(25);
    expect(onChange).toHaveBeenCalled();
  });

  it("className, ref, disabled, Field wiring", () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Field label="Target margin">
        <Slider ref={ref} disabled className="mt-3" />
      </Field>,
    );
    const el = screen.getByRole("slider", { name: "Target margin" });
    expect(ref.current).toBe(el);
    expect(el).toBeDisabled();
    expect(el).toHaveClass("mt-3");
  });
});
