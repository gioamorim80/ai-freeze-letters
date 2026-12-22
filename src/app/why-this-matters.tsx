/**
 * "Why this matters": the plain-language case for writing, placed above the form so people who are new
 * to AI risk understand the asks before they act. Every claim links to its source; sources were read
 * on December 21, 2026 and are listed again in docs/spec.md.
 */

/** One question and its answer; each opens on its own so the form stays near the top. */
function Item({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="why-item">
      <summary>{q}</summary>
      {children}
    </details>
  );
}

export default function WhyThisMatters() {
  return (
    <section className="why" aria-label="Why this matters">
      <h2>Why this matters</h2>
      <p className="why-lead">
        The companies building the most powerful AI say openly that they are racing to build systems smarter than
        any person. Some of their own leaders have warned this could go badly wrong for everyone. No law today makes
        them show it is safe before they build it. A letter to the people who write our laws takes a few minutes,
        and it is the simplest thing one person can do.
      </p>

      <Item q="What's the worry?">
        <p>
          In 2023, the heads of OpenAI, Google DeepMind and Anthropic signed a{" "}
          <a href="https://safe.ai/work/statement-on-ai-risk">one-sentence statement</a> saying that reducing the
          risk of human extinction from AI should be a global priority, alongside pandemics and nuclear war. Two of
          the scientists who pioneered modern AI, Geoffrey Hinton and Yoshua Bengio, signed it too.
        </p>
        <p>
          They are not alone. In the <a href="https://arxiv.org/pdf/2401.02843">largest survey of AI researchers</a>,
          with 2,778 people who publish at the top conferences, between 38% and 51% put at least a 10% chance on
          advanced AI leading to outcomes as bad as human extinction. Most people would not board a plane with those
          odds.
        </p>
        <p>
          In October 2025, more than 800 public figures, from AI pioneers to Apple co-founder Steve Wozniak, Virgin
          founder Richard Branson, retired Admiral Mike Mullen and former National Security Advisor Susan Rice,
          signed a{" "}
          <a href="https://futureoflife.org/press-release/prominent-scientists-faith-leaders-policymakers-and-artists-call-for-a-prohibition-on-superintelligence/">
            statement
          </a>{" "}
          calling for a ban on building superintelligence until it can be shown to be safe and the public agrees. A
          poll released with it found 64% of Americans say it should not be built until it is provably safe and
          controllable, and only 5% support the current race.
        </p>
      </Item>

      <Item q={'What is "AI that builds better AI," and why ban it?'}>
        <p>
          Today, people still design each new AI model. The labs are working to hand that job to AI. OpenAI&apos;s
          stated goal is a{" "}
          <a href="https://techcrunch.com/2025/10/28/sam-altman-says-openai-will-have-a-legitimate-ai-researcher-by-2028/">
            fully automated AI researcher by March 2028
          </a>
          , and it says it reached its first step, an{" "}
          <a href="https://engadget.com/2251859/openai-says-it-reached-its-goal-of-creating-an-automated-research-intern/">
            AI &quot;research intern,&quot; in September 2026
          </a>
          . At Anthropic,{" "}
          <a href="https://thenextweb.com/news/anthropic-claude-recursive-self-improvement-code">
            more than 80% of the code
          </a>{" "}
          added to the company&apos;s products in May 2026 was written by its own AI, Claude.
        </p>
        <p>
          This is called recursive self-improvement. Once AI designs its own next version, each round could come
          faster than people can check the work, and a mistake in one version gets built into the next. It is the
          point where losing control would be hardest to undo. That is why the letters ask for a ban now, while
          people are still the ones steering.
        </p>
      </Item>

      <Item q="Why a freeze, and why by law?">
        <p>
          The lab leaders themselves say the race is moving too fast. Google DeepMind&apos;s CEO said in January 2026
          that he would{" "}
          <a href="https://officechai.com/ai/could-support-a-pause-on-ai-research-if-all-companies-and-countries-collaborate-google-deepmind-ceo-demis-hassabis">
            support a pause if every company and country joined
          </a>
          . In September 2026, Anthropic&apos;s CEO called for slowing the pace, and the heads of OpenAI, Google
          DeepMind and xAI{" "}
          <a href="https://campustechnology.com/articles/2026/09/14/ai-giants-warn-it-may-be-time-to-slow-down.aspx">
            backed the idea
          </a>
          . But no company wants to slow down alone, because a rival would take the lead.
        </p>
        <p>
          Only a law that binds every company at once breaks that trap. Today there is none:{" "}
          <a href="https://thebulletin.org/2026/11/we-need-international-ai-safety-cooperation-to-drive-national-action/">
            no government has binding rules
          </a>{" "}
          for the risk of AI escaping human control, and the US relies on a voluntary framework for testing models
          before release. Most Americans want that to change:{" "}
          <a href="https://www.techspot.com/news/109960-over-800-public-figures-including-ai-godfathers-steve.html">
            almost three in four
          </a>{" "}
          want strong regulation of advanced AI.
        </p>
      </Item>

      <Item q="Why data centers?">
        <p>
          Data centers are the giant buildings full of computer chips where this AI is built and run. You already
          pay for them. New Jersey electricity bills{" "}
          <a href="https://nj.gov/bpu/newsroom/2026/approved/20260813.html">jumped roughly 20% last year</a>, largely
          because of rising grid costs, and PJM&apos;s independent market monitor says the region&apos;s power
          auctions have{" "}
          <a href="https://www.inquirer.com/business/energy/data-center-energy-auction-pjm-20260715.html">
            added about $29 billion in costs
          </a>{" "}
          to customers since 2024 because of data centers. They also need{" "}
          <a href="https://newjersey.news12.com/should-new-jersey-pause-ai-data-center-development">
            large amounts of water
          </a>{" "}
          to keep their servers cool.
        </p>
        <p>
          They are also the one part of frontier AI that a town council or state legislature can see and vote on.
          That is why every letter asks for caps on data center capacity, and why people who live near one get an
          extra paragraph about the local impact.
        </p>
      </Item>

      <Item q="Why China and other countries?">
        <p>
          A freeze only works if the other countries racing to build this AI agree too. That sounds impossible, but
          the groundwork exists. In March 2024, American and Chinese AI scientists meeting in Beijing{" "}
          <a href="https://chinafocus.ucsd.edu/?p=10677">agreed on five &quot;red lines&quot;</a> that AI should
          never cross, including copying itself without human approval. In September 2026, the US and China{" "}
          <a href="https://asianews.network/us-and-china-explore-alert-system-for-ai-safety-despite-trust-deficit/">
            agreed to hold further talks on AI safety
          </a>
          . The same month, leaders of 21 countries and the EU, including Germany, Canada and Australia,{" "}
          <a href="https://thenextweb.com/news/frontier-ai-joint-statement-21-countries-eu">
            called for binding controls
          </a>{" "}
          on the most advanced AI, such as mandatory testing before release. The US was not among them. Your letter
          asks it to join.
        </p>
      </Item>

      <Item q="Does a letter make any difference?">
        <p>
          Yes, especially a personal one. When the Congressional Management Foundation surveyed congressional staff,{" "}
          <a href="https://issuu.com/narfe/docs/narfe_0823_web/s/28967731">92% said an individualized email</a> from
          a constituent has some or a lot of influence on a lawmaker who hasn&apos;t made up their mind. Staff{" "}
          <a href="https://clickz.com/?p=52975">give far more weight</a> to messages written by the sender than to
          identical form emails. So read your letter before you send it, and add a sentence in your own words about
          why this matters to you: your kids, your electric bill, your job.
        </p>
      </Item>
    </section>
  );
}
