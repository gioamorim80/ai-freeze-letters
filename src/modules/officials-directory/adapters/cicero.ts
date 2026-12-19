import { log, resilientFetch } from "@/shared";
import type { Districts, LocalOfficialsSource, Recipient } from "../core/types";

/**
 * Cicero local officials (city council, county). Behind the local_officials_lookup flag.
 * One lookup = one credit; the free trial gives 1,000 credits.
 * NOT YET VERIFIED against a live key: the base URL and response fields follow Cicero's public
 * docs and must be checked the first time a trial key is added (see docs/spec.md, open items).
 */
const BASE = process.env.CICERO_BASE_URL ?? "https://app.cicerodata.com/v3.1";

interface CiceroOfficial {
  id: number;
  first_name: string;
  last_name: string;
  salutation?: string;
  office: { title: string; district?: { district_type: string; city?: string } };
  email_addresses?: string[];
  addresses?: { address_1?: string; address_2?: string; city?: string; state?: string; postal_code?: string }[];
  urls?: string[];
}

export const ciceroLocalOfficials: LocalOfficialsSource = {
  async find(d: Districts): Promise<Recipient[]> {
    const key = process.env.CICERO_API_KEY;
    if (!key) return [];
    const params = new URLSearchParams({ lat: String(d.lat), lon: String(d.lon), key, format: "json" });
    params.append("district_type", "LOCAL");
    params.append("district_type", "LOCAL_EXEC");
    try {
      const res = await resilientFetch(`${BASE}/official?${params}`, { service: "cicero", timeoutMs: 8000, retries: 1 });
      if (!res.ok) {
        log("officials-directory", "warn", "cicero_bad_status", { status: res.status });
        return [];
      }
      const json = (await res.json()) as { response?: { results?: { officials?: CiceroOfficial[] } } };
      const officials = json.response?.results?.officials ?? [];
      return officials.map((o) => {
        const name = `${o.first_name} ${o.last_name}`;
        const a = o.addresses?.[0];
        const postal = a
          ? [`The Honorable ${name}`, a.address_1, a.address_2, `${a.city ?? ""}, ${a.state ?? ""} ${a.postal_code ?? ""}`.trim()].filter(
              (x): x is string => Boolean(x),
            )
          : undefined;
        return {
          id: `cicero-${o.id}`,
          name,
          role: o.office.title,
          salutation: `${o.office.title.split(" ").slice(-1)[0]} ${o.last_name}`,
          group: "local" as const,
          relationship: "constituent" as const,
          email: o.email_addresses?.[0],
          contactForm: o.urls?.[0],
          postal,
        };
      });
    } catch (err) {
      // Degraded result: the rest of the packet still goes out without local officials.
      log("officials-directory", "warn", "cicero_unavailable", { error: String(err) });
      return [];
    }
  },
};
