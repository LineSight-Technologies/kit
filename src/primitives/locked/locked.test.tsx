import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Locked, lockedReason } from "./locked";

describe("Locked", () => {
  it("writes the reason", () => {
    expect(lockedReason("approve bills")).toBe("You don't have access to: approve bills");
  });

  it("desk: the control is disabled and inert; the wrapper is focusable and named", async () => {
    const onClick = vi.fn();
    render(
      <Locked action="approve bills">
        <button onClick={onClick}>Approve bill</button>
      </Locked>,
    );
    const btn = screen.getByRole("button", { name: "Approve bill" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("tabindex", "-1");
    const wrapper = screen.getByLabelText("You don't have access to: approve bills");
    expect(wrapper).toHaveAttribute("tabindex", "0");
    expect(wrapper).toHaveClass("cursor-not-allowed");
    await userEvent.click(wrapper);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("desk: the small black lock shows on pointing or focus", () => {
    const { container } = render(
      <Locked action="approve bills">
        <button>Approve bill</button>
      </Locked>,
    );
    const lock = container.querySelector('[data-locked] > span[aria-hidden="true"]');
    expect(lock).toHaveClass("hidden", "group-hover/locked:flex", "group-focus/locked:flex", "bg-accent", "text-accent-fg", "rounded-full", "size-4");
  });

  it("floor: a disabled fieldset and the reason written under it", () => {
    render(
      <Locked action="move coils" size="floor">
        <button>Move coil</button>
      </Locked>,
    );
    expect(screen.getByRole("button", { name: "Move coil" })).toBeDisabled();
    expect(screen.getByText("You don't have access to: move coils")).toBeInTheDocument();
  });

  it("not locked: renders the control untouched", () => {
    render(
      <Locked action="approve bills" locked={false}>
        <button>Approve bill</button>
      </Locked>,
    );
    expect(screen.getByRole("button", { name: "Approve bill" })).toBeEnabled();
    expect(screen.queryByLabelText(/You don't have access/)).not.toBeInTheDocument();
  });

  it("forwards ref", () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <Locked ref={ref} action="move coils" size="floor">
        <button>Move coil</button>
      </Locked>,
    );
    expect(ref.current).toHaveAttribute("data-locked");
  });
});
