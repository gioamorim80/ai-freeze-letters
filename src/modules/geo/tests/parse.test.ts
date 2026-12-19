import { describe, expect, it } from "vitest";
import fixture from "./fixtures/census-trenton.json";
import { parseCensusResponse } from "../index";

describe("parseCensusResponse", () => {
  it("reads coordinates and districts from a real Census response (trimmed)", () => {
    const loc = parseCensusResponse(fixture)!;
    expect(loc.state).toBe("NJ");
    expect(loc.congressionalDistrict).toBe(12);
    expect(loc.stateUpperDistrict).toBe("15");
    expect(loc.stateLowerDistrict).toBe("15");
    expect(loc.placeNames).toContain("Trenton");
    expect(loc.lat).toBeCloseTo(40.22, 2);
  });

  it("returns null when nothing matched, so the caller can tell bad input from an outage", () => {
    expect(parseCensusResponse({ result: { addressMatches: [] } })).toBeNull();
    expect(parseCensusResponse({})).toBeNull();
  });

  it("maps the Census at-large code 98 to district 0, matching Congress data", () => {
    const atLarge = structuredClone(fixture) as typeof fixture;
    (atLarge.result.addressMatches[0].geographies["120th Congressional Districts"][0] as Record<string, string>).CD120 = "98";
    expect(parseCensusResponse(atLarge)!.congressionalDistrict).toBe(0);
  });

  it("finds layers whatever Congress number or year they carry", () => {
    const later = structuredClone(fixture) as unknown as { result: { addressMatches: { geographies: Record<string, unknown> }[] } };
    const g = later.result.addressMatches[0].geographies;
    g["121st Congressional Districts"] = [{ CD121: "7" }];
    delete g["120th Congressional Districts"];
    expect(parseCensusResponse(later)!.congressionalDistrict).toBe(7);
  });
});
