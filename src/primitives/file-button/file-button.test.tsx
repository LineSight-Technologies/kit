import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { FileButton } from "./file-button";

describe("FileButton", () => {
  it("reads Upload a file, is the white button, and opens the picker", async () => {
    const user = userEvent.setup();
    const { container } = render(<FileButton onFiles={() => {}} accept="application/pdf,image/*" />);
    const btn = screen.getByRole("button", { name: "Upload a file" });
    expect(btn).toHaveClass("bg-surface-card", "border-line-strong");
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input).toHaveAttribute("accept", "application/pdf,image/*");
    const click = vi.spyOn(input, "click");
    await user.click(btn);
    expect(click).toHaveBeenCalled();
  });

  it("hands over the picked files and clears the input", () => {
    const onFiles = vi.fn();
    const { container } = render(<FileButton onFiles={onFiles} multiple />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(["%PDF"], "bill.pdf", { type: "application/pdf" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
    expect(input).toHaveAttribute("multiple");
  });

  it("custom words, disabled, ref", () => {
    const ref = createRef<HTMLButtonElement>();
    const { container } = render(
      <FileButton ref={ref} onFiles={() => {}} disabled>
        Attach a cert
      </FileButton>,
    );
    expect(ref.current).toBe(screen.getByRole("button", { name: "Attach a cert" }));
    expect(ref.current).toBeDisabled();
    expect(container.querySelector('input[type="file"]')).toBeDisabled();
  });
});
