/**
 * How numbers, money, weights, dates and steel sizes are written, everywhere (Dec 20 picks).
 * Copied from the ERP's lib/format.ts so a value reads the same in the kit as on the floor.
 *
 * - Every number has commas. Money has cents on records and whole dollars on dashboards and stat tiles.
 * - Percents have one decimal. Weights end in "lbs".
 * - Dates are "Dec 22, 2026", always with the year. A date with a time leaves the year off: "Dec 22, 6:02 AM".
 * - Steel sizes use the straight inch mark ("). In a spec line the gauge comes first and has no mark.
 * - No value is EMPTY, a long dash. On screen, draw it with <EmptyValue/> so it sits back in text-fg-3.
 *
 * Intl formatters are built once per shape: building one per call costs ~0.2 ms, which adds up in a
 * long list.
 */

/** What a field or cell with no value shows: a long dash. */
export const EMPTY = "—";

type Num = number | null | undefined;
const missing = (n: Num): n is null | undefined => n === null || n === undefined || Number.isNaN(n);

const numberFormats = new Map<number, Intl.NumberFormat>();
function numberFormat(digits: number): Intl.NumberFormat {
  let f = numberFormats.get(digits);
  if (!f) {
    f = new Intl.NumberFormat("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
    numberFormats.set(digits, f);
  }
  return f;
}

const moneyFormats = new Map<number, Intl.NumberFormat>();
function moneyFormat(digits: number): Intl.NumberFormat {
  let f = moneyFormats.get(digits);
  if (!f) {
    f = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    moneyFormats.set(digits, f);
  }
  return f;
}

/**
 * Format without a lone minus: negative zero, or a negative too small to show at these digits (a balance of
 * -0.0001), prints as zero ("$0.00", not "-$0.00"). Done on the text, not with `signDisplay: "negative"`,
 * which older tablet browsers reject with a RangeError.
 */
function formatSigned(f: Intl.NumberFormat, n: number): string {
  const s = f.format(n);
  return s.startsWith("-") && s.slice(1) === f.format(0) ? s.slice(1) : s;
}

/** `12,345`, or `1,234.5` with `digits: 1`. No value: EMPTY. */
export function formatNumber(n: Num, digits = 0): string {
  if (missing(n)) return EMPTY;
  return formatSigned(numberFormat(digits), n);
}

export interface MoneyOptions {
  /** Whole dollars: dashboard and stat-tile totals. Records (orders, invoices, bills) keep cents. */
  whole?: boolean;
}

/** `$1,234.56` on records; `$1,235` with `{ whole: true }` on dashboards and stat tiles. No value: EMPTY. */
export function formatMoney(n: Num, { whole = false }: MoneyOptions = {}): string {
  if (missing(n)) return EMPTY;
  return formatSigned(moneyFormat(whole ? 0 : 2), n);
}

/** A price per unit: `$0.4235/lb` (four decimals) or `$42.35/cwt` (two). No value: EMPTY. */
export function formatUnitPrice(n: Num, unit: "lb" | "cwt"): string {
  if (missing(n)) return EMPTY;
  return `${formatSigned(moneyFormat(unit === "lb" ? 4 : 2), n)}/${unit}`;
}

/** `12.5%`. Takes the percent itself (12.5), not a fraction (0.125). One decimal. No value: EMPTY. */
export function formatPercent(n: Num, digits = 1): string {
  if (missing(n)) return EMPTY;
  return `${formatSigned(numberFormat(digits), n)}%`;
}

/** `12,345 lbs`. Always "lbs", whole pounds. No value: EMPTY. */
export function formatWeight(lbs: Num): string {
  if (missing(lbs)) return EMPTY;
  return `${numberFormat(0).format(lbs)} lbs`;
}

/** A width or length exactly as entered, with the straight inch mark: `48"`, `3.6875"` (never 3.688). */
export function formatWidth(inches: Num): string {
  if (missing(inches)) return EMPTY;
  // Six places only drop float noise (3.68750000001); widths are fractions of an inch.
  return `${Math.round(inches * 1e6) / 1e6}"`;
}

/** A gauge on its own, four decimals with the straight inch mark: `0.0598"`. In a spec line use formatSpec. */
export function formatGauge(gauge: Num): string {
  if (missing(gauge) || gauge === 0) return EMPTY;
  return `${gauge.toFixed(4)}"`;
}

export interface Spec {
  /** Inches. Written first, four decimals, no inch mark. */
  gauge?: number | null;
  /** Inches, written exactly as entered with a straight inch mark. */
  width?: number | null;
  /** Inches, for a sheet or a cut-to-length line. A coil has none. */
  length?: number | null;
  /** HDG, CR, HR, SS... */
  product?: string | null;
  /** CS-B, 304... */
  grade?: string | null;
  /** Coating (carbon) or finish (stainless, aluminum): G60, 2B... */
  finish?: string | null;
}

/**
 * The one-line steel spec every screen shows: `0.0598 × 48" HDG`, `0.0598 × 48" × 120" HR CS-B`.
 * Gauge first with no inch mark; width (and length) with straight marks; then product, grade, finish.
 * A coil waiting on its cert has no gauge yet: `— × 48" HDG`.
 */
export function formatSpec({ gauge, width, length, product, grade, finish }: Spec): string {
  const g = missing(gauge) || gauge === 0 ? EMPTY : gauge.toFixed(4);
  const size = [g, formatWidth(width)];
  if (!missing(length) && length > 0) size.push(formatWidth(length));
  return [size.join(" × "), product, grade, finish].filter(Boolean).join(" ");
}

/* ---------------------------------------------------------------- dates */

export type DateInput = Date | string | number;
type DateValue = DateInput | null | undefined;

export interface DateOptions {
  /** IANA zone to print in (a plant's clock). Default: the viewer's own clock. */
  timeZone?: string;
}

const DATE_PARTS = {
  date: { month: "short", day: "numeric", year: "numeric" },
  datetime: { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" },
  time: { hour: "numeric", minute: "2-digit" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

const dateFormats = new Map<string, Intl.DateTimeFormat>();
function dateFormat(kind: keyof typeof DATE_PARTS, timeZone?: string): Intl.DateTimeFormat {
  const key = `${kind}|${timeZone ?? ""}`;
  let f = dateFormats.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", timeZone ? { ...DATE_PARTS[kind], timeZone } : DATE_PARTS[kind]);
    dateFormats.set(key, f);
  }
  return f;
}

/** A plain business date ("2026-12-22") is that day for everyone: read it at local midnight, not UTC. */
function parse(value: DateInput): Date {
  if (value instanceof Date) return value;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T00:00:00`);
  return new Date(value);
}

/** Keeps "Dec 22" and "6:02 AM" on one line; the only place a date and time may wrap is before the hour. */
function unbroken(f: Intl.DateTimeFormat, at: Date): string {
  const parts = f.formatToParts(at);
  return parts
    .map((p, i) => (p.type === "literal" && parts[i + 1]?.type !== "hour" ? p.value.replace(/\s/g, "\u00a0") : p.value))
    .join("");
}

function format(kind: keyof typeof DATE_PARTS, value: DateValue, { timeZone }: DateOptions): string {
  if (value === null || value === undefined || value === "") return EMPTY;
  const d = parse(value);
  // A string that is not a date (an old system's "2025-09-30 00:00:00") shows as typed.
  if (Number.isNaN(d.getTime())) return typeof value === "string" ? value : EMPTY;
  return kind === "date" ? dateFormat(kind, timeZone).format(d) : unbroken(dateFormat(kind, timeZone), d);
}

/** `Dec 22, 2026`: short month, always with the year. No value: EMPTY. */
export function formatDate(value: DateValue, options: DateOptions = {}): string {
  return format("date", value, options);
}

/** `Dec 22, 6:02 AM`: a date with a time leaves the year off. No value: EMPTY. */
export function formatDateTime(value: DateValue, options: DateOptions = {}): string {
  return format("datetime", value, options);
}

/** `6:02 AM`. No value: EMPTY. */
export function formatTime(value: DateValue, options: DateOptions = {}): string {
  return format("time", value, options);
}
