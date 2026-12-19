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
      <Writer />
      <footer className="colophon">
        <p>
          Your name and email stay in your browser. Only your street address is sent to the US Census geocoder to
          find your districts, and it is not stored.
        </p>
        <p>
          Sources: congress-legislators, Open States, Census geocoder, Global Data Center Map. Data built on the date
          in the project manifest.
        </p>
      </footer>
    </main>
  );
}
