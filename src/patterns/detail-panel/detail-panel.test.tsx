import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StatusBadge } from "../../primitives/badge/status";
import { DetailPanel, Property, PropertyGroup, PropertyList, RecordFields, Timeline, TimelineItem } from "./detail-panel";

const NOW = new Date("2026-03-10T12:00:00");

describe("DetailPanel", () => {
  it("stacks the record's cards with gap-4, className wins, ref forwards", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <DetailPanel ref={ref} className="gap-8">
        <p>body</p>
      </DetailPanel>,
    );
    expect(ref.current).toHaveClass("flex", "flex-col", "gap-8");
    expect(ref.current).not.toHaveClass("gap-4");
  });
});

describe("PropertyList / Property", () => {
  it("renders label/value pairs in a definition list, two across on a phone and up to four", () => {
    const { container } = render(
      <PropertyList
        columns={4}
        items={[
          { label: "Sales order", value: "SO 10234" },
          { label: "Status", value: <StatusBadge status="in_progress" /> },
          { label: "Ship to", value: "Dock 3, 1180 Mill Rd", span: 2 },
        ]}
      />,
    );
    const dl = container.querySelector("dl")!;
    expect(dl).toHaveClass("grid", "grid-cols-2", "lg:grid-cols-4", "gap-x-8", "gap-y-5");
    expect(screen.getByText("Sales order").tagName).toBe("DT");
    expect(screen.getByText("SO 10234").closest("dd")).toBeInTheDocument();
    expect(screen.getByText("Ship to").parentElement).toHaveClass("col-span-2");
  });

  it("labels are 13px gray over a 14px value", () => {
    render(<PropertyList items={[{ label: "Customer", value: "Apex Fabrication" }]} />);
    expect(screen.getByText("Customer")).toHaveClass("text-label", "text-fg-3");
    expect(screen.getByText("Apex Fabrication").closest("dd")).toHaveClass("text-sm", "font-medium", "text-fg");
  });

  it("a span-4 fact takes the whole row of a four-across list", () => {
    render(<PropertyList columns={4} items={[{ label: "Notes", value: "Call before delivery", span: 4 }]} />);
    expect(screen.getByText("Notes").parentElement).toHaveClass("col-span-2", "lg:col-span-4");
  });

  it("empty values draw the long gray dash and say No value to a screen reader", () => {
    render(<PropertyList items={[{ label: "Heat number", value: null }, { label: "PO", value: "" }]} />);
    const dashes = screen.getAllByText("—");
    expect(dashes).toHaveLength(2);
    expect(dashes[0]!.parentElement).toHaveClass("text-fg-3");
    expect(screen.getAllByText("No value")).toHaveLength(2);
  });

  it("copyable property copies the value and confirms", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(
      <PropertyList>
        <Property label="Coil" value="C-10422" copyable />
      </PropertyList>,
    );
    const button = screen.getByRole("button", { name: "Copy Coil" });
    expect(button).toHaveClass("opacity-0");
    await user.click(button);
    expect(writeText).toHaveBeenCalledWith("C-10422");
    expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();
  });
});

describe("Timeline", () => {
  const items = [
    { id: "a", at: "2026-03-09T09:00:00", title: "Scheduled on Line 2", tone: "info" as const },
    { id: "b", at: "2026-03-10T11:30:00", title: "Slitting started", tone: "accent" as const, actor: { name: "Dana Whitfield" } },
    { id: "c", at: "2026-03-08T16:00:00", title: "Order received", body: "PO 44817 from the customer portal." },
  ];

  it("orders newest first by default and oldest first with order=asc", () => {
    const { unmount } = render(<Timeline items={items} now={NOW} />);
    let titles = screen.getAllByRole("listitem").map((li) => li.getAttribute("data-id"));
    expect(titles).toEqual(["b", "a", "c"]);
    unmount();
    render(<Timeline items={items} now={NOW} order="asc" />);
    titles = screen.getAllByRole("listitem").map((li) => li.getAttribute("data-id"));
    expect(titles).toEqual(["c", "a", "b"]);
  });

  it("shows relative times pinned to `now`, tone dots and actor avatars", () => {
    render(<Timeline items={items} now={NOW} />);
    expect(screen.getByText("30 minutes ago").closest("time")).toHaveAttribute("dateTime");
    expect(screen.getByText("yesterday")).toBeInTheDocument();
    expect(screen.getByText("2 days ago")).toBeInTheDocument();
    const info = screen.getAllByRole("listitem").find((li) => li.getAttribute("data-id") === "a")!;
    expect(info.querySelector(".bg-paper-6")).toBeInTheDocument();
    expect(screen.getByText("DW")).toBeInTheDocument();
    expect(screen.getByText("PO 44817 from the customer portal.")).toHaveClass("text-fg-2");
  });

  it("loading sets aria-busy with placeholders; empty renders the fallback", () => {
    const { unmount } = render(<Timeline items={[]} loading data-testid="tl" />);
    expect(screen.getByTestId("tl")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByTestId("tl").querySelectorAll("li")).toHaveLength(3);
    unmount();
    render(<Timeline items={[]} empty={<p>No activity on this order</p>} />);
    expect(screen.getByText("No activity on this order")).toBeInTheDocument();
  });

  it("accepts TimelineItem children and forwards refs", () => {
    const ref = React.createRef<HTMLOListElement>();
    render(
      <Timeline ref={ref} now={NOW} className="gap-8">
        <TimelineItem id="x" at="2026-03-10T10:00:00" title="Knife change" tone="warn" />
      </Timeline>,
    );
    expect(ref.current).toHaveClass("gap-8");
    expect(ref.current).not.toHaveClass("gap-5");
    expect(screen.getByText("Knife change")).toBeInTheDocument();
    expect(screen.getByText("2 hours ago")).toBeInTheDocument();
  });
});

describe("PropertyGroup / RecordFields (the sales order layout)", () => {
  function Order({ editing = false, stillNeeded }: { editing?: boolean; stillNeeded?: string[] }) {
    const [isEditing, setEditing] = React.useState(editing);
    const onSave = vi.fn();
    return (
      <RecordFields
        title="Order details"
        editing={isEditing}
        onEdit={() => setEditing(true)}
        editLabel="Edit order"
        onCancel={() => setEditing(false)}
        onSave={onSave}
        stillNeeded={stillNeeded}
      >
        <PropertyGroup title="Customer" items={[{ label: "Customer", value: "Apex Fabrication" }, { label: "Customer PO", value: null }]} />
        <PropertyGroup title="Shipping">
          {isEditing ? <input aria-label="Ship by" /> : <Property label="Ship by" value="Dec 22, 2026" />}
        </PropertyGroup>
      </RecordFields>
    );
  }

  it("draws a white card with an 18px heading and named groups, the name in a gray column at the left", () => {
    render(<Order />);
    const card = screen.getByRole("region", { name: "Order details" });
    expect(card).toHaveClass("rounded-lg", "border-line", "bg-surface-card");
    expect(screen.getByRole("heading", { name: "Order details" })).toHaveClass("text-lg", "font-semibold");
    const group = screen.getByRole("region", { name: "Customer" });
    expect(group).toHaveClass("sm:grid-cols-[8.5rem_minmax(0,1fr)]", "border-t", "first:border-t-0");
    expect(screen.getByRole("heading", { name: "Customer" })).toHaveClass("text-label", "font-semibold", "text-fg-3");
    expect(group.querySelector("dl")).toHaveClass("lg:grid-cols-4");
  });

  it("Edit turns the groups into boxes where they are, with Cancel and Save at the heading", async () => {
    const user = userEvent.setup();
    render(<Order />);
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Edit order" }));
    expect(screen.getByRole("region", { name: "Order details" })).toHaveAttribute("data-editing", "true");
    expect(screen.getByRole("region", { name: "Shipping" })).toHaveAttribute("data-editing", "true");
    expect(screen.getByRole("textbox", { name: "Ship by" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Edit order" })).toBeInTheDocument();
  });

  it("lists what is still needed beside a Save that waits for it", () => {
    render(<Order editing stillNeeded={["Customer PO", "Ship by"]} />);
    expect(screen.getByText(/Still needed:/)).toHaveTextContent("Still needed: Customer PO · Ship by");
    expect(screen.getByText(/Still needed:/)).toHaveClass("text-danger", "text-xs");
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("saving disables both buttons and Save says what is happening", () => {
    render(
      <RecordFields title="Order details" editing saving onCancel={() => {}} onSave={() => {}}>
        <PropertyGroup title="Customer" items={[]} />
      </RecordFields>,
    );
    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  });

  it("no Edit button when the person cannot edit", () => {
    render(
      <RecordFields title="Order details">
        <PropertyGroup title="Customer" items={[{ label: "Customer", value: "Delta Machine" }]} />
      </RecordFields>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
