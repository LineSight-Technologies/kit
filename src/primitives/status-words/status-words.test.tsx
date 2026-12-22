import * as React from "react";
import { render, screen } from "@testing-library/react";
import { CheckResult, FactList, PresenceText, ProgressText, RefMarker, StateIcon } from "./status-words";

describe("StateIcon", () => {
  it.each([
    ["success", "text-success"],
    ["warn", "text-warn"],
    ["danger", "text-danger"],
  ] as const)("%s is colored and hidden without a label", (tone, cls) => {
    const { container } = render(<StateIcon tone={tone} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveClass(cls, "size-3.5");
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("a label makes it an image with a name", () => {
    render(<StateIcon tone="danger" label="Hard stop" />);
    expect(screen.getByRole("img", { name: "Hard stop" })).toBeInTheDocument();
  });

  it("each tone draws a different icon", () => {
    const html = (["success", "warn", "danger"] as const).map((t) => render(<StateIcon tone={t} />).container.innerHTML);
    expect(new Set(html).size).toBe(3);
  });
});

describe("CheckResult", () => {
  it.each([
    ["pass", "text-success"],
    ["warn", "text-warn"],
    ["fail", "text-danger"],
  ] as const)("%s renders colored words with an icon", (result, cls) => {
    const { container } = render(<CheckResult result={result}>Fits the order</CheckResult>);
    const el = screen.getByText("Fits the order");
    expect(el).toHaveClass(cls, "font-medium");
    expect(el).toHaveAttribute("data-result", result);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("fail uses an ×, not the no-entry sign", () => {
    const fail = render(<CheckResult result="fail">x</CheckResult>).container.querySelector("svg")!;
    const ban = render(<StateIcon tone="danger" />).container.querySelector("svg")!;
    expect(fail.innerHTML).not.toBe(ban.innerHTML);
  });

  it("forwards ref and className", () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<CheckResult ref={ref} result="pass" className="text-xs" />);
    expect(ref.current).toHaveClass("text-xs");
  });
});

describe("ProgressText", () => {
  it("green when complete", () => {
    render(<ProgressText done={5} total={5} unit="coils" />);
    expect(screen.getByText("5 of 5 coils")).toHaveClass("text-success", "tabular-nums");
  });

  it("amber when short, including none yet", () => {
    render(
      <>
        <ProgressText done={2} total={5} unit="coils" />
        <ProgressText done={0} total={3} />
      </>,
    );
    expect(screen.getByText("2 of 5 coils")).toHaveClass("text-warn");
    expect(screen.getByText("0 of 3")).toHaveClass("text-warn");
  });

  it("gray when there is nothing to count", () => {
    render(<ProgressText done={0} total={0} unit="coils" />);
    expect(screen.getByText("0 of 0 coils")).toHaveClass("text-fg-2");
  });
});

describe("FactList", () => {
  it("joins facts with hidden dots and skips empty ones", () => {
    const { container } = render(
      <FactList>
        Credit hold
        {null}
        {false}
        {""}
        <span>PVC clear</span>
      </FactList>,
    );
    const dots = container.querySelectorAll('[aria-hidden="true"]');
    expect(dots).toHaveLength(1);
    expect(dots[0]).toHaveTextContent("·");
    expect(container.firstElementChild).toHaveClass("text-fg-2");
  });
});

describe("RefMarker", () => {
  it("reads · Ref 533 in gray", () => {
    const { container } = render(<RefMarker value="533" />);
    expect(container.firstElementChild).toHaveTextContent("· Ref 533");
    expect(container.firstElementChild).toHaveClass("text-fg-3", "font-normal");
  });

  it("takes another label", () => {
    const { container } = render(<RefMarker value="18360" label="Tag" />);
    expect(container.firstElementChild).toHaveTextContent("· Tag 18360");
  });
});

describe("PresenceText", () => {
  it("amber words with a people icon, never under a minute", () => {
    const { container } = render(<PresenceText name="Sam" minutes={0} />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveClass("text-warn", "font-semibold", "text-xs");
    expect(el).toHaveAttribute("title", "Sam has this open · 1 min");
    expect(el.querySelector("svg")).toBeInTheDocument();
  });

  it("your own reads you, in gray", () => {
    render(<PresenceText mine />);
    expect(screen.getByText("you")).toHaveClass("text-fg-3");
  });
});
