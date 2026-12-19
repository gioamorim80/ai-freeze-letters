import type { Location } from "./types";

type Layer = Record<string, string | number>;
interface CensusMatch {
  matchedAddress: string;
  coordinates: { x: number; y: number };
  addressComponents: { state: string };
  geographies: Record<string, Layer[]>;
}

/**
 * Census layer names carry a year or Congress number ("120th Congressional Districts",
 * "2026 State Legislative Districts - Upper"), so layers are found by suffix, not exact name.
 */
function layer(geos: Record<string, Layer[]>, suffix: RegExp): Layer | null {
  const key = Object.keys(geos).find((k) => suffix.test(k));
  return key && geos[key]?.length ? geos[key][0] : null;
}

/** Strip leading zeros from district codes ("015" -> "15"); keep non-numeric codes as-is. */
function districtCode(value: string | number | undefined): string | null {
  if (value === undefined || value === "") return null;
  const s = String(value);
  return /^\d+$/.test(s) ? String(Number(s)) : s;
}

/** Parse a Census geographies/onelineaddress JSON response. Returns null when nothing matched. */
export function parseCensusResponse(json: unknown): Location | null {
  const matches = (json as { result?: { addressMatches?: CensusMatch[] } })?.result?.addressMatches;
  if (!matches || matches.length === 0) return null;
  const m = matches[0];
  const g = m.geographies;
  const cd = layer(g, /Congressional Districts$/);
  const upper = layer(g, /State Legislative Districts - Upper$/);
  const lower = layer(g, /State Legislative Districts - Lower$/);
  const place = layer(g, /^Incorporated Places$/);
  const cousub = layer(g, /^County Subdivisions$/);
  const county = layer(g, /^Counties$/);
  const cdRaw = cd ? Object.entries(cd).find(([k]) => /^CD\d+$/.test(k))?.[1] : undefined;
  const cdNum = cdRaw === undefined ? null : Number(cdRaw);
  return {
    matchedAddress: m.matchedAddress,
    lat: m.coordinates.y,
    lon: m.coordinates.x,
    state: m.addressComponents.state,
    // Census uses 98 for at-large / delegate districts; Congress data uses 0.
    congressionalDistrict: cdNum === null || Number.isNaN(cdNum) ? null : cdNum === 98 ? 0 : cdNum,
    stateUpperDistrict: districtCode(upper?.BASENAME),
    stateLowerDistrict: districtCode(lower?.BASENAME),
    placeNames: [place?.BASENAME, cousub?.BASENAME].filter((x): x is string => typeof x === "string" && x !== ""),
    county: (county?.NAME as string) ?? null,
  };
}
