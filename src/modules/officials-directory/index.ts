/**
 * officials-directory: who a resident should write to, and how each person can be reached.
 * Owns the snapshot data in ./data (built by scripts/build_data.py). Public contract below.
 */
import { flags, log } from "@/shared";
import { readFile } from "node:fs/promises";
import path from "node:path";
import federalData from "./data/federal.json";
import manifest from "./data/manifest.json";
import { ciceroLocalOfficials } from "./adapters/cicero";
import { selectRecipients } from "./core/select";
import type { Districts, FederalRecord, LocalOfficialsSource, Recipient, StateBucket } from "./core/types";

export type { Recipient, RecipientGroup, Districts, LocalOfficialsSource } from "./core/types";
export { selectRecipients, normalizePlace, stateName } from "./core/select";

/** Date the officials and data center snapshots were last rebuilt, as YYYY-MM-DD. */
export function dataUpdatedOn(): string {
  return manifest.builtOn;
}

let localSource: LocalOfficialsSource = ciceroLocalOfficials;

/** Swap the local-officials source (tests use a fake). */
export function setLocalOfficialsSource(s: LocalOfficialsSource): void {
  localSource = s;
}

async function loadState(code: string): Promise<StateBucket | null> {
  if (!/^[A-Z]{2}$/.test(code)) return null;
  try {
    const file = path.join(process.cwd(), "src/modules/officials-directory/data/states", `${code}.json`);
    return JSON.parse(await readFile(file, "utf8")) as StateBucket;
  } catch {
    log("officials-directory", "warn", "state_snapshot_missing", { state: code });
    return null;
  }
}

/** All recipients for a location. Local officials are added only when the flag is on. */
export async function findRecipients(d: Districts): Promise<Recipient[]> {
  const bucket = await loadState(d.state);
  const base = selectRecipients(d, federalData as FederalRecord[], bucket);
  if (!flags.localOfficialsLookup()) return base;
  const local = await localSource.find(d);
  const ids = new Set(base.map((r) => r.id));
  const firstNonConstituent = base.findIndex((r) => r.relationship === "citizen");
  const fresh = local.filter((r) => !ids.has(r.id));
  return [...base.slice(0, firstNonConstituent), ...fresh, ...base.slice(firstNonConstituent)];
}
