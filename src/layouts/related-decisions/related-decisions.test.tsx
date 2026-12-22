import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DecisionWorkspace, RelatedDecisionRail } from "./related-decisions";

const order = { key: "order" };
const choice = {
  title: "Related Decisions", hideLabel: "Hide related decisions", items: [order],
  disabled: false, active: [], overview: () => "Sales order", highlight: vi.fn(), toggle: vi.fn(),
};

describe("Related Decisions", () => {
  it("retains the host draft when permission or evidence changes", async () => {
    const user = userEvent.setup();
    function Host({ evidence }: { evidence?: string }) {
      return (
        <DecisionWorkspace enabled={!!evidence}>
          <input aria-label="Part" />
          <RelatedDecisionRail {...choice} items={[]} evidence={evidence} />
        </DecisionWorkspace>
      );
    }
    const { rerender } = render(<Host />);
    await user.type(screen.getByRole("textbox"), "P-78");
    expect(screen.queryByRole("complementary")).toBeNull();
    rerender(<Host evidence="Original message" />);
    expect(screen.getByRole("complementary")).toHaveTextContent("Original message");
    expect(screen.getByRole("textbox")).toHaveValue("P-78");
    expect(screen.queryByText("Sales order")).toBeNull();
  });

  it("delegates a selection once and disables current and busy decisions", async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    const { rerender } = render(<RelatedDecisionRail {...choice} toggle={toggle} />);
    const action = screen.getByRole("button", { name: "Sales order" });
    await user.click(action);
    expect(toggle).toHaveBeenCalledWith("order");
    rerender(<RelatedDecisionRail {...choice} toggle={toggle} current={order} />);
    expect(action).toHaveAttribute("aria-current", "page");
    expect(action).toBeDisabled();
    rerender(<RelatedDecisionRail {...choice} toggle={toggle} disabled />);
    await user.click(action);
    expect(toggle).toHaveBeenCalledTimes(1);
  });
});
