import type { DatacenterContext, LetterRecipient, Sender } from "./types";

/**
 * Pre-written variants for each paragraph. Each letter picks one variant per slot, so offices
 * receiving many letters do not see identical text. Every variant of the demands paragraph
 * names all three demands. Do not add statistics here unless a source is cited in docs/spec.md.
 */

type Ctx = { r: LetterRecipient; s: Sender; stateName: string; dc: DatacenterContext | null };

export const SUBJECTS: string[] = [
  "Please act now: freeze frontier AI development",
  "A constituent asks for an AI development freeze",
  "Freeze frontier AI, ban recursive self-improvement, cap data centers",
  "Urgent request on artificial intelligence",
];

export const OPENINGS: ((c: Ctx) => string)[] = [
  (c) =>
    c.r.relationship === "constituent"
      ? `I live in ${c.s.town}, ${c.stateName}, and I am writing to you as one of the people you represent.`
      : `I am writing from ${c.s.town}, ${c.stateName}, as a concerned citizen.`,
  (c) =>
    c.r.relationship === "constituent"
      ? `My name is ${c.s.fullName}, and I am a resident of ${c.s.town}. I am asking for your help on the most serious issue I know of right now.`
      : `My name is ${c.s.fullName}. I live in ${c.s.town}, ${c.stateName}, and I am asking for your help on an issue that affects everyone.`,
  (c) =>
    c.r.relationship === "constituent"
      ? `As a resident of ${c.s.town}, I am writing because the companies building the most powerful AI systems are moving faster than anyone can make them safe.`
      : `I live in ${c.s.town}, ${c.stateName}. I am writing because the companies building the most powerful AI systems are moving faster than anyone can make them safe.`,
];

export const CONCERN: string[] = [
  "The largest American AI labs say openly that they are racing to build systems smarter than people. No one, including the labs themselves, can yet show that such systems would stay under human control. That is not a risk any of us agreed to take.",
  "Leading AI researchers and the heads of the largest labs have themselves warned that advanced AI could cause catastrophic harm. Yet development keeps speeding up, with no law that lets the public say stop.",
  "Frontier AI labs are training ever larger models with almost no binding oversight. The people building them admit they do not fully understand how these systems work or how to keep them under control.",
];

/** Demands. Every variant must contain all three asks. Covered by a test. */
export const DEMANDS: ((c: Ctx) => string)[] = [
  () =>
    "I am asking for three things, urgently. First, an immediate legal freeze on the development of new frontier AI models at every American lab working at the frontier. Second, a complete ban on recursive self-improvement, meaning AI systems used to design, train or improve their own successors. Third, firm caps on data center capacity, so the computing power behind this race cannot keep growing without limit.",
  () =>
    "Specifically, I urge you to support three measures: an immediate freeze on frontier AI development at American labs, written into law; a complete ban on recursive self-improvement, where AI systems are used to build more capable AI systems; and caps on the capacity of data centers that train these models.",
  () =>
    "Three steps would make a real difference. Freeze the development of frontier AI models now, by law, for all American labs at the frontier. Ban recursive self-improvement completely, so no AI system is allowed to build or upgrade its own successors. And cap data center capacity, so the race cannot simply scale up around the rules.",
];

/** What this particular office can do. Tailored by recipient group. */
export const ASKS: Record<LetterRecipient["group"], ((c: Ctx) => string)[]> = {
  federal: [
    () => "Congress has the power to pass this law, and I ask you to introduce, co-sponsor or vote for legislation that does all three.",
    () => "Please use your vote and your voice in Congress to pass a law that does all three, and tell me where you stand.",
  ],
  caucus: [
    () => "As a leader of the House AI Safety and Innovation Caucus, you are in a position to put these measures into a bill and gather support for it. I hope you will.",
    () => "Your caucus exists to address the most serious AI risks. I ask you to make these three measures part of its legislative agenda.",
  ],
  state: [
    (c) => `Please press our congressional delegation and the White House to act, and use the powers of ${c.stateName} to limit new data center capacity, through permits, power contracts and utility rules.`,
    (c) => `${c.stateName} cannot pass a national freeze alone, but it can lead. Please call publicly for federal action and use state authority over power and permits to cap data center growth here.`,
  ],
  local: [
    () => "Our town has a voice. Please pass a resolution calling on Congress to act, and use local zoning and permitting to stop new large data centers until these protections exist.",
    () => "Please speak for our community: call on Congress and the White House to act, and use local land use and permitting authority to cap data center construction here.",
  ],
  "national-executive": [
    () => "The executive branch can act now, through export controls on advanced chips, conditions on federal contracts and diplomacy. I ask you to use every one of these tools.",
    () => "Please use the full authority of your office, including diplomacy and controls on advanced computing hardware, to bring about this freeze.",
  ],
  international: [
    () => "I ask you to use your office to convene the countries developing frontier AI and to press the United States to commit to these measures as part of a shared agreement.",
    () => "Please help bring governments together around a verifiable agreement on these measures, and urge the United States to lead rather than wait.",
  ],
};

export const COORDINATION: string[] = [
  "This cannot be done by one country alone. I ask that the United States work directly with China and every other country pushing AI development toward a verifiable international agreement, so that no one is pressured to keep racing.",
  "A freeze will hold only if the countries developing frontier AI, the United States and China above all, agree to it together and can check that the others comply. Please push for that coordination now.",
  "The race is international, so the answer has to be too. The United States should lead talks with China and other AI-developing nations on a shared, verifiable freeze.",
];

export const DATACENTER: ((c: Ctx) => string)[] = [
  (c) => {
    const where = c.dc!.towns.length ? ` in and around ${listTowns(c.dc!.towns)}` : "";
    const sites = c.dc!.count === 1 ? "a data center site" : `${c.dc!.count} data center sites`;
    return `This is also personal. I live within ${c.dc!.radiusMiles} miles of ${sites}${where}. These facilities draw enormous amounts of electricity and water, and I worry about higher power bills, strain on our water supply, noise, and land that our community will never get back.`;
  },
  (c) =>
    `My community already lives with this. There ${c.dc!.count === 1 ? "is a data center" : "are data centers"} within ${c.dc!.radiusMiles} miles of my home, and I am concerned about what more of them would mean for our electricity costs, our water, our air and our quality of life.`,
];

export const CLOSINGS: ((c: Ctx) => string)[] = [
  () => "Thank you for reading my letter. I would be grateful for a reply telling me what you will do.",
  () => "Thank you for your time. Please let me know where you stand on these three measures.",
  () => "I appreciate your attention, and I look forward to hearing what action you will take.",
];

function listTowns(towns: string[]): string {
  if (towns.length <= 1) return towns.join("");
  return `${towns.slice(0, -1).join(", ")} and ${towns[towns.length - 1]}`;
}

export type { Ctx };
