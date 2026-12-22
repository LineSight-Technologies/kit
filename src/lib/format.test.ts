import {
  EMPTY,
  formatDate,
  formatDateTime,
  formatGauge,
  formatMoney,
  formatNumber,
  formatPercent,
  formatSpec,
  formatTime,
  formatUnitPrice,
  formatWeight,
  formatWidth,
} from "./format";
import * as date from "./date";

/** Intl puts no-break spaces inside a date so it never wraps there; compare with plain spaces. */
const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

describe("numbers and money", () => {
  it("writes commas in every number", () => {
    expect(formatNumber(12345)).toBe("12,345");
    expect(formatNumber(1234.56, 1)).toBe("1,234.6");
    expect(formatNumber(0)).toBe("0");
  });

  it("keeps cents on records and drops them on dashboards", () => {
    expect(formatMoney(1234.5)).toBe("$1,234.50");
    expect(formatMoney(1234.5, { whole: true })).toBe("$1,235");
    expect(formatMoney(-42)).toBe("-$42.00");
  });

  it("writes a unit price per lb with four decimals and per cwt with two", () => {
    expect(formatUnitPrice(0.42345, "lb")).toBe("$0.4235/lb");
    expect(formatUnitPrice(42.35, "cwt")).toBe("$42.35/cwt");
  });

  it("writes percents with one decimal, from the percent itself", () => {
    expect(formatPercent(12.345)).toBe("12.3%");
    expect(formatPercent(100)).toBe("100.0%");
    expect(formatPercent(1234.5)).toBe("1,234.5%");
  });

  it("ends weights in lbs", () => {
    expect(formatWeight(12345)).toBe("12,345 lbs");
    expect(formatWeight(12345.6)).toBe("12,346 lbs");
  });

  it.each([null, undefined, Number.NaN])("writes the dash for %s", (n) => {
    expect(formatNumber(n)).toBe(EMPTY);
    expect(formatMoney(n)).toBe(EMPTY);
    expect(formatUnitPrice(n, "lb")).toBe(EMPTY);
    expect(formatPercent(n)).toBe(EMPTY);
    expect(formatWeight(n)).toBe(EMPTY);
    expect(formatWidth(n)).toBe(EMPTY);
    expect(formatGauge(n)).toBe(EMPTY);
  });

  it("never prints a lone minus: zero is zero however it was reached", () => {
    expect(formatMoney(-0)).toBe("$0.00");
    expect(formatMoney(-0.0001)).toBe("$0.00");
    expect(formatMoney(-0.4, { whole: true })).toBe("$0");
    expect(formatMoney(-0.01)).toBe("-$0.01");
    expect(formatUnitPrice(-0.00001, "lb")).toBe("$0.0000/lb");
    expect(formatNumber(-0.2)).toBe("0");
    expect(formatPercent(-0.04)).toBe("0.0%");
    expect(formatPercent(-0.05)).toBe("-0.1%");
  });

  it("EMPTY is the long dash", () => {
    expect(EMPTY).toBe("—");
  });
});

describe("steel sizes", () => {
  it("writes a width exactly as entered with a straight inch mark", () => {
    expect(formatWidth(48)).toBe('48"');
    expect(formatWidth(3.6875)).toBe('3.6875"');
    expect(formatWidth(3.68750000001)).toBe('3.6875"');
  });

  it("writes a gauge alone with four decimals and the inch mark", () => {
    expect(formatGauge(0.0598)).toBe('0.0598"');
  });

  it("writes the spec line gauge first, with no mark on the gauge", () => {
    expect(formatSpec({ gauge: 0.0598, width: 48, product: "HDG" })).toBe('0.0598 × 48" HDG');
    expect(formatSpec({ gauge: 0.0598, width: 48, length: 120, product: "HR", grade: "CS-B", finish: "G60" })).toBe(
      '0.0598 × 48" × 120" HR CS-B G60',
    );
  });

  it("uses straight marks, never curly ones", () => {
    const s = formatSpec({ gauge: 0.0598, width: 48, product: "HDG" });
    expect(s).not.toMatch(/[\u201c\u201d\u2033]/);
  });

  it("writes the dash for a coil waiting on its gauge", () => {
    expect(formatSpec({ gauge: 0, width: 48, product: "HDG" })).toBe('— × 48" HDG');
  });
});

describe("dates", () => {
  it("writes a date with a short month and always the year", () => {
    expect(formatDate("2026-12-22")).toBe("Dec 22, 2026");
    expect(formatDate(new Date(2026, 11, 22, 18, 0))).toBe("Dec 22, 2026");
  });

  it("reads a plain business date as that day for everyone", () => {
    expect(formatDate("2027-01-01")).toBe("Jan 1, 2027");
  });

  it("leaves the year off a date with a time", () => {
    expect(plain(formatDateTime("2026-12-22T12:02:00Z", { timeZone: "America/Chicago" }))).toBe("Dec 22, 6:02 AM");
    expect(plain(formatTime("2026-12-22T12:02:00Z", { timeZone: "America/Chicago" }))).toBe("6:02 AM");
  });

  it("keeps the month and day together, and the time and AM together", () => {
    const s = formatDateTime("2026-12-22T12:02:00Z", { timeZone: "UTC" });
    expect(s).toMatch(/^Dec\u00a022, 12:02\u00a0PM$/);
  });

  it("writes the dash for no date, and shows an unreadable string as typed", () => {
    expect(formatDate(null)).toBe(EMPTY);
    expect(formatDate(undefined)).toBe(EMPTY);
    expect(formatDate("")).toBe(EMPTY);
    expect(formatDateTime(null)).toBe(EMPTY);
    expect(formatDate("not a date")).toBe("not a date");
    expect(formatDate(new Date(Number.NaN))).toBe(EMPTY);
  });

  it("lib/date re-exports the same formatters", () => {
    expect(date.formatDate).toBe(formatDate);
    expect(date.formatDateTime).toBe(formatDateTime);
  });
});
