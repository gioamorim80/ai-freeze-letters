import type { Ctx } from "./paragraphs";
import type { LetterRecipient } from "./types";

/**
 * Follow-up letter: turns the first letter's broad asks into specific steps an office can say yes or
 * no to. Every variant names a real bill or law only where one exists, so the text stays accurate when
 * pasted as is. Sources for each step are listed in docs/spec.md.
 */

export const FOLLOW_UP_SUBJECTS: string[] = [
  "Following up: specific steps on frontier AI",
  "A follow-up from a constituent on AI safety",
  "Concrete steps toward an AI freeze",
];

export const FOLLOW_UP_OPENINGS: ((c: Ctx) => string)[] = [
  (c) =>
    c.r.relationship === "constituent"
      ? `I wrote to you recently as a resident of ${c.s.town} about the risks of frontier AI. I am writing again with specific steps I hope you will support.`
      : `I wrote to you recently from ${c.s.town}, ${c.stateName}, about the risks of frontier AI. I am writing again with specific steps I hope you will support.`,
  (c) =>
    `This is my second letter on frontier AI. My first asked for a freeze; this one, from ${c.s.town}, lists concrete measures that would move us toward it.`,
];

/** The link back to the first letter. Every follow-up includes it so the specific steps never read as a smaller ask. */
export const FREEZE_STILL_STANDS =
  "These steps support, and do not replace, the immediate freeze on frontier AI development and the ban on recursive self-improvement I asked for.";

/** Specific steps tailored to what each kind of office can do. */
export const FOLLOW_UP_STEPS: Record<LetterRecipient["group"], ((c: Ctx) => string)[]> = {
  federal: [
    () =>
      "First, pass the Chip Security Act and extend it so every advanced AI chip, here and abroad, can be tracked from the factory. Second, require companies to notify a federal regulator before they train their largest models, let independent auditors check their safety reports, and give the regulator power to pause a training run. Third, pass the AI Whistleblower Protection Act, with rewards for tips that lead to enforcement. Please also oppose any federal law that would wipe out state AI safety laws without putting equal or stronger rules in their place.",
    () =>
      "I ask you to support four measures: tracking of every advanced AI chip from the factory, building on the Chip Security Act; mandatory notice to a federal regulator before the largest training runs, with independent audits and the power to pause; the AI Whistleblower Protection Act, with rewards for tips that lead to enforcement; and red lines written into law, including AI that can run most of a lab's own research without humans in charge, tested by a public body before any release. Please also oppose federal preemption of state AI safety laws unless it puts equal or stronger rules in their place.",
  ],
  caucus: [
    () =>
      "Your caucus is well placed to turn these into a bill: tracking of every advanced AI chip from the factory, building on the Chip Security Act; mandatory notice to a federal regulator before the largest training runs, with independent audits and the power to pause; the AI Whistleblower Protection Act, with rewards for tips; and red lines in law, including AI that runs a lab's own research without humans in charge, tested by a public body before release.",
  ],
  state: [
    (c) =>
      `California and New York now require the largest AI developers to publish safety plans and report serious incidents. I would like ${c.stateName} to do the same and go further, with independent audits and protection for workers who report dangers. I also ask you to put conditions on very large data centers before they are approved: public reporting of their power and water use, a guarantee that households will not pay for them on their electric bills, and a public hearing in the town where each one is built.`,
    (c) =>
      `${c.stateName} can act now in two ways. Pass a frontier AI safety law like California's SB 53 or New York's RAISE Act, with independent audits added. And approve very large data centers only if they publicly report their power and water use, guarantee no cost to households on their electric bills, and hold a public hearing where they are built.`,
  ],
  local: [
    () =>
      "Please use local zoning and permitting so that any large data center proposed here must publicly report its power and water use, guarantee that households will not pay for it on their electric bills, and go through a public hearing before approval. I also ask you to pass a resolution calling on Congress and our state to act on frontier AI.",
  ],
  "national-executive": [
    () =>
      "The executive branch can act without waiting for Congress: require tracking of advanced AI chips through export rules, require notice from companies before their largest training runs, and open talks with China toward an international agency, modeled on the IAEA, that can inspect any large AI facility on short notice, including government ones.",
  ],
  international: [
    () =>
      "I urge you to work toward an international AI agency, modeled on the IAEA, with the power to inspect any large AI facility on short notice, including those run by governments. Its tools already exist: tracking the small number of advanced chips, watching for the power use and heat of large data centers, and protecting people who report violations. I also ask you to help countries agree on clear red lines, including a ban on AI systems that improve themselves without human control, before that becomes possible.",
  ],
};

export const FOLLOW_UP_CLOSINGS: ((c: Ctx) => string)[] = [
  () => "Thank you for reading a second letter from me. I would be grateful to know which of these steps you will support.",
  () => "Thank you for your time. Please tell me where you stand on each of these steps.",
];
