import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SuggestedValue } from "./suggested-value";

describe("SuggestedValue", () => {
  it("reads in small gray words with an orange Use that calls onUse", async () => {
    const onUse = vi.fn();
    const { container } = render(<SuggestedValue value="$0.5200" source="contract" onUse={onUse} />);
    expect(container.firstElementChild).toHaveClass("text-xs", "text-fg-3");
    expect(container.firstElementChild).toHaveTextContent("Suggested $0.5200 — contract");
    const use = screen.getByRole("button", { name: "Use" });
    expect(use).toHaveClass("text-link", "font-semibold");
    await userEvent.click(use);
    expect(onUse).toHaveBeenCalledOnce();
  });

  it("forwards ref and takes its words", () => {
    const ref = React.createRef<HTMLParagraphElement>();
    render(<SuggestedValue ref={ref} value="$1" onUse={() => {}} label="Sugerido" useLabel="Usar" />);
    expect(ref.current).toHaveTextContent("Sugerido $1");
    expect(screen.getByRole("button", { name: "Usar" })).toBeInTheDocument();
  });
});
