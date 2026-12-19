import { log, resilientFetch } from "@/shared";
import { parseCensusResponse } from "../core/parse";
import { AddressNotFoundError, type Geocoder } from "../core/types";

const BASE = "https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress";

/** US Census geocoder: free, no key, returns districts for the current vintage. */
export const censusGeocoder: Geocoder = {
  async locate(address: string) {
    const trimmed = address.trim();
    if (trimmed.length < 8) throw new AddressNotFoundError(trimmed);
    const url = `${BASE}?${new URLSearchParams({
      address: trimmed,
      benchmark: "Public_AR_Current",
      vintage: "Current_Current",
      layers: "all",
      format: "json",
    })}`;
    const res = await resilientFetch(url, { service: "census-geocoder", timeoutMs: 10000, retries: 2 });
    if (!res.ok) throw new AddressNotFoundError(trimmed);
    const loc = parseCensusResponse(await res.json());
    if (!loc) {
      log("geo", "info", "address_not_matched"); // the address itself is never logged
      throw new AddressNotFoundError(trimmed);
    }
    return loc;
  },
};
