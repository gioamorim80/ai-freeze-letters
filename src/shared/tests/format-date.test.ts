import { describe, expect, it } from "vitest";
import { formatLongDate } from "@/shared";

describe("formatLongDate", () => {
  it("writes the calendar date out in words without shifting the day", () => {
    expect(formatLongDate("2026-12-19")).toBe("December 19, 2026");
    expect(formatLongDate("2027-01-01")).toBe("January 1, 2027");
  });

  it("returns the input unchanged when it is not a YYYY-MM-DD date", () => {
    expect(formatLongDate("soon")).toBe("soon");
  });
});
