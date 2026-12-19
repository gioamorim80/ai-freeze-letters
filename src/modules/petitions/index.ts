/**
 * petitions: public sign-on statements a user can choose to join.
 * The app never submits names. Each person opens the statement and signs it themselves.
 */
export interface Statement {
  id: string;
  title: string;
  organizer: string;
  summary: string;
  url: string;
}

/** Reviewed 2026-12-19. Add only statements whose text matches the app's three demands in spirit. */
export const STATEMENTS: Statement[] = [
  {
    id: "fli-superintelligence",
    title: "Statement on Superintelligence",
    organizer: "Future of Life Institute",
    summary:
      "Calls for a prohibition on developing superintelligence until there is broad scientific consensus it can be done safely and controllably, and strong public buy-in.",
    url: "https://superintelligence-statement.org/",
  },
];

export function listStatements(): Statement[] {
  return STATEMENTS;
}
