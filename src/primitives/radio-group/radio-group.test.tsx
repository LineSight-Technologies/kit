import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { RadioCard, RadioCards, RadioGroup, RadioGroupItem } from "./radio-group";

describe("RadioGroup", () => {
  it("renders radios with labels and selects on click", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup onValueChange={onValueChange} aria-label="Priority">
        <RadioGroupItem value="std" label="Standard" />
        <RadioGroupItem value="rush" label="Rush" />
      </RadioGroup>,
    );
    expect(screen.getByRole("radiogroup", { name: "Priority" })).toBeInTheDocument();
    const rush = screen.getByRole("radio", { name: "Rush" });
    expect(rush).toHaveClass("rounded-full", "size-4", "data-[state=checked]:border-accent", "data-[state=checked]:border-[5px]");
    await user.click(screen.getByText("Rush"));
    expect(onValueChange).toHaveBeenCalledWith("rush");
    expect(rush).toHaveAttribute("data-state", "checked");
  });

  it("arrow keys move selection", async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup defaultValue="a" aria-label="g">
        <RadioGroupItem value="a" label="A" />
        <RadioGroupItem value="b" label="B" />
      </RadioGroup>,
    );
    screen.getByRole("radio", { name: "A" }).focus();
    // Radix moves focus in a setTimeout and selects on focus only while the arrow key is still down.
    await user.keyboard("{ArrowDown>}");
    await waitFor(() => expect(screen.getByRole("radio", { name: "B" })).toHaveAttribute("data-state", "checked"));
    await user.keyboard("{/ArrowDown}");
  });

  it("horizontal orientation, disabled item, className, ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <RadioGroup ref={ref} orientation="horizontal" className="gap-8" aria-label="g">
        <RadioGroupItem value="a" label="A" disabled />
      </RadioGroup>,
    );
    expect(ref.current).toHaveClass("flex-row", "gap-8");
    expect(ref.current).not.toHaveClass("gap-2");
    expect(screen.getByRole("radio")).toBeDisabled();
  });
});

describe("RadioCards", () => {
  const options = [
    { value: "ltl", title: "LTL freight", meta: "$412" },
    { value: "ftl", title: "Full truckload", meta: "$1,180" },
    { value: "pickup", title: "Customer pickup", disabled: true },
  ];

  it("renders one card per option with title and meta", () => {
    render(<RadioCards options={options} aria-label="Shipping" />);
    const cards = screen.getAllByRole("radio");
    expect(cards).toHaveLength(3);
    expect(cards[0]).toHaveClass(
      "rounded-lg",
      "border-line",
      "bg-surface-card",
      "data-[state=checked]:border-accent",
      "data-[state=checked]:ring-1",
      "data-[state=checked]:ring-accent",
      "data-[state=checked]:bg-surface-2",
    );
    expect(screen.getByText("$412")).toBeInTheDocument();
    expect(cards[2]).toBeDisabled();
  });

  it("selects a card and reflects checked state", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<RadioCards options={options} onValueChange={onValueChange} aria-label="Shipping" />);
    await user.click(screen.getByRole("radio", { name: /Full truckload/ }));
    expect(onValueChange).toHaveBeenCalledWith("ftl");
    expect(screen.getByRole("radio", { name: /Full truckload/ })).toHaveAttribute("data-state", "checked");
  });

  it("accepts RadioCard children and columns", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <RadioCards ref={ref} columns={2} aria-label="g">
        <RadioCard value="a" title="A" />
        <RadioCard value="b" title="B" meta={<span>meta</span>} />
      </RadioCards>,
    );
    expect(ref.current).toHaveClass("grid-cols-2");
    expect(screen.getAllByRole("radio")).toHaveLength(2);
  });
  it("description: the sentence under the title; indicator: the round mark", () => {
    render(
      <RadioCards
        aria-label="Shipment 12"
        indicator
        defaultValue="remove"
        options={[
          { value: "remove", title: "Remove the tag from the shipment", description: "The other 3 tags still ship." },
          { value: "cancel", title: "Cancel the shipment", description: "Everything on it goes back to Ready to ship." },
        ]}
      />,
    );
    expect(screen.getByText("The other 3 tags still ship.")).toHaveClass("text-xs", "text-fg-2");
    const card = screen.getByRole("radio", { name: /Remove the tag/ });
    expect(card.firstElementChild).toHaveClass("rounded-full", "group-data-[state=checked]:border-accent");
  });

  it("floor size", () => {
    render(<RadioCards aria-label="f" size="floor" options={[{ value: "a", title: "A" }]} />);
    expect(screen.getByRole("radio")).toHaveClass("px-4", "py-3", "text-base");
  });
});
