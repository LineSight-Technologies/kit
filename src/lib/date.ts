/**
 * Date display shared by DataTable's date column and Timeline. Intl-based, en-US, no dependency.
 * formatDate and formatDateTime live in ./format (the Dec 20 picks: "Dec 22, 2026" always with the year;
 * "Dec 22, 6:02 AM" with a time and no year) and are re-exported here so existing imports keep working.
 * formatRelative returns "" for an invalid date so callers can fall back to a dash.
 */
import type { DateInput } from "./format";

export { formatDate, formatDateTime, formatTime, type DateInput, type DateOptions } from "./format";

export function toDate(value: DateInput): Date {
  return value instanceof Date ? value : new Date(value);
}

function valid(d: Date): boolean {
  return !Number.isNaN(d.getTime());
}

const relativeFormat = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

/** `just now`, `12 minutes ago`, `yesterday`, `in 3 days`. Pass `now` to pin the reference point. */
export function formatRelative(value: DateInput, now: DateInput = Date.now()): string {
  const d = toDate(value);
  const ref = toDate(now);
  if (!valid(d) || !valid(ref)) return "";
  const diff = (d.getTime() - ref.getTime()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 45) return "just now";
  for (const [unit, seconds] of UNITS) {
    if (abs >= seconds) return relativeFormat.format(Math.round(diff / seconds), unit);
  }
  return relativeFormat.format(Math.round(diff), "second");
}
