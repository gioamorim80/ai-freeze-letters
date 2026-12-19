import type { Recipient } from "./types";

/**
 * Hand-curated recipients every user writes to, wherever they live.
 * Addressed by title, not by name, so the list stays right when people change.
 * Reviewed 2026-12-19. Re-check addresses before each launch wave (see docs/spec.md).
 */
export const NATIONAL_EXECUTIVE: Recipient[] = [
  {
    id: "exec-president",
    name: "The President of the United States",
    role: "President of the United States",
    salutation: "Mr. President",
    group: "national-executive",
    relationship: "citizen",
    contactForm: "https://www.whitehouse.gov/contact/",
    postal: ["The President", "The White House", "1600 Pennsylvania Avenue NW", "Washington, DC 20500"],
  },
  {
    id: "exec-state",
    name: "The Secretary of State",
    role: "U.S. Secretary of State",
    salutation: "Mr. Secretary",
    group: "national-executive",
    relationship: "citizen",
    postal: ["The Secretary of State", "U.S. Department of State", "2201 C Street NW", "Washington, DC 20520"],
  },
  {
    id: "exec-commerce",
    name: "The Secretary of Commerce",
    role: "U.S. Secretary of Commerce",
    salutation: "Mr. Secretary",
    group: "national-executive",
    relationship: "citizen",
    postal: [
      "The Secretary of Commerce",
      "U.S. Department of Commerce",
      "1401 Constitution Avenue NW",
      "Washington, DC 20230",
    ],
  },
];

export const INTERNATIONAL: Recipient[] = [
  {
    id: "intl-un-sg",
    name: "The Secretary-General of the United Nations",
    role: "Secretary-General of the United Nations",
    salutation: "Mr. Secretary-General",
    group: "international",
    relationship: "citizen",
    postal: ["The Secretary-General", "United Nations", "405 East 42nd Street", "New York, NY 10017"],
  },
  {
    id: "intl-oecd",
    name: "The Secretary-General of the OECD",
    role: "Secretary-General of the OECD",
    salutation: "Mr. Secretary-General",
    group: "international",
    relationship: "citizen",
    abroad: true,
    postal: ["The Secretary-General", "OECD", "2 rue Andre Pascal", "75775 Paris Cedex 16", "FRANCE"],
  },
];

/**
 * Co-chairs of the House AI Safety and Innovation Caucus (launched Nov 2026).
 * Looked up in the federal snapshot by id so their office addresses stay current.
 */
export const CAUCUS_CO_CHAIR_IDS = ["us-W000830", "us-B001292", "us-M001224"];
export const CAUCUS_NAME = "House AI Safety and Innovation Caucus";
