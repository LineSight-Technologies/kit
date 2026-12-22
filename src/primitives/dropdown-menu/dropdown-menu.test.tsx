import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pencil, Trash2 } from "lucide-react";
import {
  ActionMenu,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";

function Menu(props: { onEdit?: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Coil C-10422</DropdownMenuLabel>
        <DropdownMenuItem icon={<Pencil />} shortcut="E" onSelect={props.onEdit}>
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive icon={<Trash2 />} data-action="delete-coil">
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe("DropdownMenu", () => {
  it("a DropdownMenuItem passes data-* attributes to its line", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(await screen.findByRole("menuitem", { name: "Delete" })).toHaveAttribute("data-action", "delete-coil");
  });

  it("opens from the trigger and exposes a menu role", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
  });

  it("renders icon, shortcut, 13px rows, and a destructive row drawn like the rest", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const edit = await screen.findByRole("menuitem", { name: /Edit/ });
    expect(edit).toHaveTextContent("E");
    expect(edit.querySelector("svg")).toBeInTheDocument();
    expect(edit).toHaveClass("text-label", "font-medium", "data-[highlighted]:bg-surface-2");
    const del = screen.getByRole("menuitem", { name: /Delete/ });
    expect(del).not.toHaveClass("text-danger");
    expect(del).toHaveClass("data-[highlighted]:bg-surface-2");
    expect(del).toHaveAttribute("data-destructive");
    expect(screen.getByRole("menu")).toHaveClass("bg-surface-card", "rounded-lg", "shadow-ls-2");
  });

  it("selects with keyboard", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(<Menu onEdit={onEdit} />);
    screen.getByRole("button", { name: "Open" }).focus();
    await user.keyboard("{Enter}");
    await screen.findByRole("menu");
    await user.keyboard("{Enter}");
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("checkbox and radio items reflect state", async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked>Show gauge</DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup value="width">
            <DropdownMenuRadioItem value="width">Width</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="weight">Weight</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    expect(await screen.findByRole("menuitemcheckbox", { name: "Show gauge" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menuitemradio", { name: "Width" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menuitemradio", { name: "Weight" })).toHaveAttribute("aria-checked", "false");
    await user.keyboard("{Escape}");
  });

  it("merges className last and forwards ref on content", async () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent ref={ref} className="min-w-64">
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const menu = await screen.findByRole("menu");
    expect(ref.current).toBe(menu);
    expect(menu).toHaveClass("min-w-64", "z-dropdown");
    expect(menu).not.toHaveClass("min-w-44");
  });
});

describe("ActionMenu", () => {
  it("renders a default Actions trigger and items from data", async () => {
    const user = userEvent.setup();
    const archive = vi.fn();
    render(
      <ActionMenu
        items={[
          { label: "Archive", onSelect: archive },
          { separator: true },
          { label: "Delete", destructive: true, onSelect: () => {} },
          { label: "Export", disabled: true, onSelect: () => {} },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Actions" }));
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("separator")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Export" })).toHaveAttribute("aria-disabled", "true");
    await user.click(screen.getByRole("menuitem", { name: "Archive" }));
    expect(archive).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("passes data-* attributes from an item onto its menu line", async () => {
    const user = userEvent.setup();
    render(
      <ActionMenu
        items={[
          { label: "Edit", onSelect: () => {} },
          { label: "Cancel order", "data-action": "cancel-order", "data-testid": "cancel", onSelect: () => {} },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Actions" }));
    const line = await screen.findByRole("menuitem", { name: "Cancel order" });
    expect(line).toHaveAttribute("data-action", "cancel-order");
    expect(screen.getByTestId("cancel")).toBe(line);
    expect(screen.getByRole("menuitem", { name: "Edit" })).not.toHaveAttribute("data-action");
  });

  it("line variant is a 32px ghost three-dot square; record variant a 36px white bordered one", () => {
    const { unmount } = render(<ActionMenu items={[{ label: "One", onSelect: () => {} }]} />);
    const line = screen.getByRole("button", { name: "Actions" });
    expect(line).toHaveClass("size-8");
    expect(line).not.toHaveClass("border");
    expect(line).toHaveAttribute("data-menu-trigger", "line");
    unmount();
    render(<ActionMenu variant="record" items={[{ label: "One", onSelect: () => {} }]} />);
    const record = screen.getByRole("button", { name: "Actions" });
    expect(record).toHaveClass("size-9", "border-line-strong");
  });

  it("floor size makes a 44px trigger and 48px rows", async () => {
    const user = userEvent.setup();
    render(<ActionMenu size="floor" items={[{ label: "Print tags", onSelect: () => {} }]} />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    expect(trigger).toHaveClass("size-11");
    await user.click(trigger);
    expect(await screen.findByRole("menuitem", { name: "Print tags" })).toHaveClass("min-h-control-floor", "text-base");
  });

  it("a locked line shows a lock, does nothing, and shows its reason on a tap", async () => {
    const user = userEvent.setup();
    const onVoid = vi.fn();
    render(
      <ActionMenu
        items={[
          { label: "Print", onSelect: () => {} },
          { label: "Void invoice", locked: "You don't have access to: voiding invoices", onSelect: onVoid },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Actions" }));
    const locked = await screen.findByRole("menuitem", { name: /Void invoice/ });
    expect(locked).toHaveAttribute("aria-disabled", "true");
    expect(locked).toHaveAttribute("data-locked");
    expect(locked).toHaveAttribute("title", "You don't have access to: voiding invoices");
    expect(locked).toHaveClass("opacity-50");
    await user.click(locked);
    expect(onVoid).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByText("You don't have access to: voiding invoices")).toBeInTheDocument();
  });

  it("accepts a custom trigger", async () => {
    const user = userEvent.setup();
    render(<ActionMenu trigger={<button>More</button>} items={[{ label: "One", onSelect: () => {} }]} />);
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(await screen.findByRole("menuitem", { name: "One" })).toBeInTheDocument();
  });
});
