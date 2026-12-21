import * as React from "react";
import { render, screen } from "@testing-library/react";
import { Kbd, KbdGroup, KbdShortcut, formatShortcut } from "./kbd";

describe("Kbd", () => {
  it("renders a <kbd> chip", () => {
    render(<Kbd>⌘K</Kbd>);
    const el = screen.getByText("⌘K");
    expect(el.tagName).toBe("KBD");
    expect(el).toHaveClass("border-line", "bg-surface-2", "text-fg-3", "font-sans", "text-2xs", "tabular-nums", "rounded-md");
  });

  it("className wins and ref forwards", () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <Kbd ref={ref} className="bg-surface">
        Esc
      </Kbd>,
    );
    expect(ref.current?.tagName).toBe("KBD");
    expect(ref.current).toHaveClass("bg-surface");
    expect(ref.current).not.toHaveClass("bg-surface-2");
  });

  it("KbdGroup lays keys out in a row", () => {
    render(
      <KbdGroup data-testid="g">
        <Kbd>G</Kbd>
        <Kbd>O</Kbd>
      </KbdGroup>,
    );
    const g = screen.getByTestId("g");
    expect(g).toHaveClass("inline-flex", "gap-1");
    expect(g.querySelectorAll("kbd")).toHaveLength(2);
  });
});

describe("KbdShortcut", () => {
  it("formats ⌘K on a Mac and Ctrl K elsewhere", () => {
    expect(formatShortcut("mod+k", "mac")).toBe("⌘K");
    expect(formatShortcut("mod+k", "other")).toBe("Ctrl K");
    expect(formatShortcut("shift+enter", "other")).toBe("Shift ↵");
    expect(formatShortcut("shift+enter", "mac")).toBe("⇧↵");
  });

  it("renders a Kbd for the forced platform", () => {
    render(
      <>
        <KbdShortcut keys="mod+k" platform="mac" />
        <KbdShortcut keys="mod+k" platform="other" />
      </>,
    );
    expect(screen.getByText("⌘K").tagName).toBe("KBD");
    expect(screen.getByText("Ctrl K").tagName).toBe("KBD");
  });
});
