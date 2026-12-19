/** Who a letter goes to and how it can reach them. */
export type RecipientGroup = "federal" | "state" | "local" | "national-executive" | "caucus" | "international";

export interface Recipient {
  id: string;
  name: string;
  /** Display title, e.g. "U.S. Senator for New Jersey". */
  role: string;
  /** Used after "Dear", e.g. "Senator Booker". */
  salutation: string;
  group: RecipientGroup;
  /** Constituent letters speak as a resident; the others speak as a concerned citizen. */
  relationship: "constituent" | "citizen";
  email?: string;
  contactForm?: string;
  /** Envelope lines, top to bottom. */
  postal?: string[];
  /** True when the envelope needs international postage. */
  abroad?: boolean;
}

/** Raw snapshot records written by scripts/build_data.py. */
export interface FederalRecord {
  id: string;
  name: string;
  lastName: string;
  chamber: "senate" | "house";
  state: string;
  district: number | null;
  party?: string;
  contactForm?: string;
  postal: string[] | null;
  phone?: string;
}

export interface StateRecord {
  id: string;
  name: string;
  lastName: string;
  email: string | null;
  postal: string[] | null;
  chamber?: string;
  district?: string;
  office?: string;
  place?: string;
}

export interface StateBucket {
  legislators: StateRecord[];
  executives: StateRecord[];
  mayors: StateRecord[];
}

/** What the directory needs to know about a location. Mirrors geo's Location shape without importing it. */
export interface Districts {
  state: string;
  lat: number;
  lon: number;
  congressionalDistrict: number | null;
  stateUpperDistrict: string | null;
  stateLowerDistrict: string | null;
  placeNames: string[];
}

/** Optional source of city/county officials (Cicero), behind the local_officials_lookup flag. */
export interface LocalOfficialsSource {
  find(d: Districts): Promise<Recipient[]>;
}
