/**
 * geo: turns a US street address into coordinates and the districts that decide who represents it.
 * Public contract of the module. Other modules import only from this file.
 */
import { censusGeocoder } from "./adapters/census";
import { fakeGeocoder } from "./adapters/fake";
import type { Geocoder, Location } from "./core/types";

export type { Location, Geocoder } from "./core/types";
export { AddressNotFoundError } from "./core/types";
export { parseCensusResponse } from "./core/parse";

// GEO_FAKE=true runs offline (every address resolves to Trenton, NJ). Never set it in production.
let geocoder: Geocoder = process.env.GEO_FAKE === "true" ? fakeGeocoder : censusGeocoder;

/** Swap the geocoder (tests and local runs use a fake). */
export function setGeocoder(g: Geocoder): void {
  geocoder = g;
}

/** Locate an address. Throws AddressNotFoundError for bad input, UpstreamError when the service is down. */
export async function locate(address: string): Promise<Location> {
  return geocoder.locate(address);
}
