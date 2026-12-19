import { CAUCUS_CO_CHAIR_IDS, CAUCUS_NAME, INTERNATIONAL, NATIONAL_EXECUTIVE } from "./curated";
import type { Districts, FederalRecord, Recipient, StateBucket, StateRecord } from "./types";

const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado",
  CT: "Connecticut", DE: "Delaware", DC: "the District of Columbia", FL: "Florida", GA: "Georgia",
  HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky",
  LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire",
  NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota",
  OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", PR: "Puerto Rico", RI: "Rhode Island",
  SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont",
  VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

export const stateName = (code: string): string => STATE_NAMES[code] ?? code;

/** Normalise a town name so "South Orange Village township" and "South Orange Village" compare equal. */
export function normalizePlace(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(city|township|town|borough|village|cdp|municipality)\b/g, " ")
    .replace(/[^a-z]/g, "");
}

function federalToRecipient(p: FederalRecord, relationship: Recipient["relationship"], group: Recipient["group"]): Recipient {
  const senate = p.chamber === "senate";
  const role = senate
    ? `U.S. Senator for ${stateName(p.state)}`
    : p.district === 0
      ? `U.S. Representative for ${stateName(p.state)} (at large)`
      : `U.S. Representative, ${p.state}-${p.district}`;
  return {
    id: p.id,
    name: p.name,
    role: group === "caucus" ? `Co-chair, ${CAUCUS_NAME}` : role,
    salutation: senate ? `Senator ${p.lastName}` : `Representative ${p.lastName}`,
    group,
    relationship,
    contactForm: p.contactForm,
    postal: p.postal ? [senate ? `The Honorable ${p.name}` : `The Honorable ${p.name}`, ...p.postal] : undefined,
  };
}

function stateToRecipient(p: StateRecord, role: string, salutation: string, group: Recipient["group"]): Recipient {
  return {
    id: p.id,
    name: p.name,
    role,
    salutation,
    group,
    relationship: "constituent",
    email: p.email ?? undefined,
    postal: p.postal ? [p.name ? `The Honorable ${p.name}` : role, ...p.postal] : undefined,
  };
}

/**
 * Governors, or DC's mayor. A record without a name is the office itself (the source has not
 * caught up with a new governor yet), so the letter is addressed by title.
 */
function executiveRecipient(g: StateRecord, state: string): Recipient {
  const dc = state === "DC";
  const title = dc ? "Mayor" : "Governor";
  const role = dc ? "Mayor of the District of Columbia" : `Governor of ${stateName(state)}`;
  const r = stateToRecipient(g, role, g.lastName ? `${title} ${g.lastName}` : title, "state");
  return g.name ? r : { ...r, name: `The ${role}` };
}

/** DC Council members elected citywide; Census returns no DC ward, so ward members are not matched. */
const DC_CITYWIDE_SEATS = new Set(["At-Large", "Chairman"]);

/** Lower chambers go by different names; use a neutral title that is right everywhere. */
function legislatorTitle(p: StateRecord, state: string): { role: string; salutation: string } {
  if (p.chamber === "upper") return { role: `State Senator, ${stateName(state)} District ${p.district}`, salutation: `Senator ${p.lastName}` };
  if (p.chamber === "legislature") return { role: `State Senator, ${stateName(state)} District ${p.district}`, salutation: `Senator ${p.lastName}` };
  return { role: `State Representative, ${stateName(state)} District ${p.district}`, salutation: `Representative ${p.lastName}` };
}

/** Everyone a resident of these districts should write to, deduplicated, constituents first. */
export function selectRecipients(d: Districts, federal: FederalRecord[], bucket: StateBucket | null): Recipient[] {
  const out: Recipient[] = [];
  const seen = new Set<string>();
  const add = (r: Recipient) => {
    if (!seen.has(r.id)) {
      seen.add(r.id);
      out.push(r);
    }
  };

  for (const p of federal) {
    if (p.state !== d.state) continue;
    if (p.chamber === "senate") add(federalToRecipient(p, "constituent", "federal"));
    else if (d.congressionalDistrict !== null && p.district === d.congressionalDistrict) add(federalToRecipient(p, "constituent", "federal"));
  }

  if (bucket) {
    for (const g of bucket.executives) add(executiveRecipient(g, d.state));
    for (const p of bucket.legislators) {
      if (d.state === "DC") {
        if (p.district && DC_CITYWIDE_SEATS.has(p.district)) {
          const seat = p.district === "Chairman" ? "Chair" : "At-Large Member";
          add(stateToRecipient(p, `DC Council ${seat}`, `Councilmember ${p.lastName}`, "state"));
        }
        continue;
      }
      const upperMatch = (p.chamber === "upper" || p.chamber === "legislature") && p.district === d.stateUpperDistrict;
      const lowerMatch = p.chamber === "lower" && p.district === d.stateLowerDistrict;
      if (upperMatch || lowerMatch) {
        const t = legislatorTitle(p, d.state);
        add(stateToRecipient(p, t.role, t.salutation, "state"));
      }
    }
    const places = new Set(d.placeNames.map(normalizePlace));
    for (const m of bucket.mayors) {
      if (m.place && places.has(normalizePlace(m.place))) add(stateToRecipient(m, `Mayor of ${m.place}`, `Mayor ${m.lastName}`, "local"));
    }
  }

  for (const id of CAUCUS_CO_CHAIR_IDS) {
    const p = federal.find((f) => f.id === id);
    if (p) add(federalToRecipient(p, "citizen", "caucus"));
  }
  NATIONAL_EXECUTIVE.forEach(add);
  INTERNATIONAL.forEach(add);
  return out;
}
