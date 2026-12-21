import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Plus } from "lucide-react";
import { Button } from "./button";

describe("Button", () => {
  it("renders a type=button with the primary variant by default", () => {
    render(<Button>Save</Button>);
    const btn = screen.getByRole("button", { name: "Save" });
    expect(btn).toHaveAttribute("type", "button");
    expect(btn).toHaveClass("bg-accent", "h-control");
  });

  it.each([
    ["outline", "border-line-strong"],
    ["outline", "bg-surface-card"],
    ["ghost", "hover:bg-surface-2"],
    ["danger", "bg-danger"],
    ["warn", "bg-warn"],
  ] as const)("applies the %s variant (%s)", (variant, cls) => {
    render(<Button variant={variant}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(cls);
  });

  it("primary is the black main button with semibold words", () => {
    render(<Button>Save bill</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-accent", "text-accent-fg", "font-semibold", "shadow-ls-1");
  });

  it("deprecated secondary renders as outline", () => {
    render(<Button variant="secondary">Save draft</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toHaveClass("border-line-strong", "bg-surface-card");
    expect(btn).not.toHaveClass("bg-surface-3");
  });

  it("deprecated link renders the text-link look with no control height", () => {
    render(<Button variant="link">Open order</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toHaveClass("text-link", "h-auto", "px-0");
    expect(btn).not.toHaveClass("h-control");
  });

  it("disabled fades to 40%", () => {
    render(<Button disabled>Approve</Button>);
    expect(screen.getByRole("button")).toHaveClass("disabled:opacity-40");
  });

  it.each([
    ["sm", "h-control-sm"],
    ["md", "h-control"],
    ["lg", "h-11"],
    ["floor", "h-control-floor-lg"],
  ] as const)("applies size %s", (size, cls) => {
    render(<Button size={size}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(cls);
  });

  it("grows for a finger under 1024px", () => {
    render(<Button>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("max-lg:min-h-11");
  });

  it("floor sizes draw 20px icons", () => {
    render(<Button size="floor" leadingIcon={<Plus />}>Add line</Button>);
    expect(screen.getByRole("button")).toHaveClass("[&_svg]:size-5");
  });

  it("fullWidth stretches", () => {
    render(<Button fullWidth>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("w-full");
  });

  it("className wins over variant classes", () => {
    render(<Button className="bg-surface">Go</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toHaveClass("bg-surface");
    expect(btn).not.toHaveClass("bg-accent");
  });

  it("forwards the ref", () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Go</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("renders leading and trailing icons aria-hidden", () => {
    const { container } = render(
      <Button leadingIcon={<Plus data-testid="lead" />} trailingIcon={<Plus data-testid="trail" />}>
        New order
      </Button>,
    );
    expect(screen.getByTestId("lead").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByTestId("trail").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("svg")).toHaveLength(2);
  });

  it("loading disables, sets aria-busy and shows a spinner in the icon slot", () => {
    render(
      <Button loading leadingIcon={<Plus data-testid="lead" />}>
        Saving
      </Button>,
    );
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByTestId("lead")).not.toBeInTheDocument();
  });

  it("loading shows the spinner and the loadingText words", () => {
    render(
      <Button loading loadingText="Saving…">
        Save
      </Button>,
    );
    const btn = screen.getByRole("button");
    expect(btn).toHaveTextContent("Saving…");
    expect(btn).not.toHaveTextContent(/^Save$/);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("a busy button keeps its full colour", () => {
    render(<Button loading>Save</Button>);
    expect(screen.getByRole("button")).toHaveClass("disabled:opacity-100");
    expect(screen.getByRole("button")).not.toHaveClass("disabled:opacity-40");
  });

  it("loading without loadingText keeps the label visible", () => {
    render(<Button loading>Generate schedule</Button>);
    expect(screen.getByText("Generate schedule")).not.toHaveClass("invisible");
  });

  it("does not fire onClick while disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("is keyboard operable", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("asChild renders the child element with button classes", () => {
    render(
      <Button asChild variant="outline">
        <a href="/orders/1">View order</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "View order" });
    expect(link).toHaveClass("border-line-strong", "rounded-md");
    expect(link).toHaveAttribute("href", "/orders/1");
  });
});
