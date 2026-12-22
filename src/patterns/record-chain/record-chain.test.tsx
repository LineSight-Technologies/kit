import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import { KitLabelsProvider } from "../../lib/labels";
import { RecordChain, RecordChainStep } from "./record-chain";

describe("RecordChain", () => {
  it("lists the steps in order with an arrow between each, the current one black", () => {
    render(
      <RecordChain aria-label="Reject chain">
        <a href="/orders/1">
          <RecordChainStep label="Order" value="SO 10234" />
        </a>
        <RecordChainStep label="Shipment" value="BOL-5521" />
        <RecordChainStep label="Invoice" value="INV-3" />
        <RecordChainStep label="Reject" value="RJ-12" current />
        <RecordChainStep label="Credit memo" />
      </RecordChain>,
    );
    const nav = screen.getByRole("navigation", { name: "Reject chain" });
    const items = within(nav).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "OrderSO 10234",
      "ShipmentBOL-5521",
      "InvoiceINV-3",
      "RejectRJ-12",
      "Credit memonot yet",
    ]);
    // Four arrows between five steps, none after the last.
    expect(nav.querySelectorAll("svg")).toHaveLength(4);
    expect(items[4]!.querySelector("svg")).toBeNull();

    const current = screen.getByText("RJ-12").parentElement!;
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass("bg-accent", "text-accent-fg");
    expect(screen.getByText("INV-3").parentElement).toHaveClass("border-line", "bg-surface-card", "hover:border-line-hover");
    expect(screen.getByText("not yet").parentElement).toHaveClass("border-dashed", "text-fg-3");
    expect(screen.getByText("Invoice")).toHaveClass("text-2xs", "text-fg-3");
    expect(screen.getByText("INV-3")).toHaveClass("font-semibold", "tabular-nums");
    expect(screen.getByRole("link")).toHaveAttribute("href", "/orders/1");
  });

  it("an empty step says the kit's words, or its own", () => {
    render(
      <KitLabelsProvider labels={{ notYet: "todavía no" }}>
        <RecordChain aria-label="Cadena">
          <RecordChainStep label="Factura" />
          <RecordChainStep label="Nota de crédito" value="" empty="ninguna" />
        </RecordChain>
      </KitLabelsProvider>,
    );
    expect(screen.getByText("todavía no")).toBeInTheDocument();
    expect(screen.getByText("ninguna")).toBeInTheDocument();
  });

  it("className lands on the nav; refs forward", () => {
    const nav = React.createRef<HTMLElement>();
    const step = React.createRef<HTMLSpanElement>();
    render(
      <RecordChain ref={nav} aria-label="Chain" className="mt-2">
        <RecordChainStep ref={step} label="Order" value="SO 1" />
      </RecordChain>,
    );
    expect(nav.current).toHaveClass("mt-2", "overflow-x-auto");
    expect(step.current).toBeInstanceOf(HTMLSpanElement);
  });
});
