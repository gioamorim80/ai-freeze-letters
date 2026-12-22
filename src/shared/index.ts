/**
 * Shared technical capability only: logging, feature flags, resilient HTTP.
 * No business rules live here. Domain modules depend on this; it depends on no module.
 */

export type LogLevel = "info" | "warn" | "error";

/** Structured log line tagged with the module name. Never log addresses, names or emails. */
export function log(module: string, level: LogLevel, event: string, fields: Record<string, unknown> = {}): void {
  const line = JSON.stringify({ module, level, event, ...fields, at: new Date().toISOString() });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

/** Feature flags read from env. Names describe behaviour so a later reader knows what they switch. */
export const flags = {
  /** Show the "Why this matters" explainer above the form. On unless set to "false". */
  whyThisMatters: (): boolean => process.env.FEATURE_WHY_THIS_MATTERS !== "false",
  /** Offer the second-wave follow-up letter beside the first. On unless set to "false". */
  followUpLetter: (): boolean => process.env.FEATURE_FOLLOW_UP_LETTER !== "false",
  /** Look up city/county officials through Cicero. Needs CICERO_API_KEY (free trial credits work). */
  localOfficialsLookup: (): boolean =>
    process.env.FEATURE_LOCAL_OFFICIALS_LOOKUP === "true" && Boolean(process.env.CICERO_API_KEY),
};

export class UpstreamError extends Error {
  /** Raised when an external service failed after all retries, as opposed to bad input or no results. */
  constructor(
    public readonly service: string,
    message: string,
  ) {
    super(`${service}: ${message}`);
  }
}

export interface FetchOptions {
  timeoutMs?: number;
  retries?: number;
  service: string;
}

/**
 * fetch with a timeout and bounded retries (exponential backoff + jitter).
 * Retries only on network errors and 5xx/429; 4xx is returned to the caller as-is.
 */
export async function resilientFetch(url: string, opts: FetchOptions, init: RequestInit = {}): Promise<Response> {
  const timeoutMs = opts.timeoutMs ?? 8000;
  const retries = opts.retries ?? 2;
  let lastError = "unknown error";
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if (res.status < 500 && res.status !== 429) return res;
      lastError = `HTTP ${res.status}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
    if (attempt < retries) {
      const backoff = 300 * 2 ** attempt + Math.random() * 200;
      await new Promise((r) => setTimeout(r, backoff));
    }
  }
  throw new UpstreamError(opts.service, lastError);
}

/** Formats a YYYY-MM-DD date as "December 19, 2026", read as a calendar date with no time zone shift. */
export function formatLongDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
