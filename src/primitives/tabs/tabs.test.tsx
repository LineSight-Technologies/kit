import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

function Demo(props: { variant?: "underline" | "pill" }) {
  return (
    <Tabs defaultValue="orders">
      <TabsList variant={props.variant} data-testid="list">
        <TabsTrigger value="orders" count={12}>
          Orders
        </TabsTrigger>
        <TabsTrigger value="coils">Coils</TabsTrigger>
        <TabsTrigger value="history" disabled>
          History
        </TabsTrigger>
      </TabsList>
      <TabsContent value="orders">Open orders</TabsContent>
      <TabsContent value="coils">Coils in stock</TabsContent>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("renders a tablist with the default tab active and its panel visible", () => {
    render(<Demo />);
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Orders/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Open orders")).toBeInTheDocument();
    expect(screen.queryByText("Coils in stock")).not.toBeInTheDocument();
  });

  it("underline is the default variant: 14px gray words, the chosen tab semibold and black with a 2px line", () => {
    render(<Demo />);
    expect(screen.getByTestId("list")).toHaveClass("h-10", "gap-5", "text-fg-3", "overflow-x-auto");
    expect(screen.getByTestId("list")).toHaveAttribute("data-variant", "underline");
    expect(screen.getByRole("tab", { name: /Orders/ })).toHaveClass(
      "text-sm",
      "font-medium",
      "border-b-2",
      "data-[state=active]:border-accent",
      "data-[state=active]:font-semibold",
      "data-[state=active]:text-fg",
    );
  });

  it("pill (deprecated) draws the joined strip, the chosen part black", () => {
    render(<Demo variant="pill" />);
    expect(screen.getByTestId("list")).toHaveClass("h-control-sm", "rounded-md", "border", "border-line", "bg-surface-card");
    expect(screen.getByRole("tab", { name: /Orders/ })).toHaveClass("text-xs", "data-[state=active]:bg-accent", "data-[state=active]:text-accent-fg");
  });

  it("writes the count in brackets after the label, in the label's color", () => {
    render(<Demo />);
    const tab = screen.getByRole("tab", { name: /Orders/ });
    expect(tab).toHaveTextContent("Orders(12)");
    const count = tab.querySelector("[data-count]")!;
    expect(count).toHaveTextContent("(12)");
    expect(count).toHaveClass("tabular-nums");
    expect(count).not.toHaveClass("text-fg-3");
  });

  it("an attention tab shows its count as the orange number, nothing else does", () => {
    render(
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all" count={1204}>
            All
          </TabsTrigger>
          <TabsTrigger value="approve" count={3} attention>
            To approve
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    expect(screen.getByRole("tab", { name: /All/ })).toHaveTextContent("All(1,204)");
    const bubble = screen.getByRole("tab", { name: /To approve/ }).querySelector("[data-attention]")!;
    expect(bubble).toHaveTextContent(/^3$/);
    expect(bubble).toHaveClass("bg-attention", "text-attention-fg", "rounded-full", "text-2xs");
  });

  it("floor size: a 48px row with 16px words", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList size="floor" data-testid="list">
          <TabsTrigger value="a">Slit</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    expect(screen.getByTestId("list")).toHaveClass("h-control-floor");
    expect(screen.getByTestId("list")).toHaveAttribute("data-size", "floor");
    expect(screen.getByRole("tab", { name: "Slit" })).toHaveClass("text-base");
  });

  it("switches with click and arrow keys, skipping disabled", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("tab", { name: "Coils" }));
    expect(screen.getByText("Coils in stock")).toBeInTheDocument();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: /Orders/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "History" })).toBeDisabled();
  });

  it("className wins and ref forwards", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Tabs defaultValue="a">
        <TabsList ref={ref} className="gap-8">
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
        <TabsContent value="a" className="mt-8" data-testid="panel">
          A
        </TabsContent>
      </Tabs>,
    );
    expect(ref.current).toHaveClass("gap-8");
    expect(ref.current).not.toHaveClass("gap-5");
    expect(screen.getByTestId("panel")).toHaveClass("mt-8");
    expect(screen.getByTestId("panel")).not.toHaveClass("mt-5");
  });
});
