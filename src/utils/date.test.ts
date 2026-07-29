import { expect, test, describe } from "bun:test";
import { formatTime, formatDate, formatDateTime } from "./date";

describe("Date utilities", () => {
  test("formatTime correctly formats an ISO string", () => {
    // 14:30:00 UTC -> depends on timezone, but let's test a fixed string
    const result = formatTime("2024-01-01T14:30:00Z");
    expect(result).toMatch(/\d{1,2}:\d{2}\s?(AM|PM)?/); // e.g. "9:30 PM" or "21:30" based on locale
  });

  test("formatDate correctly formats an ISO string", () => {
    const result = formatDate("2024-01-01T14:30:00Z");
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(5); // e.g., "Jan 1, 2024"
  });

  test("formatDateTime correctly formats an ISO string", () => {
    const result = formatDateTime("2024-01-01T14:30:00Z");
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(10); // e.g., "Jan 1, 2024, 2:30 PM"
  });
});
