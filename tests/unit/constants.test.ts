import { describe, it, expect } from "vitest";
import {
  COLORS,
  DEFAULT_MAP_CENTER,
  PARKING_LOT_TYPES,
  AMENITY_LABELS,
  BOOKING_STEPS,
  ISTANBUL_DISTRICTS,
  PLATE_REGEX,
  PHONE_REGEX,
  MIN_BOOKING_DURATION_MINUTES,
  MAX_BOOKING_DURATION_HOURS,
} from "@/constants";

describe("COLORS", () => {
  it("has primary color as electric blue", () => {
    expect(COLORS.primary).toBe("#0066FF");
  });

  it("has all required brand colors", () => {
    expect(COLORS.secondary).toBe("#10B981");
    expect(COLORS.danger).toBe("#EF4444");
    expect(COLORS.amber).toBe("#F59E0B");
  });
});

describe("DEFAULT_MAP_CENTER", () => {
  it("is centered on Istanbul", () => {
    expect(DEFAULT_MAP_CENTER.latitude).toBeCloseTo(41.0082, 2);
    expect(DEFAULT_MAP_CENTER.longitude).toBeCloseTo(28.9784, 2);
    expect(DEFAULT_MAP_CENTER.zoom).toBeGreaterThan(10);
  });
});

describe("PARKING_LOT_TYPES", () => {
  it("has all 4 types", () => {
    expect(Object.keys(PARKING_LOT_TYPES)).toHaveLength(4);
    expect(PARKING_LOT_TYPES.garage).toBeDefined();
    expect(PARKING_LOT_TYPES.open_lot).toBeDefined();
    expect(PARKING_LOT_TYPES.street).toBeDefined();
    expect(PARKING_LOT_TYPES.underground).toBeDefined();
  });

  it("labels are in Turkish", () => {
    expect(PARKING_LOT_TYPES.garage).toContain("Garaj");
  });
});

describe("AMENITY_LABELS", () => {
  it("has all 6 amenities", () => {
    expect(Object.keys(AMENITY_LABELS)).toHaveLength(6);
  });

  it("has Turkish labels", () => {
    expect(AMENITY_LABELS.security).toContain("Guvenlik");
    expect(AMENITY_LABELS.ev_charging).toContain("EV");
  });
});

describe("BOOKING_STEPS", () => {
  it("has 4 steps", () => {
    expect(BOOKING_STEPS).toHaveLength(4);
  });

  it("steps are in correct order", () => {
    expect(BOOKING_STEPS[0].id).toBe(0);
    expect(BOOKING_STEPS[3].id).toBe(3);
  });
});

describe("ISTANBUL_DISTRICTS", () => {
  it("includes 'Tumu' as first option", () => {
    expect(ISTANBUL_DISTRICTS[0].id).toBe("all");
    expect(ISTANBUL_DISTRICTS[0].name).toBe("Tumu");
  });

  it("has at least 8 districts", () => {
    expect(ISTANBUL_DISTRICTS.length).toBeGreaterThanOrEqual(8);
  });

  it("each district has valid coordinates", () => {
    ISTANBUL_DISTRICTS.forEach((d) => {
      expect(d.latitude).toBeGreaterThan(40);
      expect(d.latitude).toBeLessThan(42);
      expect(d.longitude).toBeGreaterThan(28);
      expect(d.longitude).toBeLessThan(30);
    });
  });
});

describe("PLATE_REGEX", () => {
  it("matches valid Turkish plates", () => {
    expect(PLATE_REGEX.test("34ABC123")).toBe(true);
    expect(PLATE_REGEX.test("34 ABC 123")).toBe(true);
    expect(PLATE_REGEX.test("06AB4567")).toBe(true);
  });

  it("rejects invalid plates", () => {
    expect(PLATE_REGEX.test("")).toBe(false);
    expect(PLATE_REGEX.test("ABCDEF")).toBe(false);
  });
});

describe("PHONE_REGEX", () => {
  it("matches valid Turkish phone numbers", () => {
    expect(PHONE_REGEX.test("05321234567")).toBe(true);
    expect(PHONE_REGEX.test("+905321234567")).toBe(true);
  });

  it("rejects invalid numbers", () => {
    expect(PHONE_REGEX.test("123")).toBe(false);
    expect(PHONE_REGEX.test("")).toBe(false);
  });
});

describe("Booking constraints", () => {
  it("min duration is 30 minutes", () => {
    expect(MIN_BOOKING_DURATION_MINUTES).toBe(30);
  });

  it("max duration is 24 hours", () => {
    expect(MAX_BOOKING_DURATION_HOURS).toBe(24);
  });
});
