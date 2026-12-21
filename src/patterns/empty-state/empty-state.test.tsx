import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Boxes } from "lucide-react";
import { EmptyState, ErrorState } from "./empty-state";

describe("EmptyState", () => {
  it("is plain gray words, centered in a list body, md by default", () => {
    render(<EmptyState data-testid="e" title="No open orders" hint="Orders you take show up here." action={<button type="button">New order</button>} />);
    const el = screen.getByTestId("e");
    expect(el).toHaveClass("flex-col", "items-center", "text-center", "py-11");
    expect(el).toHaveAttribute("data-size", "md");
    expect(screen.getByText("No open orders")).toHaveClass("text-sm", "font-medium", "text-fg-2");
    expect(screen.getByText("Orders you take show up here.")).toHaveClass("text-sm", "text-fg-3");
    expect(screen.getByRole("button", { name: "New order" })).toBeInTheDocument();
  });

  it("a deprecated icon is drawn small and gray, with no tile behind it", () => {
    render(<EmptyState data-testid="e" icon={<Boxes />} title="No coils in this bay" />);
    const frame = screen.getByTestId("e").querySelector("svg")!.parentElement!;
    expect(frame).toHaveClass("text-fg-3");
    expect(frame).not.toHaveClass("bg-surface-3", "rounded-md");
  });

  it("inline is one gray line at the left of a section", () => {
    render(<EmptyState data-testid="e" size="inline" title="No attachments" hint="ignored" />);
    const el = screen.getByTestId("e");
    expect(el).toHaveClass("text-left");
    expect(el).not.toHaveClass("text-center");
    expect(screen.getByText("No attachments")).toHaveClass("text-sm", "text-fg-3");
    expect(screen.queryByText("ignored")).not.toBeInTheDocument();
  });

  it("sm is tighter for table bodies; className wins; ref forwards", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<EmptyState ref={ref} size="sm" title="No results" className="py-2" />);
    expect(ref.current).toHaveAttribute("data-size", "sm");
    expect(ref.current).toHaveClass("py-2");
    expect(ref.current).not.toHaveClass("py-6");
  });
});

describe("ErrorState", () => {
  it("is an alert in red words with Try again", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ErrorState title="This list could not load" onRetry={onRetry} />);
    const alert = screen.getByRole("alert");
    expect(screen.getByText("This list could not load")).toHaveClass("text-sm", "font-medium", "text-danger");
    expect(alert).toHaveClass("py-11", "text-center");
    const retry = screen.getByRole("button", { name: "Try again" });
    expect(retry).toHaveClass("h-control", "border-line-strong");
    await user.click(retry);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("never shows the technical text", () => {
    render(<ErrorState error={new Error("ECONNRESET")} />);
    expect(screen.queryByText("ECONNRESET")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("This could not load");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("inline says it in one red line with a small Try again beside it", () => {
    render(<ErrorState size="inline" title="Could not load the history" onRetry={() => {}} />);
    expect(screen.getByRole("alert")).toHaveClass("text-left", "flex-wrap");
    expect(screen.getByRole("button", { name: "Try again" })).toHaveClass("h-control-sm");
  });
});
