"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { useKitLabels } from "../../lib/labels";
import { Button } from "../button/button";
import { Input } from "../input/input";

/**
 * Stepping through days (Dec 20 pick, "Stepping through days on a floor report"): one row everywhere a report
 * or schedule moves a day at a time (a truck schedule, production by day): a back arrow, the date box, a
 * forward arrow and Today. On the floor every part is 48px tall so a finger hits it on a tablet; on the desk
 * they take the ordinary 36px height.
 *
 * Today is a white button like the arrows: the date box already says which day is showing, and a page keeps
 * its one black button for its main action.
 */
export type DayStepperSize = "md" | "floor";

/** The arrows and Today, per size. Floor is 48px, the floor text box's height (the floor Button is 56px). */
const stepClassName: Record<DayStepperSize, string> = {
  md: "",
  floor: "h-control-floor text-base [&_svg]:size-5",
};
const arrowClassName: Record<DayStepperSize, string> = {
  md: "w-9 px-0",
  floor: "w-12 px-0",
};

export interface DayStepperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** The day showing, `YYYY-MM-DD`. */
  value: string;
  /** Called with the new day, `YYYY-MM-DD`. */
  onChange: (day: string) => void;
  /** Today's date, `YYYY-MM-DD`: the plant's day, which is not always the browser's. */
  today: string;
  /** How many days an arrow moves: 1, or the width of a 3- or 7-day view. */
  step?: number;
  size?: DayStepperSize;
  /** Spoken name of the back arrow. Default, from the kit's words: "Previous day". */
  previousLabel?: string;
  /** Default "Next day". */
  nextLabel?: string;
  /** Default "Today". */
  todayLabel?: React.ReactNode;
  /** Accessible name of the date box. Default "Day". */
  dateLabel?: string;
  disabled?: boolean;
}

const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** `day` (`YYYY-MM-DD`) moved by `n` days on the calendar: no clock, so no daylight-saving slips. */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00`);
  d.setDate(d.getDate() + n);
  return isoDay(d);
}

export const DayStepper = React.forwardRef<HTMLDivElement, DayStepperProps>(
  (
    {
      value,
      onChange,
      today,
      step = 1,
      size = "md",
      previousLabel,
      nextLabel,
      todayLabel,
      dateLabel,
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    const labels = useKitLabels();
    const buttonSize = size === "floor" ? "floor" : "md";
    return (
      <div ref={ref} role="group" data-size={size} className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
        <Button
          type="button"
          variant="outline"
          size={buttonSize}
          aria-label={previousLabel ?? labels.previousDay}
          disabled={disabled}
          className={cn(stepClassName[size], arrowClassName[size])}
          onClick={() => onChange(addDays(value, -step))}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Input
          type="date"
          size={size === "floor" ? "floor" : "md"}
          aria-label={dateLabel ?? labels.day}
          disabled={disabled}
          className="w-auto"
          value={value}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
        />
        <Button
          type="button"
          variant="outline"
          size={buttonSize}
          aria-label={nextLabel ?? labels.nextDay}
          disabled={disabled}
          className={cn(stepClassName[size], arrowClassName[size])}
          onClick={() => onChange(addDays(value, step))}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size={buttonSize}
          disabled={disabled}
          aria-current={value === today ? "date" : undefined}
          className={stepClassName[size]}
          onClick={() => onChange(today)}
        >
          {todayLabel ?? labels.today}
        </Button>
      </div>
    );
  },
);
DayStepper.displayName = "DayStepper";
