import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Field } from "../field/field";
import { Checkbox } from "./checkbox";

describe("Checkbox", () => {
  it("renders an unchecked checkbox", () => {
    render(<Checkbox aria-label="Rush" />);
    const box = screen.getByRole("checkbox", { name: "Rush" });
    expect(box).toHaveAttribute("data-state", "unchecked");
    expect(box).toHaveClass("size-4", "rounded-sm");
  });

  it("label toggles the box and gets a generated id", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Include scrap" onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: "Include scrap" });
    expect(box.id).toBeTruthy();
    await user.click(screen.getByText("Include scrap"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(box).toHaveAttribute("data-state", "checked");
  });

  it("checked applies accent classes", () => {
    render(<Checkbox aria-label="c" checked />);
    const box = screen.getByRole("checkbox");
    expect(box).toHaveAttribute("data-state", "checked");
    expect(box).toHaveClass("data-[state=checked]:bg-accent", "data-[state=checked]:border-accent");
  });

  it("indeterminate renders a minus", () => {
    render(<Checkbox aria-label="c" indeterminate />);
    const box = screen.getByRole("checkbox");
    expect(box).toHaveAttribute("data-state", "indeterminate");
    expect(box).toHaveAttribute("aria-checked", "mixed");
    expect(box.querySelector("svg.lucide-minus")).toBeInTheDocument();
  });

  it("deprecated size sm renders the 16px box; floor is 32px", () => {
    render(
      <>
        <Checkbox aria-label="s" size="sm" />
        <Checkbox aria-label="f" size="floor" />
      </>,
    );
    expect(screen.getByRole("checkbox", { name: "s" })).toHaveClass("size-4");
    expect(screen.getByRole("checkbox", { name: "f" })).toHaveClass("size-8");
  });

  it("a near-black outline; ticked is solid black (the chosen colour)", () => {
    render(<Checkbox aria-label="c" defaultChecked />);
    expect(screen.getByRole("checkbox")).toHaveClass("border-fg", "data-[state=checked]:bg-accent", "text-accent-fg");
  });

  it("hint: the on/off setting look, a gray line under the label", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Include reserved coils" hint="Coils held for a customer can go into this plan." />);
    const box = screen.getByRole("checkbox", { name: "Include reserved coils" });
    const hint = screen.getByText("Coils held for a customer can go into this plan.");
    expect(hint).toHaveClass("text-xs", "text-fg-3");
    expect(box.getAttribute("aria-describedby")).toContain(hint.id);
    await user.click(screen.getByText("Include reserved coils"));
    expect(box).toHaveAttribute("data-state", "checked");
  });

  it("a floor Field makes the box 32px", () => {
    render(
      <Field label="Pulled" size="floor">
        <Checkbox />
      </Field>,
    );
    expect(screen.getByRole("checkbox", { name: /Pulled/ })).toHaveClass("size-8");
  });

  it("disabled, className, ref, keyboard", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    render(<Checkbox ref={ref} aria-label="c" className="size-6" />);
    const box = screen.getByRole("checkbox");
    expect(ref.current).toBe(box);
    expect(box).toHaveClass("size-6");
    expect(box).not.toHaveClass("size-4");
    box.focus();
    await user.keyboard(" ");
    expect(box).toHaveAttribute("data-state", "checked");
  });

  it("disabled", () => {
    render(<Checkbox aria-label="c" disabled label="Off" />);
    expect(screen.getByRole("checkbox")).toBeDisabled();
  });

  it("takes id and invalid from Field", () => {
    render(
      <Field label="Accept" error="Required">
        <Checkbox />
      </Field>,
    );
    const box = screen.getByRole("checkbox", { name: /Accept/ });
    expect(box).toHaveAttribute("aria-invalid", "true");
  });
});
