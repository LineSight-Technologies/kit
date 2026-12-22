import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExternalLink, RecordLink, TextLink } from "./link";

describe("TextLink", () => {
  it("is orange words underlined only when pointed at", () => {
    render(<TextLink href="/settings">Settings</TextLink>);
    const link = screen.getByRole("link", { name: "Settings" });
    expect(link).toHaveClass("text-link", "hover:underline");
    expect(link).not.toHaveClass("underline");
  });

  it("asChild styles the router link and className wins", () => {
    render(
      <TextLink asChild className="text-sm">
        <a href="/orders">All orders</a>
      </TextLink>,
    );
    expect(screen.getByRole("link", { name: "All orders" })).toHaveClass("text-link", "text-sm");
  });
});

describe("RecordLink", () => {
  it("is always underlined, with a faint line", () => {
    render(<RecordLink href="/sales-orders/10234">SO 10234</RecordLink>);
    expect(screen.getByRole("link", { name: "SO 10234" })).toHaveClass("text-link", "underline", "decoration-link/40");
  });

  it("a plain click calls onOpen instead of navigating", async () => {
    const onOpen = vi.fn();
    render(
      <RecordLink href="/sales-orders/10234" onOpen={onOpen}>
        SO 10234
      </RecordLink>,
    );
    await userEvent.click(screen.getByRole("link"));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("ctrl / cmd click follows href (new tab), not onOpen", () => {
    const onOpen = vi.fn();
    render(
      <RecordLink href="#so-10234" onOpen={onOpen}>
        SO 10234
      </RecordLink>,
    );
    const link = screen.getByRole("link");
    const evt = new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true });
    link.dispatchEvent(evt);
    fireEvent.click(link, { ctrlKey: true });
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("forwards the ref", () => {
    const ref = React.createRef<HTMLAnchorElement>();
    render(<RecordLink ref={ref} href="#">WO-07006</RecordLink>);
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
  });
});

describe("ExternalLink", () => {
  it("opens in a new tab with a small icon", () => {
    const { container } = render(<ExternalLink href="https://example.com/mtr.pdf">Mill cert</ExternalLink>);
    const link = screen.getByRole("link", { name: /Mill cert/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
    expect(link).toHaveClass("text-link");
    expect(container.querySelector("svg")).toHaveClass("size-3.5");
  });

  it("mailto opens in place with no icon", () => {
    const { container } = render(<ExternalLink href="mailto:ap@example.com">ap@example.com</ExternalLink>);
    expect(screen.getByRole("link")).not.toHaveAttribute("target");
    expect(container.querySelector("svg")).toBeNull();
  });
});
