import { describe, expect, it } from "vitest";
import federal from "../data/federal.json";
import nj from "../data/states/NJ.json";
import va from "../data/states/VA.json";
import { normalizePlace, selectRecipients, type Districts } from "../index";
import type { FederalRecord, StateBucket } from "../core/types";

const trenton: Districts = {
  state: "NJ",
  lat: 40.22,
  lon: -74.77,
  congressionalDistrict: 12,
  stateUpperDistrict: "15",
  stateLowerDistrict: "15",
  placeNames: ["Trenton"],
};

describe("selectRecipients", () => {
  const list = selectRecipients(trenton, federal as FederalRecord[], nj as StateBucket);
  const byGroup = (g: string) => list.filter((r) => r.group === g);

  it("finds both senators and the one House member for the district", () => {
    const fed = byGroup("federal");
    expect(fed.filter((r) => r.role.startsWith("U.S. Senator"))).toHaveLength(2);
    expect(fed.filter((r) => r.role.startsWith("U.S. Representative"))).toHaveLength(1);
    expect(fed.every((r) => r.contactForm && r.postal && r.postal.length >= 2)).toBe(true);
  });

  it("finds the governor and the state legislators for both chambers", () => {
    const st = byGroup("state");
    expect(st.some((r) => r.role.startsWith("Governor of New Jersey"))).toBe(true);
    expect(st.filter((r) => r.role.startsWith("State Senator"))).toHaveLength(1);
    // New Jersey elects two Assembly members per district.
    expect(st.filter((r) => r.role.startsWith("State Representative"))).toHaveLength(2);
  });

  it("always adds caucus co-chairs, the executive branch and international offices", () => {
    expect(byGroup("caucus")).toHaveLength(3);
    expect(byGroup("national-executive").length).toBeGreaterThanOrEqual(3);
    expect(byGroup("international").length).toBeGreaterThanOrEqual(2);
  });

  it("lists constituent letters before citizen letters", () => {
    const firstCitizen = list.findIndex((r) => r.relationship === "citizen");
    expect(list.slice(firstCitizen).every((r) => r.relationship === "citizen")).toBe(true);
  });

  it("writes to a co-chair once, as their constituent, when the user lives in their district", () => {
    const beyerDistrict: Districts = { ...trenton, state: "VA", congressionalDistrict: 8, stateUpperDistrict: null, stateLowerDistrict: null, placeNames: [] };
    const vaList = selectRecipients(beyerDistrict, federal as FederalRecord[], va as StateBucket);
    const beyer = vaList.filter((r) => r.id === "us-B001292");
    expect(beyer).toHaveLength(1);
    expect(beyer[0].relationship).toBe("constituent");
  });

  it("returns only the always-on recipients for an unknown state instead of failing", () => {
    const unknown = selectRecipients({ ...trenton, state: "ZZ" }, federal as FederalRecord[], null);
    expect(unknown.every((r) => r.relationship === "citizen")).toBe(true);
  });
});

describe("normalizePlace", () => {
  it("ignores municipal suffixes so Census and Open States names match", () => {
    expect(normalizePlace("South Orange Village township")).toBe(normalizePlace("South Orange Village"));
    expect(normalizePlace("Woodbridge Township")).toBe(normalizePlace("Woodbridge"));
  });
});
