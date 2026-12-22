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

describe("executives and DC", () => {
  it("writes to the governor's office by title when the source has no current governor", async () => {
    const ak = (await import("../data/states/AK.json")).default as StateBucket;
    const juneau: Districts = { ...trenton, state: "AK", congressionalDistrict: 0, stateUpperDistrict: "B", stateLowerDistrict: "4", placeNames: [] };
    const gov = selectRecipients(juneau, federal as FederalRecord[], ak).find((r) => r.role === "Governor of Alaska")!;
    expect(gov.name).toBe("The Governor of Alaska");
    expect(gov.salutation).toBe("Governor");
    expect(gov.postal?.[0]).toBe("Governor of Alaska");
    expect(gov.email).toBeUndefined();
  });

  it("keeps the named governor when the source has one", () => {
    const gov = selectRecipients(trenton, federal as FederalRecord[], nj as StateBucket).find((r) => r.role === "Governor of New Jersey")!;
    expect(gov.salutation).toMatch(/^Governor \S+/);
  });

  it("calls DC's executive the mayor and adds only the citywide Council seats", async () => {
    const dcData = (await import("../data/states/DC.json")).default as StateBucket;
    const dc: Districts = { ...trenton, state: "DC", congressionalDistrict: 0, stateUpperDistrict: null, stateLowerDistrict: null, placeNames: ["Washington"] };
    const list = selectRecipients(dc, federal as FederalRecord[], dcData);
    expect(list.some((r) => r.role === "Mayor of the District of Columbia" && r.salutation.startsWith("Mayor "))).toBe(true);
    expect(list.some((r) => r.role.startsWith("Governor"))).toBe(false);
    const council = list.filter((r) => r.role.startsWith("DC Council"));
    expect(council.length).toBeGreaterThanOrEqual(5);
    expect(council.every((r) => !/Ward/.test(r.role))).toBe(true);
  });
});

describe("dataUpdatedOn", () => {
  it("reports the snapshot build date from the manifest", async () => {
    const { dataUpdatedOn } = await import("../index");
    expect(dataUpdatedOn()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
