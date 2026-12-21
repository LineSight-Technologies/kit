import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Field } from "../field/field";
import { Segmented, SegmentedItem } from "./segmented";

const options = [
  { value: "flat", label: "Flat rate" },
  { value: "cwt", label: "Per 100 lbs" },
  { value: "lb", label: "Per pound" },
];

describe("Segmented", () => {
  it("one bordered strip; the chosen segment is black", () => {
    render(<Segmented aria-label="Freight rate" options={options} defaultValue="cwt" />);
    const group = screen.getByRole("radiogroup", { name: "Freight rate" });
    expect(group).toHaveClass("rounded-md", "border-line", "bg-surface-card", "h-control-sm");
    const chosen = screen.getByRole("radio", { name: "Per 100 lbs" });
    expect(chosen).toHaveAttribute("data-state", "checked");
    expect(chosen).toHaveClass("data-[state=checked]:bg-accent", "data-[state=checked]:text-accent-fg", "text-xs");
  });

  it("click and arrow keys change the choice", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Segmented aria-label="r" options={options} defaultValue="flat" onValueChange={onValueChange} />);
    await user.click(screen.getByRole("radio", { name: "Per pound" }));
    expect(onValueChange).toHaveBeenLastCalledWith("lb");
    screen.getByRole("radio", { name: "Per pound" }).focus();
    // Radix moves focus in a setTimeout and selects on focus only while the arrow key is still down.
    await user.keyboard("{ArrowRight>}");
    await waitFor(() => expect(screen.getByRole("radio", { name: "Flat rate" })).toHaveAttribute("data-state", "checked"));
    await user.keyboard("{/ArrowRight}");
  });

  it.each([
    ["md", "h-control", "text-sm"],
    ["floor", "h-control-floor", "text-base"],
    ["floor-lg", "h-control-floor-lg", "text-base"],
  ] as const)("size %s", (size, height, text) => {
    render(<Segmented aria-label="r" size={size} options={options} />);
    expect(screen.getByRole("radiogroup")).toHaveClass(height);
    expect(screen.getAllByRole("radio")[0]).toHaveClass(text);
  });

  it("stretch fills the width; children work; className and ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Segmented ref={ref} aria-label="Goes to" stretch className="mt-2">
        <SegmentedItem value="po">PO line</SegmentedItem>
        <SegmentedItem value="toll" disabled>
          Toll
        </SegmentedItem>
      </Segmented>,
    );
    expect(ref.current).toBe(screen.getByRole("radiogroup"));
    expect(ref.current).toHaveClass("w-full", "mt-2");
    expect(screen.getByRole("radio", { name: "PO line" })).toHaveClass("flex-1");
    expect(screen.getByRole("radio", { name: "Toll" })).toBeDisabled();
  });

  it("takes its name from a Field and goes floor-sized in a floor Field", () => {
    render(
      <Field label="Recoiler" size="floor">
        <Segmented options={options} />
      </Field>,
    );
    expect(screen.getByRole("radiogroup", { name: "Recoiler" })).toHaveClass("h-control-floor");
  });
});
