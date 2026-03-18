import { describe, it, expect } from "vitest";
import { MOCK_PARKING_LOTS, MOCK_VEHICLES } from "@/lib/mock-data";

describe("MOCK_PARKING_LOTS", () => {
  it("has at least 20 lots", () => {
    expect(MOCK_PARKING_LOTS.length).toBeGreaterThanOrEqual(20);
  });

  it("all lots have required fields", () => {
    MOCK_PARKING_LOTS.forEach((lot) => {
      expect(lot.id).toBeTruthy();
      expect(lot.name).toBeTruthy();
      expect(lot.slug).toBeTruthy();
      expect(lot.address).toBeTruthy();
      expect(lot.city).toBe("Istanbul");
      expect(lot.latitude).toBeGreaterThan(40);
      expect(lot.longitude).toBeGreaterThan(28);
      expect(lot.total_spots).toBeGreaterThan(0);
      expect(lot.available_spots).toBeGreaterThanOrEqual(0);
      expect(lot.available_spots).toBeLessThanOrEqual(lot.total_spots);
      expect(["garage", "open_lot", "street", "underground"]).toContain(lot.type);
    });
  });

  it("all lots have at least one pricing rule", () => {
    MOCK_PARKING_LOTS.forEach((lot) => {
      expect(lot.pricing_rules.length).toBeGreaterThan(0);
    });
  });

  it("pricing rules have valid amounts", () => {
    MOCK_PARKING_LOTS.forEach((lot) => {
      lot.pricing_rules.forEach((rule) => {
        expect(rule.amount).toBeGreaterThan(0);
        expect(["hourly", "daily", "flat", "dynamic"]).toContain(rule.type);
        expect(rule.currency).toBe("TRY");
      });
    });
  });

  it("covers multiple districts", () => {
    const districts = new Set(MOCK_PARKING_LOTS.map((l) => l.district));
    expect(districts.size).toBeGreaterThanOrEqual(5);
  });

  it("has unique IDs", () => {
    const ids = MOCK_PARKING_LOTS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has unique slugs", () => {
    const slugs = MOCK_PARKING_LOTS.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("ratings are between 0 and 5", () => {
    MOCK_PARKING_LOTS.forEach((lot) => {
      expect(lot.rating).toBeGreaterThanOrEqual(0);
      expect(lot.rating).toBeLessThanOrEqual(5);
    });
  });
});

describe("MOCK_VEHICLES", () => {
  it("has at least 2 vehicles", () => {
    expect(MOCK_VEHICLES.length).toBeGreaterThanOrEqual(2);
  });

  it("exactly one is default", () => {
    const defaults = MOCK_VEHICLES.filter((v) => v.is_default);
    expect(defaults.length).toBe(1);
  });

  it("all have valid plates", () => {
    MOCK_VEHICLES.forEach((v) => {
      expect(v.plate).toBeTruthy();
      expect(v.plate.length).toBeGreaterThan(5);
    });
  });
});
