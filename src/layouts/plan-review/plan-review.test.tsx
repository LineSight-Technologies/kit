import { ReviewIssueLabel } from "../option-review/option-review";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PlanReview, PlanToolbar, ProductionDetails, ProductionRun, ScheduleBoard, ScheduleRun } from "./plan-review";

describe("Plan review", () => {
  it("uses the same authorized action above and below the runs and omits it on a saved record", async () => {
    const click = vi.fn();
    const user = userEvent.setup();
    const details = <ProductionDetails summary="Output" location="Mill" notices="Check gauge" documents="Packet">
      <ProductionRun tag="MC-4458" first material="Master coil" setups="Knife setup" />
    </ProductionDetails>;
    const { container, rerender } = render(
      <PlanReview variant="production" actions={<PlanToolbar primary={<button onClick={click}>Review</button>} />}>
        {details}
      </PlanReview>
    );
    expect(container.textContent).toBe("ReviewOutputMillCheck gaugeMaster coilKnife setupPacketReview");
    const buttons = screen.getAllByRole("button", { name: "Review" });
    expect(buttons).toHaveLength(2);
    for (const button of buttons) await user.click(button);
    expect(click).toHaveBeenCalledTimes(2);
    rerender(<PlanReview variant="production">{details}</PlanReview>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector("[data-production-coil]")).toHaveAttribute("data-production-coil", "MC-4458");
  });

  it("keeps placement, cell addresses and pending choices independent of confirmation", async () => {
    const board = createRef<HTMLDivElement>();
    const select = vi.fn();
    const save = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <PlanReview variant="schedule" label="Schedule" facts="Due tomorrow" constraint="Booked pickup"
        feedback="One move" actions={<button disabled onClick={save}>Confirm</button>}>
        <ScheduleBoard ref={board} label="Board" lineLabel="Line" navigation="This week" busy
          lines={["SL-1", "SL-2"]} days={["Mon", "Tue", "Wed"]} dayLabel={s => s}
          legend={{ label: "Key", proposed: "Proposed", shifted: "Moved", late: "Late", unchanged: "Same", reserved: "Held" }}
          renderCell={(line, day) => line === "SL-2" && day === "Wed" && (
            <ScheduleRun number="WO-25" shifted warning="Late" interval="11 AM" previous="Was 9 AM" onClick={select} />
          )}
        />
      </PlanReview>
    );
    expect(board.current).toHaveAttribute("aria-busy", "true");
    expect(board.current?.querySelectorAll("[data-day]")).toHaveLength(6);
    const cell = board.current!.querySelector('[data-line="SL-2"][data-day="Wed"]')!;
    expect(cell).toHaveTextContent("Was 9 AM");
    await user.click(screen.getByRole("button", { name: /WO-25/ }));
    expect(select).toHaveBeenCalledOnce();
    expect(container.querySelectorAll(".schedule-actions")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    expect(save).not.toHaveBeenCalled();
  });
});

it("names severity in text, groups like issues, and omits an empty group", () => {
  const { container, rerender } = render(<ReviewIssueLabel severity="warning" inline />);
  expect(screen.getByText("Warning")).toBeVisible();
  rerender(<ReviewIssueLabel severity="warning" count={2} />);
  expect(container.textContent).toBe("Warnings");
  rerender(<ReviewIssueLabel severity="error" count={2} />);
  expect(container.textContent).toBe("Errors");
  rerender(<ReviewIssueLabel severity="error" label="Error de validación" />);
  expect(container.textContent).toBe("Error de validación");
  rerender(<ReviewIssueLabel severity="warning" count={0} />);
  expect(container).toBeEmptyDOMElement();
});
