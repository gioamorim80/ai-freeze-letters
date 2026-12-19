/** Where an address is and which districts contain it. */
export interface Location {
  matchedAddress: string;
  lat: number;
  lon: number;
  state: string; // two-letter code, e.g. "NJ"
  congressionalDistrict: number | null; // 0 for at-large states
  stateUpperDistrict: string | null;
  stateLowerDistrict: string | null;
  /** Town names from Census places and county subdivisions, used to match mayors. */
  placeNames: string[];
  county: string | null;
}

export interface Geocoder {
  /** Resolve an address or throw AddressNotFoundError / UpstreamError. */
  locate(address: string): Promise<Location>;
}

export class AddressNotFoundError extends Error {
  /** The address did not match anything. Distinct from "the service is down". */
  constructor(public readonly input: string) {
    super("We couldn't find that address. Check the street, town and ZIP code and try again.");
  }
}
