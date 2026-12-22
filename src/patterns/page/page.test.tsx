import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Page, PageGrid, PageHeader, PageSection } from "./page";

describe("Page", () => {
  it("runs to the page width by default, a centered 1024px column for records, edge to edge on request", () => {
    const { rerender } = render(<Page data-testid="p">x</Page>);
    expect(screen.getByTestId("p")).toHaveClass("max-w-page", "mx-auto", "px-6", "py-6", "gap-4");
    rerender(
      <Page data-testid="p" width="record">
        x
      </Page>,
    );
    expect(screen.getByTestId("p")).toHaveClass("max-w-record", "mx-auto");
    expect(screen.getByTestId("p")).not.toHaveClass("max-w-page");
    rerender(
      <Page data-testid="p" width="full">
        x
      </Page>,
    );
    expect(screen.getByTestId("p")).not.toHaveClass("max-w-page");
    expect(screen.getByTestId("p")).toHaveAttribute("data-width", "full");
  });

  it("forwards ref and lets className win", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Page ref={ref} className="px-0">
        x
      </Page>,
    );
    expect(ref.current).toHaveClass("px-0");
    expect(ref.current).not.toHaveClass("px-6");
  });
});

describe("PageHeader", () => {
  it("is one row in a band tinted with the area's paint, 8px corners", () => {
    render(<PageHeader data-testid="h" title="Sales Orders" area="sales" actions={<button type="button">New order</button>} />);
    const band = screen.getByTestId("h").querySelector("[data-band]")!;
    expect(band).toHaveClass("bg-area-sales-band", "rounded-lg", "flex", "flex-wrap", "items-center");
    expect(screen.getByTestId("h")).toHaveAttribute("data-area", "sales");
    expect(within(band as HTMLElement).getByRole("button", { name: "New order" }).parentElement).toHaveClass("ml-auto");
  });

  it("defaults to the overview paint; plain drops the tint", () => {
    const { rerender } = render(<PageHeader data-testid="h" title="Home" />);
    expect(screen.getByTestId("h").querySelector("[data-band]")).toHaveClass("bg-area-overview-band");
    rerender(<PageHeader data-testid="h" title="Home" variant="plain" />);
    expect(screen.getByTestId("h").querySelector("[data-band]")).not.toHaveClass("bg-area-overview-band", "rounded-lg");
  });

  it("renders the title as the 24px display h1 with the status beside it and actions", () => {
    render(
      <PageHeader
        title="SO 10234"
        status="In progress"
        badges={<span>HOT</span>}
        actions={
          <>
            <button type="button">Print</button>
            <button type="button">Ship</button>
          </>
        }
      />,
    );
    const h1 = screen.getByRole("heading", { level: 1, name: "SO 10234" });
    expect(h1).toHaveClass("font-display", "text-2xl", "font-semibold", "tracking-ls-display");
    const status = document.querySelector('[data-status="in_progress"]')!;
    expect(status).toHaveTextContent(/in progress/i);
    expect(status.closest("[data-page-status]")).toHaveClass("text-sm");
    expect(screen.getByText("HOT")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ship" })).toBeInTheDocument();
  });

  it("gives full-page titles, paths and actions more room without enlarging compact or plain headers", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { container, rerender } = render(
      <PageHeader
        title="Lakeport Metals"
        area="materials"
        density="comfortable"
        path={[{ label: "Vendors" }]}
        actions={<button type="button" onClick={onClick}>New PO</button>}
      />,
    );
    const band = () => container.querySelector("[data-band]");
    expect(band()).toHaveClass("p-5", "sm:px-8", "sm:py-7", "gap-y-4");
    expect(container.querySelector("header")).toHaveClass("pb-4", "sm:pb-6");
    for (const label of [screen.getByRole("heading"), screen.getByRole("navigation")]) {
      expect(label).toHaveClass("text-[length:var(--ls-text-3xl)]", "sm:text-[length:var(--ls-text-title-wide)]", "min-w-0");
    }
    const action = screen.getByRole("button", { name: "New PO" });
    expect(action.parentElement).toHaveClass("w-full", "sm:w-auto", "flex-wrap");
    await user.click(action);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<PageHeader title="Work Orders" />);
    expect(band()).toHaveClass("py-2.5", "sm:px-5");
    expect(screen.getByRole("heading")).toHaveClass("text-2xl");
    expect(container.querySelector("header")).not.toHaveClass("sm:pb-6");
    rerender(<PageHeader title="Preview" density="comfortable" variant="plain" />);
    expect(band()).not.toHaveClass("p-5");
    expect(screen.getByRole("heading")).toHaveClass("text-2xl");
  });

  it("a record's title starts with its list path, hidden on phones", () => {
    render(<PageHeader title="SO 10234" path={[{ label: "Sales Orders", href: "/sales-orders" }]} />);
    const nav = screen.getByRole("navigation", { name: "Page path" });
    expect(nav).toHaveClass("hidden", "sm:block", "text-2xl");
    expect(within(nav).getByRole("link", { name: "Sales Orders" })).toHaveAttribute("href", "/sales-orders");
    expect(within(nav).getByText("/")).toHaveAttribute("aria-hidden", "true");
  });

  it("shows one gray line under the title", () => {
    render(<PageHeader title="SO 10234" meta="Apex Fabrication · Ship by Dec 22" />);
    expect(screen.getByText("Apex Fabrication · Ship by Dec 22")).toHaveClass("text-sm", "text-fg-2");
  });

  it("the back control reads Back, small gray words above the band, as a button or a link", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<PageHeader data-testid="h" title="Coil" back={{ onClick }} />);
    const back = screen.getByRole("button", { name: "Back" });
    expect(back).toHaveTextContent("Back");
    expect(back).toHaveClass("text-fg-2", "font-medium");
    expect(back.nextElementSibling).toHaveAttribute("data-band");
    await user.click(back);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<PageHeader title="Coil" back={{ label: "Back to coils", href: "/coils" }} />);
    const link = screen.getByRole("link", { name: "Back to coils" });
    expect(link).toHaveAttribute("href", "/coils");
    expect(link).toHaveTextContent("Back");
    expect(link).not.toHaveTextContent("coils");
  });

  it("renders tabs under the band", () => {
    render(<PageHeader data-testid="h" title="Order" tabs={<div role="tablist">tabs</div>} />);
    expect(screen.getByRole("tablist").parentElement).toHaveClass("pt-3");
  });

  it("sticky positions the header at the top of the scroll area", () => {
    render(<PageHeader data-testid="h" title="Order" sticky />);
    expect(screen.getByTestId("h")).toHaveClass("sticky", "top-0", "z-sticky", "bg-surface");
    expect(screen.getByTestId("h")).not.toHaveAttribute("data-stuck");
  });

  it("forwards ref to the header element", () => {
    const ref = React.createRef<HTMLElement>();
    render(<PageHeader ref={ref} title="x" />);
    expect(ref.current?.tagName).toBe("HEADER");
  });
});

describe("PageSection", () => {
  it("plain: a thin line above, an 18px h2 and actions", () => {
    render(
      <PageSection title="Lines" actions={<button type="button">Add line</button>}>
        <p>4 lines</p>
      </PageSection>,
    );
    const section = screen.getByRole("region", { name: "Lines" });
    expect(within(section).getByRole("heading", { level: 2 })).toHaveClass("font-display", "text-lg", "font-semibold");
    expect(section).toHaveClass("border-t", "border-line", "pt-4");
    expect(section).not.toHaveClass("bg-surface-card", "rounded-lg");
    expect(section).toHaveAttribute("data-section", "plain");
    expect(within(section).getByRole("button", { name: "Add line" })).toBeInTheDocument();
  });

  it("card: the white card with a 16px title", () => {
    render(
      <PageSection variant="card" title="Shipping" data-testid="s">
        x
      </PageSection>,
    );
    expect(screen.getByTestId("s")).toHaveClass("rounded-lg", "border", "border-line", "bg-surface-card", "p-6", "shadow-ls-1");
    expect(screen.getByTestId("s")).not.toHaveClass("border-t");
    expect(screen.getByRole("heading", { name: "Shipping" })).toHaveClass("text-base", "font-semibold");
  });

  it("a warning card turns pale amber as a whole", () => {
    render(
      <PageSection variant="card" tone="warn" title="Credit hold" data-testid="s">
        Over the limit by $4,210.00
      </PageSection>,
    );
    const card = screen.getByTestId("s");
    expect(card).toHaveClass("bg-warn-soft", "border-warn-line");
    expect(card).not.toHaveClass("bg-surface-card");
    expect(card).toHaveAttribute("data-tone", "warn");
  });

  it("box: a beige outline, no fill, a 13px gray heading", () => {
    render(
      <PageSection variant="box" title="Bill to" data-testid="s">
        x
      </PageSection>,
    );
    expect(screen.getByTestId("s")).toHaveClass("rounded-lg", "border", "border-line", "p-4");
    expect(screen.getByTestId("s")).not.toHaveClass("bg-surface-card", "shadow-ls-1");
    expect(screen.getByRole("heading", { level: 3, name: "Bill to" })).toHaveClass("text-label", "font-semibold", "text-fg-3");
  });

  it("without a title renders no heading", () => {
    render(<PageSection variant="card">x</PageSection>);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("PageGrid", () => {
  it("lays out two or three columns", () => {
    const { rerender } = render(<PageGrid data-testid="g">x</PageGrid>);
    expect(screen.getByTestId("g")).toHaveClass("grid", "md:grid-cols-2");
    expect(screen.getByTestId("g")).not.toHaveClass("xl:grid-cols-3");
    rerender(
      <PageGrid data-testid="g" columns={3}>
        x
      </PageGrid>,
    );
    expect(screen.getByTestId("g")).toHaveClass("xl:grid-cols-3");
  });
});
