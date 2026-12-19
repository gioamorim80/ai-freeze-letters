export interface Site {
  name: string;
  operator: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
  status: "existing" | "planned";
}

export interface NearbyResult {
  radiusMiles: number;
  count: number;
  plannedCount: number;
  /** Up to three nearest town names, for a concrete sentence in the letter. */
  towns: string[];
  nearestMiles: number | null;
}

const EARTH_RADIUS_MILES = 3958.8;

/** Great-circle distance in miles. */
export function haversineMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(a));
}

/** Sites inside the radius. Source coordinates are city-level, so treat distances as approximate. */
export function nearbySites(sites: Site[], lat: number, lon: number, radiusMiles: number): NearbyResult {
  // Cheap bounding box before the trig: one degree of latitude is ~69 miles.
  const dLat = radiusMiles / 69;
  const hits = sites
    .filter((s) => Math.abs(s.lat - lat) <= dLat && Math.abs(s.lon - lon) <= dLat * 2)
    .map((s) => ({ s, miles: haversineMiles(lat, lon, s.lat, s.lon) }))
    .filter((x) => x.miles <= radiusMiles)
    .sort((a, b) => a.miles - b.miles);
  const towns = [...new Set(hits.map((h) => h.s.city).filter(Boolean))].slice(0, 3);
  return {
    radiusMiles,
    count: hits.length,
    plannedCount: hits.filter((h) => h.s.status === "planned").length,
    towns,
    nearestMiles: hits.length ? Math.round(hits[0].miles * 10) / 10 : null,
  };
}
