import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { List, ListRow, RowCount } from "./list";

describe("List", () => {
  it("renders rows with hairlines by default and none when divided=false", () => {
    const { rerender } = render(
      <List data-testid="list">
        <ListRow title="SO-8810" />
        <ListRow title="SO-8812" />
      </List>,
    );
    expect(screen.getByRole("list")).toHaveClass("[&>li]:border-b", "[&>li:last-child]:border-b-0");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    rerender(
      <List divided={false} data-testid="list">
        <ListRow title="SO-8810" />
      </List>,
    );
    expect(screen.getByRole("list")).not.toHaveClass("[&>li]:border-b");
  });

  it("loading shows five placeholders; empty shows the fallback", () => {
    const { unmount } = render(<List loading data-testid="list" />);
    expect(screen.getByTestId("list")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByTestId("list").querySelectorAll("li")).toHaveLength(5);
    unmount();
    render(<List empty={<p>No recent orders</p>} />);
    expect(screen.getByText("No recent orders")).toBeInTheDocument();
  });
});

describe("ListRow", () => {
  it("renders leading, title, meta and trailing slots in a static row", () => {
    render(
      <List>
        <ListRow leading={<span data-testid="lead" />} title="M410074" meta={'0.0598 × 48" HDG'} trailing={<span>2h ago</span>} />
      </List>,
    );
    const row = screen.getByText("M410074").closest("li")!.firstElementChild!;
    expect(row).toHaveClass("py-2", "gap-3");
    expect(row).not.toHaveClass("px-3");
    expect(row).not.toHaveClass("cursor-pointer");
    expect(screen.getByTestId("lead")).toBeInTheDocument();
    const meta = screen.getByText('0.0598 × 48" HDG');
    expect(meta).toHaveClass("text-xs", "text-fg-3");
    expect(meta.parentElement).toHaveClass("flex-col");
    expect(meta.parentElement).not.toHaveClass("sm:flex-row");
    expect(screen.getByText("2h ago")).toBeInTheDocument();
  });

  it("href renders a link with a chevron unless trailing is given", () => {
    const { rerender } = render(
      <List>
        <ListRow title="WO-20931" href="/work-orders/20931" />
      </List>,
    );
    const link = screen.getByRole("link", { name: "WO-20931" });
    expect(link).toHaveAttribute("href", "/work-orders/20931");
    expect(link).toHaveClass("hover:bg-surface-2", "focus-visible:ring-inset");
    expect(link.querySelector("svg")).toBeInTheDocument();
    rerender(
      <List>
        <ListRow title="WO-20931" href="/work-orders/20931" trailing={<span>Due Fri</span>} />
      </List>,
    );
    expect(screen.getByRole("link").querySelector("svg")).not.toBeInTheDocument();
  });

  it("onClick renders a button; selected rows are tinted and current", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <List>
        <ListRow title="Line 2" onClick={onClick} selected />
      </List>,
    );
    const button = screen.getByRole("button", { name: "Line 2" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("bg-accent-soft");
    expect(button).toHaveAttribute("aria-current", "true");
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("asChild renders the child as the row surface with the slots inside", () => {
    render(
      <List>
        <ListRow asChild title="Customers" meta="42">
          <a href="/customers" data-testid="child" />
        </ListRow>
      </List>,
    );
    const child = screen.getByTestId("child");
    expect(child.tagName).toBe("A");
    expect(child).toHaveClass("py-2", "hover:bg-surface-2");
    expect(child).toHaveTextContent("Customers");
    expect(child).toHaveTextContent("42");
  });

  it("className wins and refs forward to the surface", () => {
    const ref = React.createRef<HTMLElement>();
    const listRef = React.createRef<HTMLUListElement>();
    render(
      <List ref={listRef} className="gap-1">
        <ListRow ref={ref} title="x" onClick={() => {}} className="px-6" itemClassName="pl-2" />
      </List>,
    );
    expect(listRef.current).toHaveClass("gap-1");
    expect(ref.current).toHaveClass("px-6");
    expect(ref.current).not.toHaveClass("px-2");
    expect(ref.current!.parentElement).toHaveClass("pl-2");
  });
});

describe("ListRow titleHref and layout", () => {
  it("titleHref makes only the title an orange link; inline puts meta beside the title on wide screens", () => {
    render(
      <List>
        <ListRow title="Mill cert M410074.pdf" titleHref="/files/1" meta="Dec 18, 2026" layout="inline" />
      </List>,
    );
    const link = screen.getByRole("link", { name: "Mill cert M410074.pdf" });
    expect(link).toHaveClass("text-link");
    expect(link.closest("li")!.firstElementChild).not.toHaveClass("cursor-pointer");
    expect(screen.getByText("Dec 18, 2026").parentElement).toHaveClass("sm:flex-row");
  });
});

describe("RowCount", () => {
  it("says how many of how many in small gray, with Load more while there are more", async () => {
    const user = userEvent.setup();
    const onLoadMore = vi.fn();
    const { rerender } = render(<RowCount shown={12} total={40} onLoadMore={onLoadMore} />);
    expect(screen.getByText("12 of 40 rows")).toHaveClass("text-xs", "text-fg-3");
    await user.click(screen.getByRole("button", { name: "Load more" }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    rerender(<RowCount shown={1} total={1} noun="coil" onLoadMore={onLoadMore} />);
    expect(screen.getByText("1 of 1 coil")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });
});
