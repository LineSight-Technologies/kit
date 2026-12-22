"use client";

import { forwardRef, type ChangeEvent, type InputHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { useFieldControl } from "../field/field";

/**
 * The LineSight slider (ERP picks, Dec 20): a thin beige track with a round orange knob, the same on
 * every device. A native range input underneath, so keyboard, touch and screen readers work as usual.
 */
const trackClasses = [
  "[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-line",
  "[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-line",
].join(" ");

const thumbClasses = [
  "[&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none",
  "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-surface [&::-webkit-slider-thumb]:bg-focus [&::-webkit-slider-thumb]:shadow-ls-1",
  "[&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-pointer",
  "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-surface [&::-moz-range-thumb]:bg-focus [&::-moz-range-thumb]:shadow-ls-1",
].join(" ");

const focusClasses = [
  "[&:focus-visible::-webkit-slider-thumb]:outline [&:focus-visible::-webkit-slider-thumb]:outline-2 [&:focus-visible::-webkit-slider-thumb]:outline-offset-2 [&:focus-visible::-webkit-slider-thumb]:outline-focus",
  "[&:focus-visible::-moz-range-thumb]:outline [&:focus-visible::-moz-range-thumb]:outline-2 [&:focus-visible::-moz-range-thumb]:outline-offset-2 [&:focus-visible::-moz-range-thumb]:outline-focus",
].join(" ");

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "size"> {
  value?: number;
  defaultValue?: number;
  /** Called with the number on every move. `onChange` still fires with the event. */
  onValueChange?: (value: number) => void;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  ({ className, value, defaultValue, onValueChange, onChange, min = 0, max = 100, step = 1, ...props }, ref) => {
    const aria = useFieldControl(props);
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      onChange?.(e);
      onValueChange?.(Number(e.target.value));
    };
    return (
      <input
        ref={ref}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        className={cn(
          "block h-5 w-full cursor-pointer appearance-none bg-transparent outline-none",
          "disabled:pointer-events-none disabled:opacity-50",
          trackClasses,
          thumbClasses,
          focusClasses,
          className,
        )}
        {...props}
        {...aria}
        data-missing={undefined}
      />
    );
  },
);
Slider.displayName = "Slider";
