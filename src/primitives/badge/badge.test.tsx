import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Badge } from "./badge";
import { StatusBadge, StatusText, getStatus, normaliseStatus, registerStatus, sentenceCaseStatus, statusWordTone, titleCaseStatus } from "./status";

describe("Badge", () => {
  it("renders the gray pill by default: beige fill, beige hairline, gray words", () => {
    render(<Badge>HDG</Badge>);
    const el = screen.getByText("HDG");
    expect(el).toHaveClass("bg-surface-2", "border-line", "text-fg-2", "font-normal", "h-6", "text-xs", "rounded-full");
  });

  it.each([
    ["soft", "success", "bg-success-soft"],
    ["solid", "success", "bg-success"],
    ["outline", "success", "border-current"],
    ["outline", "neutral", "border-line-strong"],
    ["soft", "warn", "bg-warn-soft"],
    ["solid", "danger", "bg-danger"],
    ["soft", "toll", "bg-toll-soft"],
  ] as const)("variant=%s tone=%s applies %s", (variant, tone, cls) => {
    render(
      <Badge variant={variant} tone={tone}>
        x
      </Badge>,
    );
    expect(screen.getByText("x")).toHaveClass(cls);
  });

  it.each([
    ["sm", ["h-5", "text-2xs"]],
    ["md", ["h-6", "text-xs"]],
    ["floor", ["h-7", "text-sm"]],
  ] as const)("size %s", (size, classes) => {
    render(<Badge size={size}>x</Badge>);
    expect(screen.getByText("x")).toHaveClass(...classes);
  });

  it("shape tag has 4px corners", () => {
    render(<Badge shape="tag">x</Badge>);
    expect(screen.getByText("x")).toHaveClass("rounded-sm");
    expect(screen.getByText("x")).not.toHaveClass("rounded-full");
  });

  it("renders a leading dot when asked", () => {
    const { container } = render(<Badge dot>Open</Badge>);
    const dot = container.querySelector('[aria-hidden="true"]');
    expect(dot).toHaveClass("bg-current", "rounded-full");
  });

  it("onRemove adds a named × that calls it", async () => {
    const onRemove = vi.fn();
    render(
      <Badge onRemove={onRemove} removeLabel="Remove filter Status">
        Status: Open
      </Badge>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove filter Status" }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(screen.getByText("Status: Open")).toHaveClass("pr-1.5");
  });

  it("className wins and ref forwards", () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(
      <Badge ref={ref} className="bg-surface">
        x
      </Badge>,
    );
    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    expect(ref.current).toHaveClass("bg-surface");
    expect(ref.current).not.toHaveClass("bg-surface-2");
  });

  it("asChild renders the child with badge classes", () => {
    render(
      <Badge asChild tone="warn">
        <a href="/orders?status=open">Open</a>
      </Badge>,
    );
    expect(screen.getByRole("link", { name: "Open" })).toHaveClass("bg-warn-soft");
  });
});

describe("status registry", () => {
  it("normalizes keys", () => {
    expect(normaliseStatus(" In Progress ")).toBe("in_progress");
    expect(normaliseStatus("on-hold")).toBe("on_hold");
    expect(normaliseStatus("ON_HOLD")).toBe("on_hold");
  });

  it("title-cases (kept) and sentence-cases (labels)", () => {
    expect(titleCaseStatus("in_progress")).toBe("In Progress");
    expect(sentenceCaseStatus("IN_PRODUCTION")).toBe("In production");
    expect(sentenceCaseStatus("awaiting-qc")).toBe("Awaiting qc");
  });

  it.each([
    ["open", "neutral"],
    ["in_progress", "neutral"],
    ["Completed", "neutral"],
    ["paid", "neutral"],
    ["CANCELED", "neutral"],
    ["cancelled", "neutral"],
    ["credit hold", "warn"],
    ["on hold", "warn"],
    ["overdue", "warn"],
    ["blocked", "danger"],
    ["failed", "danger"],
    ["passed", "success"],
    ["matched", "success"],
  ] as const)("%s → %s", (status, tone) => {
    expect(getStatus(status).tone).toBe(tone);
  });

  it("British cancelled reads Canceled", () => {
    expect(getStatus("Cancelled").label).toBe("Canceled");
  });

  it("falls back to neutral with the raw text in sentence case", () => {
    expect(getStatus("re-slit requested")).toEqual({ tone: "neutral", label: "Re slit requested" });
  });

  it("registerStatus adds and overrides, with normalized keys", () => {
    registerStatus({ "Awaiting QC": { tone: "warn", label: "Awaiting QC" }, draft: { tone: "warn" } });
    expect(getStatus("awaiting_qc")).toEqual({ tone: "warn", label: "Awaiting QC" });
    expect(getStatus("draft").tone).toBe("warn");
    registerStatus({ draft: { tone: "neutral" } });
  });

  it("only success, warn and danger carry meaning", () => {
    expect(statusWordTone("info")).toBe("neutral");
    expect(statusWordTone("accent")).toBe("neutral");
    expect(statusWordTone("toll")).toBe("neutral");
    expect(statusWordTone("warn")).toBe("warn");
  });
});

describe("StatusBadge", () => {
  it("renders plain gray words, no pill and no dot, with data-status", () => {
    render(<StatusBadge status="in-production" />);
    const el = screen.getByText("In production");
    expect(el).toHaveClass("text-fg-2", "font-normal");
    expect(el.className).not.toMatch(/rounded|bg-|h-6|text-xs/);
    expect(el).toHaveAttribute("data-status", "in_production");
    expect(el.querySelector('[aria-hidden="true"]')).not.toBeInTheDocument();
  });

  it("amber words for what may be approved or gone past, red for a hard stop", () => {
    render(
      <>
        <StatusBadge status="credit_hold" />
        <StatusBadge status="blocked" />
      </>,
    );
    expect(screen.getByText("Credit hold")).toHaveClass("text-warn", "font-medium");
    expect(screen.getByText("Blocked")).toHaveClass("text-danger", "font-medium");
  });

  it("an info registration renders as gray words", () => {
    registerStatus({ quoted_info: { tone: "info", label: "Quoted" } });
    render(<StatusBadge status="quoted_info" />);
    expect(screen.getByText("Quoted")).toHaveClass("text-fg-2");
  });

  it("still accepts the old variant, size and dot props, and ignores them", () => {
    render(<StatusBadge status="shipped" variant="solid" size="sm" dot />);
    const el = screen.getByText("Shipped");
    expect(el).toHaveClass("text-fg-2");
    expect(el).not.toHaveClass("bg-success", "h-5");
  });

  it("forwards ref and className", () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<StatusBadge ref={ref} status="open" className="text-label" />);
    expect(ref.current).toHaveTextContent("Open");
  });
});

describe("StatusText", () => {
  it("muted={false} lets plain words take the field value color", () => {
    render(<StatusText status="in_production" muted={false} />);
    const el = screen.getByText("In production");
    expect(el).not.toHaveClass("text-fg-2");
    expect(el.className).not.toMatch(/text-/);
  });

  it("tone + children for free words; icon adds the color's icon", () => {
    const { container } = render(
      <StatusText tone="danger" icon>
        Needs attention
      </StatusText>,
    );
    const el = screen.getByText("Needs attention");
    expect(el).toHaveClass("text-danger", "inline-flex");
    expect(container.querySelector("svg")).toHaveAttribute("data-tone", "danger");
  });

  it("no icon for gray words", () => {
    const { container } = render(<StatusText icon>Setting up now</StatusText>);
    expect(container.querySelector("svg")).not.toBeInTheDocument();
  });

  it("tone overrides the map", () => {
    render(<StatusText status="open" tone="warn" />);
    expect(screen.getByText("Open")).toHaveClass("text-warn");
  });

  it("asChild renders a link with the words' color", () => {
    render(
      <StatusText asChild tone="warn">
        <a href="#hold">Credit hold</a>
      </StatusText>,
    );
    expect(screen.getByRole("link", { name: "Credit hold" })).toHaveClass("text-warn");
  });
});
