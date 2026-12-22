import * as React from "react";
import { cn } from "../../lib/cn";

export type StepNumberProps = React.HTMLAttributes<HTMLSpanElement>;

/**
 * A step number in a black circle with a white number, as the work order builder steps and load stops.
 * It carries no color meaning, so finished steps keep the same look.
 * `<StepNumber>1</StepNumber> Order lines`
 */
export const StepNumber = React.forwardRef<HTMLSpanElement, StepNumberProps>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    className={cn(
      "inline-flex size-6 shrink-0 select-none items-center justify-center rounded-full bg-accent font-display text-xs font-semibold leading-none tabular-nums text-accent-fg",
      className,
    )}
    {...props}
  />
));
StepNumber.displayName = "StepNumber";
