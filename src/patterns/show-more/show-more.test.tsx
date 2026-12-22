import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShowMore } from "./show-more";

function setHeights(scroll: number, client: number) {
  Object.defineProperty(HTMLElement.prototype, "scrollHeight", { configurable: true, get: () => scroll });
  Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, get: () => client });
}

afterEach(() => {
  // @ts-expect-error restore the jsdom defaults
  delete HTMLElement.prototype.scrollHeight;
  // @ts-expect-error restore the jsdom defaults
  delete HTMLElement.prototype.clientHeight;
});

describe("ShowMore", () => {
  it("cuts the text to three lines and offers small orange Show more words when it is longer", async () => {
    setHeights(120, 60);
    const user = userEvent.setup();
    render(<ShowMore>{"Call before delivery.\nDock 3 closes at 2 PM.\nNo partial shipments.\nTag every bundle."}</ShowMore>);
    const text = screen.getByText(/Call before delivery/);
    expect(text).toHaveClass("line-clamp-3", "whitespace-pre-wrap");
    const more = screen.getByRole("button", { name: "Show more" });
    expect(more).toHaveClass("text-xs", "font-medium", "text-link");
    expect(more).toHaveAttribute("aria-expanded", "false");
    await user.click(more);
    expect(text).not.toHaveClass("line-clamp-3");
    await user.click(screen.getByRole("button", { name: "Show less" }));
    expect(text).toHaveClass("line-clamp-3");
  });

  it("shows no button when the text fits", () => {
    setHeights(40, 40);
    render(<ShowMore>Net 30.</ShowMore>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("takes another number of lines, forwards ref and className", () => {
    setHeights(40, 40);
    const ref = React.createRef<HTMLDivElement>();
    render(
      <ShowMore ref={ref} lines={2} className="text-sm">
        Notes
      </ShowMore>,
    );
    expect(screen.getByText("Notes")).toHaveClass("line-clamp-2");
    expect(ref.current).toHaveClass("text-sm");
  });
});
