import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { DictationButton } from "./dictation-button";

describe("DictationButton", () => {
  it("idle: a small round mic named for what it fills", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<DictationButton label="Dictate your request" onClick={onClick} />);
    const btn = screen.getByRole("button", { name: "Dictate your request" });
    expect(btn).toHaveClass("rounded-full", "size-8", "text-fg-2");
    expect(btn).toHaveAttribute("aria-pressed", "false");
    await user.click(btn);
    expect(onClick).toHaveBeenCalled();
  });

  it("recording: orange, pressed, and named Stop dictation", () => {
    render(<DictationButton label="Dictate" state="recording" />);
    const btn = screen.getByRole("button", { name: "Stop dictation" });
    expect(btn).toHaveAttribute("aria-pressed", "true");
    expect(btn).toHaveClass("text-link");
  });

  it("working is disabled with a spinner; className and ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<DictationButton ref={ref} label="Dictate" state="working" className="ml-1" />);
    expect(ref.current).toBeDisabled();
    expect(ref.current).toHaveClass("ml-1");
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
});
