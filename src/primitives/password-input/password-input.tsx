"use client";

import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";
import { IconButton } from "../icon-button/icon-button";
import { Input, useControlSize, type ControlSize, type InputProps } from "../input/input";

/** The eye's square, by box size: inside the box's own height, bigger on the floor for a finger. */
const eyeClassName: Record<ControlSize, string> = {
  sm: "size-6",
  md: "size-7",
  lg: "size-7",
  floor: "size-10",
  "floor-lg": "size-11",
};

export interface PasswordInputProps extends Omit<InputProps, "type" | "trailing"> {
  /** Spoken name of the eye while the password is hidden. Default, from the kit's words: "Show password". */
  showLabel?: string;
  /** Spoken name of the eye while the password shows. Default "Hide password". */
  hideLabel?: string;
}

/**
 * A password box: the kit's text box with an eye at its right end that shows or hides what was typed. The eye
 * stays out of the Tab order, so Tab still goes from the password to the next field.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ showLabel, hideLabel, size: sizeProp, disabled, autoComplete = "current-password", ...props }, ref) => {
    const labels = useKitLabels();
    const size = useControlSize(sizeProp);
    const [shown, setShown] = useState(false);
    return (
      <Input
        ref={ref}
        type={shown ? "text" : "password"}
        size={size}
        disabled={disabled}
        autoComplete={autoComplete}
        trailing={
          <IconButton
            label={shown ? (hideLabel ?? labels.hidePassword) : (showLabel ?? labels.showPassword)}
            tooltip={false}
            tabIndex={-1}
            disabled={disabled}
            className={cn("-mr-2", eyeClassName[size])}
            onClick={() => setShown((v) => !v)}
          >
            {shown ? <EyeOff /> : <Eye />}
          </IconButton>
        }
        {...props}
      />
    );
  },
);
PasswordInput.displayName = "PasswordInput";
