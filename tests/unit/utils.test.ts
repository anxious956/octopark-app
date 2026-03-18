import { describe, it, expect } from "vitest";
import {
  cn,
  formatCurrency,
  formatPrice,
  formatDistance,
  formatDuration,
  calculateDurationMinutes,
  calculateEstimatedCost,
  getOccupancyLevel,
  getInitials,
  formatPlate,
  debounce,
} from "@/lib/utils";

describe("cn (class name merger)", () => {
  it("merges multiple class names", () => {
    expect(cn("px-4", "py-2")).toBe("px-4 py-2");
  });

  it("filters out falsy values", () => {
    expect(cn("px-4", false && "hidden", "py-2")).toBe("px-4 py-2");
  });

  it("returns empty string for no args", () => {
    expect(cn()).toBe("");
  });

  it("filters out undefined and null", () => {
    expect(cn("a", undefined, null, "b")).toBe("a b");
  });
});

describe("formatCurrency", () => {
  it("formats TRY currency", () => {
    const result = formatCurrency(100);
    expect(result).toContain("100");
    expect(result.includes("TL") || result.includes("\u20BA")).toBe(true);
  });

  it("formats with decimals", () => {
    const result = formatCurrency(99.5);
    expect(result).toContain("99");
  });

  it("formats zero", () => {
    const result = formatCurrency(0);
    expect(result).toContain("0");
  });
});

describe("formatDistance", () => {
  it("formats meters for distances under 1km", () => {
    expect(formatDistance(0.5)).toBe("500 m");
  });

  it("formats kilometers", () => {
    expect(formatDistance(2.3)).toBe("2.3 km");
  });

  it("formats very small distances", () => {
    expect(formatDistance(0.1)).toBe("100 m");
  });
});

describe("formatDuration", () => {
  it("formats minutes only", () => {
    expect(formatDuration(45)).toBe("45 dk");
  });

  it("formats hours only", () => {
    expect(formatDuration(120)).toBe("2 saat");
  });

  it("formats hours and minutes", () => {
    expect(formatDuration(90)).toBe("1 saat 30 dk");
  });
});

describe("calculateDurationMinutes", () => {
  it("calculates duration between two dates", () => {
    const start = new Date("2024-01-01T10:00:00Z");
    const end = new Date("2024-01-01T12:30:00Z");
    expect(calculateDurationMinutes(start, end)).toBe(150);
  });

  it("rounds up partial minutes", () => {
    const start = new Date("2024-01-01T10:00:00Z");
    const end = new Date("2024-01-01T10:00:30Z"); // 30 seconds
    expect(calculateDurationMinutes(start, end)).toBe(1);
  });
});

describe("calculateEstimatedCost", () => {
  it("calculates cost for full hours", () => {
    expect(calculateEstimatedCost(120, 50)).toBe(100); // 2 hours * 50
  });

  it("rounds up partial hours", () => {
    expect(calculateEstimatedCost(90, 50)).toBe(100); // ceil(1.5) = 2 hours * 50
  });

  it("charges minimum 1 hour", () => {
    expect(calculateEstimatedCost(15, 50)).toBe(50); // ceil(0.25) = 1 hour * 50
  });
});

describe("getOccupancyLevel", () => {
  it("returns 'full' when no spots available", () => {
    expect(getOccupancyLevel(0, 100)).toBe("full");
  });

  it("returns 'limited' when 20% or less available", () => {
    expect(getOccupancyLevel(15, 100)).toBe("limited");
  });

  it("returns 'available' when more than 20% available", () => {
    expect(getOccupancyLevel(50, 100)).toBe("available");
  });

  it("returns 'limited' at exactly 20%", () => {
    expect(getOccupancyLevel(20, 100)).toBe("limited");
  });

  it("returns 'available' at 21%", () => {
    expect(getOccupancyLevel(21, 100)).toBe("available");
  });
});

describe("getInitials", () => {
  it("returns first 2 initials", () => {
    expect(getInitials("Ahmet Yilmaz")).toBe("AY");
  });

  it("handles single name", () => {
    expect(getInitials("Admin")).toBe("A");
  });

  it("limits to 2 characters", () => {
    expect(getInitials("Ali Veli Can")).toBe("AV");
  });
});

describe("formatPlate", () => {
  it("formats standard Turkish plate", () => {
    expect(formatPlate("34ABC123")).toBe("34 ABC 123");
  });

  it("handles already formatted plate", () => {
    expect(formatPlate("34 ABC 123")).toBe("34 ABC 123");
  });

  it("uppercases input", () => {
    expect(formatPlate("34abc123")).toBe("34 ABC 123");
  });
});

describe("debounce", () => {
  it("delays function execution", async () => {
    let called = 0;
    const fn = debounce(() => { called++; }, 50);
    fn();
    fn();
    fn();
    expect(called).toBe(0);
    await new Promise((r) => setTimeout(r, 100));
    expect(called).toBe(1);
  });
});
