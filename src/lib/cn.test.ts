import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("keeps a kit type size next to a text color", () => {
    expect(cn("text-label", "text-fg")).toBe("text-label text-fg");
    expect(cn("text-2xs", "text-fg-3")).toBe("text-2xs text-fg-3");
    expect(cn("text-title-wide", "text-fg")).toBe("text-title-wide text-fg");
  });

  it("lets a later size replace an earlier one", () => {
    expect(cn("text-sm", "text-label")).toBe("text-label");
    expect(cn("text-label", "text-base")).toBe("text-base");
  });

  it("lets a className height replace the floor control heights", () => {
    expect(cn("h-control-floor", "h-12")).toBe("h-12");
    expect(cn("h-control", "h-control-floor-lg")).toBe("h-control-floor-lg");
    expect(cn("min-h-control-floor", "min-h-0")).toBe("min-h-0");
  });

  it("knows the record column width", () => {
    expect(cn("max-w-page", "max-w-record")).toBe("max-w-record");
  });
});
