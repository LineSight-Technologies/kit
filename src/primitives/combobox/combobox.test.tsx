import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { Field } from "../field/field";
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "../dialog/dialog";
import { Combobox, type ComboboxOption } from "./combobox";

const options: ComboboxOption[] = [
  { value: "c1", label: "Apex Metals", meta: "Houston", keywords: ["apx"] },
  { value: "c2", label: "Blue Ridge Steel", meta: "Roanoke" },
  { value: "c3", label: "Cascade Coil", disabled: true },
];

function Single(props: Partial<React.ComponentProps<typeof Combobox>>) {
  const [value, setValue] = useState<string | null>(null);
  // searchAfter={0}: these three options would not show the search line otherwise (it appears past 7).
  return <Combobox options={options} value={value} onChange={setValue} aria-label="Customer" searchAfter={0} {...(props as object)} />;
}

function Multi(props: Partial<React.ComponentProps<typeof Combobox>>) {
  const [value, setValue] = useState<string[]>(["c1", "c2"]);
  return <Combobox multiple options={options} value={value} onChange={setValue} aria-label="Customers" {...(props as object)} />;
}

describe("Combobox", () => {
  it("renders a trigger with placeholder and control chrome", () => {
    render(<Combobox options={options} placeholder="Pick a customer" aria-label="Customer" />);
    const trigger = screen.getByRole("combobox", { name: "Customer" });
    expect(trigger).toHaveTextContent("Pick a customer");
    expect(trigger).toHaveClass("h-control", "rounded-md", "border-line-strong", "bg-surface-card");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it.each([
    ["sm", "h-control-sm"],
    ["lg", "h-control"],
    ["floor", "h-control-floor"],
  ] as const)("size %s", (size, cls) => {
    render(<Combobox size={size} options={options} aria-label="c" />);
    expect(screen.getByRole("combobox")).toHaveClass(cls);
  });

  it("opens, filters, selects and closes (single)", async () => {
    const user = userEvent.setup();
    render(<Single />);
    const trigger = screen.getByRole("combobox", { name: "Customer" });
    await user.click(trigger);
    const search = await screen.findByPlaceholderText("Search…");
    expect(screen.getAllByRole("option")).toHaveLength(3);
    await user.type(search, "apx");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await user.click(screen.getByRole("option", { name: /Apex Metals/ }));
    await waitFor(() => expect(screen.queryByPlaceholderText("Search…")).toBeNull());
    expect(trigger).toHaveTextContent("Apex Metals");
  });

  it("shows empty text", async () => {
    const user = userEvent.setup();
    render(<Single emptyText="Nothing" />);
    await user.click(screen.getByRole("combobox"));
    await user.type(await screen.findByPlaceholderText("Search…"), "zzz");
    expect(await screen.findByText("Nothing")).toBeInTheDocument();
  });

  it("keyboard: ArrowDown opens, Enter selects the highlighted item", async () => {
    const user = userEvent.setup();
    render(<Single />);
    const trigger = screen.getByRole("combobox");
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    await screen.findByPlaceholderText("Search…");
    await user.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(trigger).toHaveTextContent("Blue Ridge Steel"));
  });

  it("multiple: renders chips, removes one, collapses overflow", async () => {
    const user = userEvent.setup();
    render(<Multi maxChips={1} />);
    const trigger = screen.getByRole("combobox", { name: "Customers" });
    expect(trigger).toHaveTextContent("Apex Metals");
    expect(trigger).toHaveTextContent("+1");
    await user.click(screen.getByRole("button", { name: "Remove Apex Metals" }));
    expect(trigger).not.toHaveTextContent("Apex Metals");
    expect(trigger).toHaveTextContent("Blue Ridge Steel");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("multiple: selecting keeps the list open and toggles", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Combobox multiple options={options} value={["c1"]} onChange={onChange} searchAfter={0} aria-label="c" />);
    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: /Blue Ridge/ }));
    expect(onChange).toHaveBeenCalledWith(["c1", "c2"]);
    expect(screen.getByPlaceholderText("Search…")).toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: /Apex/ }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("clearable shows a clear button", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Combobox options={options} value="c1" onChange={onChange} clearable aria-label="c" />);
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("onCreate offers a create row", async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    render(<Single onCreate={onCreate} />);
    await user.click(screen.getByRole("combobox"));
    await user.type(await screen.findByPlaceholderText("Search…"), "Delta Tube");
    await user.click(await screen.findByRole("option", { name: /Create “Delta Tube”/ }));
    expect(onCreate).toHaveBeenCalledWith("Delta Tube");
  });

  it("onSearch fires with \"\" on open and is debounced while typing", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<Single onSearch={onSearch} />);
    await user.click(screen.getByRole("combobox"));
    await waitFor(() => expect(onSearch).toHaveBeenCalledWith(""));
    await user.type(screen.getByPlaceholderText("Search…"), "ap");
    expect(onSearch).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(onSearch).toHaveBeenLastCalledWith("ap"));
    expect(onSearch).not.toHaveBeenCalledWith("a");
    expect(onSearch).toHaveBeenCalledTimes(2);
  });

  it("loading shows a spinner instead of options", async () => {
    const user = userEvent.setup();
    render(<Single loading />);
    await user.click(screen.getByRole("combobox"));
    expect(await screen.findByRole("status")).toHaveTextContent("Loading");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });

  it("disabled, invalid, className, ref, hidden input", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Combobox ref={ref} options={options} value="c1" disabled aria-invalid className="w-64" name="customer" aria-label="c" />);
    const trigger = screen.getByRole("combobox");
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveAttribute("aria-disabled", "true");
    expect(trigger).toHaveAttribute("tabindex", "-1");
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveClass("w-64");
    expect(trigger.querySelector('input[name="customer"]')).toHaveValue("c1");
  });

  it("takes id and error wiring from Field", () => {
    render(
      <Field label="Customer" error="Pick one">
        <Combobox options={options} />
      </Field>,
    );
    const trigger = screen.getByRole("combobox", { name: /Customer/ });
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAttribute("aria-describedby", screen.getByRole("alert").id);
  });
  it("under 8 choices there is no search line; Up/Down/Enter still pick", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Combobox options={options} onChange={onChange} aria-label="c" />);
    const trigger = screen.getByRole("combobox");
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    await screen.findAllByRole("option");
    expect(screen.queryByPlaceholderText("Search…")).toBeNull();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("c2");
  });

  it("past 7 choices the search line shows, and search ignores punctuation", async () => {
    const user = userEvent.setup();
    const many: ComboboxOption[] = [
      { value: "rm", label: "R.M. Creations" },
      ...Array.from({ length: 8 }, (_, i) => ({ value: `x${i}`, label: `Customer ${i}` })),
    ];
    render(<Combobox options={many} aria-label="c" />);
    await user.click(screen.getByRole("combobox"));
    await user.type(await screen.findByPlaceholderText("Search…"), "rm");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    expect(screen.getByRole("option")).toHaveTextContent("R.M. Creations");
  });

  it("a gray second line, group headings, and a check at the left", async () => {
    const user = userEvent.setup();
    render(
      <Combobox
        aria-label="Ship to"
        value="a"
        options={[
          { value: "a", label: "Main plant", hint: "1200 Industrial Dr, Tulsa, OK", group: "Apex Fabrication" },
          { value: "b", label: "Yard 2", hint: "88 Rail Spur Rd, Tulsa, OK", group: "Apex Fabrication" },
        ]}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    expect(await screen.findByText("1200 Industrial Dr, Tulsa, OK")).toHaveClass("text-xs", "text-fg-3");
    expect(screen.getByText("Apex Fabrication")).toBeInTheDocument();
    const chosen = screen.getByRole("option", { name: /Main plant/ });
    expect(chosen.firstElementChild).toHaveClass("opacity-100");
  });

  it("addOption is the last line and opens the add pop-up", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<Combobox options={options} addOption={{ label: "Add ship-to…", onSelect: onAdd }} aria-label="c" />);
    await user.click(screen.getByRole("combobox"));
    const rows = await screen.findAllByRole("option");
    expect(rows[rows.length - 1]).toHaveTextContent("Add ship-to…");
    await user.click(rows[rows.length - 1]!);
    expect(onAdd).toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false"));
  });

  it("multiple shows tick boxes in the open list", async () => {
    const user = userEvent.setup();
    render(<Multi />);
    await user.click(screen.getByRole("combobox"));
    const row = await screen.findByRole("option", { name: /Apex Metals/ });
    expect(row.firstElementChild).toHaveClass("bg-accent");
  });

  it("defaults to the ERP words", () => {
    render(<Combobox options={options} aria-label="c" />);
    expect(screen.getByRole("combobox")).toHaveTextContent("Choose…");
  });
});

describe("Combobox inside a pop-up", () => {
  it("keeps focus in its search line, so typing searches", async () => {
    const user = userEvent.setup();
    render(
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book a carrier</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <Single />
          </DialogBody>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole("combobox", { name: "Customer" }));
    const search = await screen.findByPlaceholderText("Search…");
    await waitFor(() => expect(search).toHaveFocus());
    await user.keyboard("blue");
    expect(search).toHaveValue("blue");
    expect(screen.getByRole("option", { name: /Blue Ridge Steel/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Apex Metals/ })).not.toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("combobox", { name: "Customer" })).toHaveTextContent("Blue Ridge Steel");
    // The pop-up is still open.
    expect(screen.getByRole("dialog", { name: "Book a carrier" })).toBeInTheDocument();
  });
});
