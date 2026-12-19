/**
 * Postage for printed letters. A one-page letter in a standard envelope is under 1 oz,
 * so one stamp covers it: a Forever stamp in the US, a Global Forever stamp abroad.
 * Prices checked 2026-12-19. Sources: USPS newsroom, April 9, 2026 (Forever 82 cents from
 * July 12, 2026); USPS store Global stamp listing ($1.75). Update both when USPS changes rates.
 */
export const STAMP_PRICES = {
  forever: 0.82,
  global: 1.75,
  checkedOn: "2026-12-19",
} as const;

export type StampKind = "forever" | "global";

export interface Mailable {
  group: string;
  abroad?: boolean;
}

/** Which stamp a letter needs. */
export function stampFor(r: Mailable): StampKind {
  return r.abroad ? "global" : "forever";
}

export interface PostageEstimate {
  letters: number;
  forever: number;
  global: number;
  dollars: number;
}

/** Stamp counts and total cost for a set of printed letters. */
export function estimatePostage(letters: Mailable[]): PostageEstimate {
  const global = letters.filter((r) => stampFor(r) === "global").length;
  const forever = letters.length - global;
  // Work in cents so totals never show float noise like 10.769999.
  const cents = forever * Math.round(STAMP_PRICES.forever * 100) + global * Math.round(STAMP_PRICES.global * 100);
  return { letters: letters.length, forever, global, dollars: cents / 100 };
}

/** "$10.77" */
export function formatDollars(d: number): string {
  return `$${d.toFixed(2)}`;
}

/**
 * Print priority: who a resident's letter most directly moves first. Users on a budget
 * uncheck from the bottom. Unknown groups go last.
 */
export const PRINT_PRIORITY = ["federal", "state", "local", "caucus", "national-executive", "international"] as const;

/** Group letters by priority order, dropping empty groups. */
export function groupByPriority<T extends Mailable>(letters: T[]): { group: string; items: T[] }[] {
  const order = (g: string) => {
    const i = (PRINT_PRIORITY as readonly string[]).indexOf(g);
    return i === -1 ? PRINT_PRIORITY.length : i;
  };
  const groups = [...new Set(letters.map((l) => l.group))].sort((a, b) => order(a) - order(b));
  return groups.map((group) => ({ group, items: letters.filter((l) => l.group === group) }));
}
