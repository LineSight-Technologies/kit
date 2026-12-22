import { render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import userEvent from "@testing-library/user-event";
import { Field, FieldError, FieldHint, FieldNote, Label, StillNeeded, useFieldContext, useSaveTry } from "./field";
import { Input } from "../input/input";

function Probe() {
  const ctx = useFieldContext();
  return <span data-testid="probe">{ctx ? `${ctx.id}|${ctx.errorId ?? ""}|${ctx.invalid}|${ctx.required}` : "none"}</span>;
}

describe("Label", () => {
  it("renders text and a red star for required", () => {
    render(<Label required>Width</Label>);
    expect(screen.getByText("Width")).toBeInTheDocument();
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("*")).toHaveClass("text-danger");
  });

  it.each([
    ["sm", "text-xs"],
    ["md", "text-sm"],
    ["floor", "text-base"],
  ] as const)("size %s is %s, medium, near-black", (size, cls) => {
    render(<Label size={size}>Gauge (in)</Label>);
    expect(screen.getByText("Gauge (in)")).toHaveClass(cls, "font-medium", "text-fg");
  });

  it("missing turns the label red", () => {
    render(<Label missing>Ship by</Label>);
    expect(screen.getByText("Ship by")).toHaveClass("text-danger");
  });

  it("optional renders nothing extra", () => {
    const { container } = render(<Label optional>Notes</Label>);
    expect(container.textContent).toBe("Notes");
  });

  it("merges className last and forwards ref", () => {
    const ref = createRef<HTMLLabelElement>();
    render(<Label ref={ref} className="text-fg-2">x</Label>);
    expect(ref.current).toHaveClass("text-fg-2");
    expect(ref.current).not.toHaveClass("text-fg");
  });
});

describe("Field", () => {
  it("wires a kit control through context", () => {
    render(
      <Field label="Gauge" error="Required" required>
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText(/Gauge/);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toBeRequired();
    const err = screen.getByRole("alert");
    expect(err).toHaveTextContent("Required");
    expect(err).toHaveClass("text-danger");
    expect(input.getAttribute("aria-describedby")).toBe(err.id);
  });

  it("uses htmlFor when provided", () => {
    render(
      <Field label="Customer" htmlFor="cust">
        <Input />
      </Field>,
    );
    expect(screen.getByLabelText("Customer")).toHaveAttribute("id", "cust");
  });

  it("clones id/aria onto a bare DOM control", () => {
    render(
      <Field label="Width" error="Too wide">
        <input />
      </Field>,
    );
    const input = screen.getByLabelText("Width");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby");
  });

  it("exposes context values", () => {
    render(
      <Field label="L" htmlFor="f1" error="bad" required>
        <Probe />
      </Field>,
    );
    expect(screen.getByTestId("probe")).toHaveTextContent("f1|f1-error|true|true");
  });

  it("renders no error element without error", () => {
    render(
      <Field label="L">
        <Input />
      </Field>,
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("horizontal orientation sets the grid", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Field ref={ref} label="L" orientation="horizontal">
        <Input />
      </Field>,
    );
    expect(ref.current).toHaveAttribute("data-orientation", "horizontal");
    expect(ref.current?.className).toContain("grid-cols-[10rem_minmax(0,1fr)]");
  });

  it("FieldError standalone renders nothing when empty", () => {
    const { container } = render(<FieldError />);
    expect(container).toBeEmptyDOMElement();
  });
  it("hint: a 12px gray sentence wired to the control; the error replaces it", () => {
    const { rerender } = render(
      <Field label="Rack" hint="Racks by area">
        <Input />
      </Field>,
    );
    const hint = screen.getByText("Racks by area");
    expect(hint).toHaveClass("text-xs", "text-fg-3");
    expect(screen.getByLabelText("Rack").getAttribute("aria-describedby")).toBe(hint.id);
    rerender(
      <Field label="Rack" hint="Racks by area" error="Unknown rack">
        <Input />
      </Field>,
    );
    expect(screen.queryByText("Racks by area")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("Unknown rack");
  });

  it("missing marks the wrapper, the label and the control", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Field ref={ref} label="Customer" required missing>
        <Input />
      </Field>,
    );
    expect(ref.current).toHaveAttribute("data-missing", "true");
    expect(screen.getByText("Customer")).toHaveClass("text-danger");
    expect(screen.getByLabelText(/Customer/)).toHaveAttribute("data-missing", "true");
    expect(screen.getByLabelText(/Customer/)).toBeRequired();
  });

  it("missing reaches a bare DOM control too", () => {
    render(
      <Field label="PO" missing>
        <input />
      </Field>,
    );
    expect(screen.getByLabelText("PO")).toHaveAttribute("data-missing", "true");
  });

  it("floor size makes the label 16px", () => {
    render(
      <Field label="Weight (lbs)" size="floor">
        <Input />
      </Field>,
    );
    expect(screen.getByText("Weight (lbs)")).toHaveClass("text-base");
  });
});

describe("FieldHint, FieldNote, StillNeeded", () => {
  it("FieldHint renders nothing when empty", () => {
    const { container } = render(<FieldHint />);
    expect(container).toBeEmptyDOMElement();
  });

  it("FieldNote is a pale amber status with its one button", async () => {
    const user = userEvent.setup();
    const onYes = vi.fn();
    render(
      <FieldNote action={<button onClick={onYes}>Yes, per cwt</button>}>Is this a price per cwt?</FieldNote>,
    );
    const note = screen.getByRole("status");
    expect(note).toHaveClass("bg-warn-soft", "border-warn-line");
    await user.click(screen.getByRole("button", { name: "Yes, per cwt" }));
    expect(onYes).toHaveBeenCalled();
  });

  it("StillNeeded lists the missing labels in red, and nothing when none", () => {
    const { container, rerender } = render(<StillNeeded items={["Customer", "Ship by"]} />);
    const line = container.querySelector("[data-still-needed]")!;
    expect(line).toHaveTextContent("Still needed: Customer · Ship by");
    expect(line).toHaveClass("text-xs", "font-medium", "text-danger");
    rerender(<StillNeeded items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("useSaveTry", () => {
  function Form({ initiallyTried, onSave }: { initiallyTried?: boolean; onSave: () => void }) {
    const [name, setName] = useState("");
    const save = useSaveTry(initiallyTried);
    const missing = name ? [] : ["Name"];
    return (
      <>
        <Field label="Name" required missing={save.tried && !name}>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        {save.tried && <StillNeeded items={missing} />}
        <button type="button" onClick={save.reset}>
          Cancel
        </button>
        <button type="button" onClick={() => save.attempt(missing, onSave)} disabled={save.blocked(missing)}>
          Save
        </button>
      </>
    );
  }

  it("marks nothing until Save is pressed with something missing; then Save waits until nothing is", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<Form onSave={onSave} />);
    expect(screen.queryByText(/Still needed/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText(/Still needed/)).toHaveTextContent("Still needed: Name");
    expect(screen.getByRole("textbox")).toHaveAttribute("data-missing", "true");
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await user.type(screen.getByRole("textbox"), "Coil 7");
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("starts tried when asked; reset clears the marks", async () => {
    const user = userEvent.setup();
    render(<Form initiallyTried onSave={() => {}} />);
    expect(screen.getByText(/Still needed/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByText(/Still needed/)).not.toBeInTheDocument();
  });
});
