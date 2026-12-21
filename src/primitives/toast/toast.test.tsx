import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster, notify, toast } from "./toast";

// sonner's swipe handling calls pointer capture, which jsdom does not implement.
if (!Element.prototype.setPointerCapture) Element.prototype.setPointerCapture = () => {};

afterEach(() => {
  act(() => {
    toast.dismiss();
  });
});

describe("Toast", () => {
  it("shows an error as the solid red box with no icon", async () => {
    render(<Toaster />);
    act(() => {
      notify.error("Could not save SO 10234", { description: "Try again." });
    });
    const item = await screen.findByText("Could not save SO 10234");
    const li = item.closest("li");
    expect(li).toHaveClass("bg-danger", "text-fg-inverse", "rounded-md", "p-6");
    expect(screen.getByText("Try again.")).toBeInTheDocument();
  });

  it("has an X that closes it", async () => {
    const user = userEvent.setup();
    render(<Toaster />);
    act(() => {
      notify.error("Printer offline");
    });
    await screen.findByText("Printer offline");
    await user.click(screen.getByRole("button", { name: /close/i }));
    await waitFor(() => expect(screen.queryByText("Printer offline")).not.toBeInTheDocument());
  });

  it("renders an action and calls it", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Toaster />);
    act(() => {
      notify.error("Printer offline", { action: { label: "Retry", onClick } });
    });
    await user.click(await screen.findByRole("button", { name: "Retry" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("success, info, warning and loading show nothing", async () => {
    render(<Toaster />);
    act(() => {
      expect(notify.success("Coil M410074 archived")).toBe("");
      notify.info("ERP sync finished");
      notify.warning("SL-62 is over capacity");
      notify.loading("Generating schedule");
    });
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText("Coil M410074 archived")).not.toBeInTheDocument();
    expect(screen.queryByText("ERP sync finished")).not.toBeInTheDocument();
    expect(screen.queryByText("SL-62 is over capacity")).not.toBeInTheDocument();
    expect(screen.queryByText("Generating schedule")).not.toBeInTheDocument();
  });

  it("promise shows only the error", async () => {
    render(<Toaster />);
    let reject!: (e: Error) => void;
    const p = new Promise<number>((_, r) => (reject = r));
    act(() => {
      void notify.promise(p, { loading: "Saving…", success: "Saved", error: "Save failed" }).catch(() => {});
    });
    expect(screen.queryByText("Saving…")).not.toBeInTheDocument();
    await act(async () => {
      reject(new Error("x"));
      await p.catch(() => {});
    });
    expect(await screen.findByText("Save failed")).toBeInTheDocument();
  });

  it("re-exports sonner's toast", () => {
    expect(typeof toast).toBe("function");
    expect(typeof toast.dismiss).toBe("function");
  });
});
