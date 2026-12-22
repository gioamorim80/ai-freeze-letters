import { dataUpdatedOn } from "@/modules/officials-directory";
import { flags, formatLongDate } from "@/shared";
import WhyThisMatters from "./why-this-matters";
import Writer from "./writer";

/** Landing page: what this is, then the writer. */
export default function Home() {
  return (
    <main className="page">
      <header className="masthead">
        <p className="kicker">A letter from you, to everyone with the power to act</p>
        <h1>Freeze frontier AI.</h1>
        <p className="lede">
          Enter your address once. We find your members of Congress, governor, state legislators and mayor, plus
          the national and international offices that can coordinate a global response, and write a letter to
          each of them in your name. Every letter asks for the same three things:
        </p>
        <ol className="demands">
          <li>An immediate legal freeze on frontier AI development at American labs.</li>
          <li>A complete ban on recursive self-improvement, where AI systems build their own successors.</li>
          <li>Caps on data center capacity.</li>
        </ol>
        <p className="lede">
          Nothing is sent for you. Emails open in your own mail app, ready to send. Offices without a public email
          get a printed letter you sign and mail.
        </p>
      </header>
      {flags.whyThisMatters() && <WhyThisMatters />}
      <section className="privacy" aria-label="Privacy">
        <h2>We don&apos;t collect your data</h2>
        <p>
          There are no accounts and nothing is saved. Your name and email never leave your browser. Your street
          address goes to the US Census Bureau&apos;s geocoder to find your districts; our code doesn&apos;t store or
          log it. Like any website, our host, Vercel, records basic visit data such as IP addresses.
        </p>
      </section>
      <Writer followUpEnabled={flags.followUpLetter()} />
      <footer className="about" aria-label="About and legal">
        <h2>About and legal</h2>
        <p>
          Send letters only in your own name. Each letter is yours: read it and edit anything before you send.
          Officials change and our lists can be out of date, so check the name and address before you mail a
          letter. Postage is an estimate.
        </p>
        <p>
          Not affiliated with or endorsed by any government office, the Census Bureau, the Future of Life Institute,
          or the projects whose data we use. Lists of officials and data centers last updated{" "}
          {formatLongDate(dataUpdatedOn())}.
        </p>
        <p>This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.</p>
        <p>
          Members of Congress from{" "}
          <a href="https://github.com/unitedstates/congress-legislators">congress-legislators</a>. State officials
          and mayors from <a href="https://github.com/openstates/people">Open States</a>. Data centers (c) Ringmast4r
          -{" "}
          <a href="https://github.com/Ringmast4r/Global-Data-Center-Map">Global-Data-Center-Map</a>. Planned data
          centers from the{" "}
          <a href="https://github.com/Georgeingebretsen/datacenter-opposition-tracker">
            Data Center Opposition Tracker
          </a>{" "}
          by Cam Acosta and George Ingebretsen, under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>; we keep only local, named projects
          that are still going ahead.
        </p>
        <p>
          Free and open source under the MIT license, provided as is with no warranty.{" "}
          <a href="https://github.com/gioamorim80/ai-freeze-letters">Code on GitHub</a>.
        </p>
      </footer>
    </main>
  );
}
