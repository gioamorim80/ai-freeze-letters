/** The person writing. Lives only in the browser; never sent to the server. */
export interface Sender {
  fullName: string;
  street: string;
  town: string;
  state: string; // two-letter code
  zip: string;
  email: string;
}

/** Minimal view of a recipient that letters needs. Structurally matches officials-directory's Recipient. */
export interface LetterRecipient {
  id: string;
  name: string;
  role: string;
  salutation: string;
  group: "federal" | "state" | "local" | "national-executive" | "caucus" | "international";
  relationship: "constituent" | "citizen";
}

/** Data center context for the local-impact paragraph. Matches datacenters' NearbyResult. */
export interface DatacenterContext {
  radiusMiles: number;
  count: number;
  plannedCount: number;
  towns: string[];
}

export interface Letter {
  recipientId: string;
  subject: string;
  greeting: string;
  paragraphs: string[];
  closing: string;
  signature: string[];
}

/** Which letter to write: the first broad ask, or the follow-up with specific steps. */
export type LetterKind = "first" | "follow-up";
