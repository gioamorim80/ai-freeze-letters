import { describe, expect, it } from "vitest";
import { haversineMiles, nearbySites } from "../index";
import { nearbySites as nearbyCore, type Site } from "../core/nearby";

const site = (city: string, lat: number, lon: number, status: Site["status"] = "existing"): Site => ({
  name: city, operator: "x", city, state: "NJ", lat, lon, status,
});

describe("datacenters", () => {
  it("computes great-circle distance in miles", () => {
    // Newark to Trenton is roughly 50 miles.
    expect(haversineMiles(40.7357, -74.1724, 40.2206, -74.7597)).toBeGreaterThan(45);
    expect(haversineMiles(40.7357, -74.1724, 40.2206, -74.7597)).toBeLessThan(55);
  });

  it("counts only sites inside the radius, nearest first, and lists their towns", () => {
    const r = nearbyCore(
      [site("Near", 40.25, -74.77), site("Planned", 40.3, -74.77, "planned"), site("Far", 41.5, -74.0)],
      40.22, -74.77, 10,
    );
    expect(r.count).toBe(2);
    expect(r.plannedCount).toBe(1);
    expect(r.towns).toEqual(["Near", "Planned"]);
    expect(r.nearestMiles).toBeLessThan(3);
  });

  it("returns zero, not an error, in the middle of nowhere", () => {
    const r = nearbySites(39.0, -117.0); // central Nevada, far from any town
    expect(r.count).toBe(0);
    expect(r.nearestMiles).toBeNull();
  });

  it("counts planned sites from the opposition tracker in the shipped data (South Brunswick, NJ)", () => {
    const r = nearbySites(40.382, -74.53);
    expect(r.plannedCount).toBeGreaterThan(0);
    expect(r.count).toBeGreaterThanOrEqual(r.plannedCount);
  });

  it("finds real sites near a known data center hub (Ashburn, VA)", () => {
    expect(nearbySites(39.0438, -77.4874).count).toBeGreaterThan(0);
  });
});
