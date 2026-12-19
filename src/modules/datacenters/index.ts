/**
 * datacenters: is a home near existing or planned data centers?
 * Owns ./data/us-sites.json. Public contract below.
 */
import sitesData from "./data/us-sites.json";
import { nearbySites as nearby, type Site, type NearbyResult } from "./core/nearby";

export type { Site, NearbyResult } from "./core/nearby";
export { haversineMiles } from "./core/nearby";

/** Default radius agreed for the data center paragraph. */
export const DEFAULT_RADIUS_MILES = 10;

/** Sites within the radius of a point, closest first, with a short summary for the letter. */
export function nearbySites(lat: number, lon: number, radiusMiles = DEFAULT_RADIUS_MILES): NearbyResult {
  return nearby(sitesData as Site[], lat, lon, radiusMiles);
}
