import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KitLabelsProvider } from "../../lib/labels";
import { Field } from "../field/field";
import { PasswordInput } from "./password-input";

describe("PasswordInput", () => {
  it("hides what is typed until the eye is pressed, and hides it again", async () => {
    const user = userEvent.setup();
    render(
      <Field label="Password">
        <PasswordInput />
      </Field>,
    );
    const box = screen.getByLabelText("Password");
    expect(box).toHaveAttribute("type", "password");
    expect(box).toHaveAttribute("autocomplete", "current-password");
    await user.type(box, "s3cret");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(box).toHaveAttribute("type", "text");
    expect(box).toHaveValue("s3cret");
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(box).toHaveAttribute("type", "password");
  });

  it("the eye stays out of the Tab order", async () => {
    const user = userEvent.setup();
    render(
      <>
        <PasswordInput aria-label="Password" />
        <input aria-label="Next" />
      </>,
    );
    await user.click(screen.getByLabelText("Password"));
    await user.tab();
    expect(screen.getByLabelText("Next")).toHaveFocus();
    expect(screen.getByRole("button", { name: "Show password" })).toHaveAttribute("tabindex", "-1");
  });

  it("is the kit's text box: sizes, a floor Field, disabled, ref", () => {
    const ref = React.createRef<HTMLInputElement>();
    const { rerender } = render(<PasswordInput ref={ref} aria-label="Password" autoComplete="new-password" />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current).toHaveAttribute("autocomplete", "new-password");
    expect(ref.current!.parentElement).toHaveClass("h-control");
    rerender(
      <Field label="Password" size="floor">
        <PasswordInput disabled />
      </Field>,
    );
    expect(screen.getByLabelText("Password").parentElement).toHaveClass("h-control-floor");
    expect(screen.getByRole("button", { name: "Show password" })).toHaveClass("size-10");
    expect(screen.getByRole("button", { name: "Show password" })).toBeDisabled();
    expect(screen.getByLabelText("Password")).toBeDisabled();
  });

  it("takes its words from the kit's labels; props still win", () => {
    const { rerender } = render(
      <KitLabelsProvider labels={{ showPassword: "Mostrar contraseña" }}>
        <PasswordInput aria-label="Contraseña" />
      </KitLabelsProvider>,
    );
    expect(screen.getByRole("button", { name: "Mostrar contraseña" })).toBeInTheDocument();
    rerender(
      <KitLabelsProvider labels={{ showPassword: "Mostrar contraseña" }}>
        <PasswordInput aria-label="Contraseña" showLabel="Ver" />
      </KitLabelsProvider>,
    );
    expect(screen.getByRole("button", { name: "Ver" })).toBeInTheDocument();
  });
});
