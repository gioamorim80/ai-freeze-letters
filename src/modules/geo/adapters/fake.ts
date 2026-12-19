import fixture from "../tests/fixtures/census-trenton.json";
import { parseCensusResponse } from "../core/parse";
import type { Geocoder } from "../core/types";

/** Offline geocoder for local runs and demos: every address resolves to the NJ State House. */
export const fakeGeocoder: Geocoder = {
  async locate() {
    return parseCensusResponse(fixture)!;
  },
};
