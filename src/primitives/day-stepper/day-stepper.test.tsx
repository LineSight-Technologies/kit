import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KitLabelsProvider } from "../../lib/labels";
import { DayStepper, addDays } from "./day-stepper";

function Harness({ initial = "2026-12-21", step, size }: { initial?: string; step?: number; size?: "md" | "floor" }) {
  const [day, setDay] = React.useState(initial);
  return <DayStepper value={day} onChange={setDay} today="2026-12-21" step={step} size={size} />;
}

describe("addDays", () => {
  it("moves on the calendar across months, years and the daylight-saving change", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-03-07", 1)).toBe("2026-03-08");
    expect(addDays("2026-03-08", 1)).toBe("2026-03-09");
    expect(addDays("2026-11-01", 7)).toBe("2026-11-08");
  });
});

describe("DayStepper", () => {
  it("draws back arrow, date box, forward arrow and Today, in that order", () => {
    render(<Harness />);
    const group = screen.getByRole("group");
    const parts = Array.from(group.children);
    expect(parts.map((p) => p.getAttribute("aria-label") ?? p.textContent)).toEqual(["Previous day", "Day", "Next day", "Today"]);
    expect(screen.getByRole("button", { name: "Today" })).toHaveClass("border-line-strong");
    expect(screen.getByRole("button", { name: "Today" })).toHaveAttribute("aria-current", "date");
  });

  it("steps by a day, or by the view's width, and Today comes back", async () => {
    const user = userEvent.setup();
    render(<Harness step={3} />);
    const box = screen.getByLabelText("Day");
    await user.click(screen.getByRole("button", { name: "Next day" }));
    expect(box).toHaveValue("2026-12-24");
    expect(screen.getByRole("button", { name: "Today" })).not.toHaveAttribute("aria-current");
    await user.click(screen.getByRole("button", { name: "Previous day" }));
    await user.click(screen.getByRole("button", { name: "Previous day" }));
    expect(box).toHaveValue("2026-12-18");
    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(box).toHaveValue("2026-12-21");
    fireEvent.change(box, { target: { value: "2027-01-05" } });
    expect(box).toHaveValue("2027-01-05");
    // Clearing the box does not clear the day.
    fireEvent.change(box, { target: { value: "" } });
    expect(screen.getByRole("button", { name: "Today" })).not.toHaveAttribute("aria-current");
  });

  it("floor size is 48px everywhere: arrows, date box and Today", () => {
    render(<Harness size="floor" />);
    for (const name of ["Previous day", "Next day", "Today"]) {
      const b = screen.getByRole("button", { name });
      expect(b).toHaveClass("h-control-floor");
      expect(b).not.toHaveClass("h-control-floor-lg");
    }
    expect(screen.getByRole("button", { name: "Next day" })).toHaveClass("w-12");
    expect(screen.getByLabelText("Day")).toHaveClass("h-control-floor");
  });

  it("takes its words from the kit's labels, and props still win", () => {
    render(
      <KitLabelsProvider labels={{ previousDay: "Día anterior", nextDay: "Día siguiente", today: "Hoy", day: "Día" }}>
        <DayStepper value="2026-12-21" today="2026-12-21" onChange={() => {}} nextLabel="Later" />
      </KitLabelsProvider>,
    );
    expect(screen.getByRole("button", { name: "Día anterior" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Later" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hoy" })).toBeInTheDocument();
    expect(screen.getByLabelText("Día")).toBeInTheDocument();
  });

  it("disabled turns every part off", () => {
    render(<DayStepper value="2026-12-21" today="2026-12-21" onChange={() => {}} disabled />);
    for (const b of screen.getAllByRole("button")) expect(b).toBeDisabled();
    expect(screen.getByLabelText("Day")).toBeDisabled();
  });
});
