import { ASKS, CLOSINGS, CONCERN, COORDINATION, DATACENTER, DEMANDS, OPENINGS, SUBJECTS, type Ctx } from "./paragraphs";
import { FOLLOW_UP_CLOSINGS, FOLLOW_UP_OPENINGS, FOLLOW_UP_STEPS, FOLLOW_UP_SUBJECTS, FREEZE_STILL_STANDS } from "./follow-up";
import type { DatacenterContext, Letter, LetterKind, LetterRecipient, Sender } from "./types";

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
 * Compose one letter. The first letter always includes the three demands and the international
 * coordination paragraph. The follow-up lists specific steps for this office and always restates that
 * the freeze still stands. Both add the data center paragraph only when sites are within the radius.
 */
export function composeLetter(
  r: LetterRecipient,
  s: Sender,
  stateName: string,
  dc: DatacenterContext | null,
  kind: LetterKind = "first",
): Letter {
  const seed = hash(`${r.id}|${s.fullName.toLowerCase()}`);
  const ctx: Ctx = { r, s, stateName, dc: dc && dc.count > 0 ? dc : null };
  if (kind === "follow-up") return composeFollowUp(ctx, seed);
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

/** The second-wave letter: specific steps, the freeze restated, local impact when relevant. */
function composeFollowUp(ctx: Ctx, seed: number): Letter {
  const paragraphs = [
    pick(FOLLOW_UP_OPENINGS, seed, 11)(ctx),
    pick(FOLLOW_UP_STEPS[ctx.r.group], seed, 12)(ctx),
    FREEZE_STILL_STANDS,
  ];
  if (ctx.dc) paragraphs.push(pick(DATACENTER, seed, 13)(ctx));
  paragraphs.push(pick(FOLLOW_UP_CLOSINGS, seed, 14)(ctx));
  return {
    recipientId: ctx.r.id,
    subject: pick(FOLLOW_UP_SUBJECTS, seed, 10),
    greeting: `Dear ${ctx.r.salutation},`,
    paragraphs,
    closing: "Sincerely,",
    signature: [ctx.s.fullName, ctx.s.street, `${ctx.s.town}, ${ctx.s.state} ${ctx.s.zip}`, ctx.s.email].filter(Boolean),
  };
}

/** Plain-text body for email. */
export function letterAsText(l: Letter): string {
  return [l.greeting, "", ...l.paragraphs.flatMap((p) => [p, ""]), l.closing, "", ...l.signature].join("\n");
}
