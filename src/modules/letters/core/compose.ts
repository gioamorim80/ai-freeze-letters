import { ASKS, CLOSINGS, CONCERN, COORDINATION, DATACENTER, DEMANDS, OPENINGS, SUBJECTS, type Ctx } from "./paragraphs";
import type { DatacenterContext, Letter, LetterRecipient, Sender } from "./types";

/** Small deterministic string hash (FNV-1a), so the same sender and recipient always get the same letter. */
export function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Each slot re-hashes the seed so paragraph choices vary independently, not in lockstep. */
function pick<T>(items: T[], seed: number, slot: number): T {
  return items[hash(`${seed}:${slot}`) % items.length];
}

/**
 * Compose one letter. Always includes the three demands and the international coordination
 * paragraph; adds the data center paragraph only when sites are within the radius.
 */
export function composeLetter(
  r: LetterRecipient,
  s: Sender,
  stateName: string,
  dc: DatacenterContext | null,
): Letter {
  const seed = hash(`${r.id}|${s.fullName.toLowerCase()}`);
  const ctx: Ctx = { r, s, stateName, dc: dc && dc.count > 0 ? dc : null };
  const paragraphs = [
    pick(OPENINGS, seed, 1)(ctx),
    pick(CONCERN, seed, 2),
    pick(DEMANDS, seed, 3)(ctx),
    pick(ASKS[r.group], seed, 4)(ctx),
    pick(COORDINATION, seed, 5),
  ];
  if (ctx.dc) paragraphs.push(pick(DATACENTER, seed, 6)(ctx));
  paragraphs.push(pick(CLOSINGS, seed, 7)(ctx));
  return {
    recipientId: r.id,
    subject: pick(SUBJECTS, seed, 0),
    greeting: `Dear ${r.salutation},`,
    paragraphs,
    closing: "Sincerely,",
    signature: [s.fullName, s.street, `${s.town}, ${s.state} ${s.zip}`, s.email].filter(Boolean),
  };
}

/** Plain-text body for email. */
export function letterAsText(l: Letter): string {
  return [l.greeting, "", ...l.paragraphs.flatMap((p) => [p, ""]), l.closing, "", ...l.signature].join("\n");
}
