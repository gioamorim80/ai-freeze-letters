"use client";

/**
 * The writer: collects the sender's details, fetches recipients for the address, composes letters
 * in the browser and hands each one to the right channel. Wiring only; content lives in modules.
 */
import { useMemo, useState } from "react";
import { composeLetter, letterAsText, type Letter, type Sender } from "@/modules/letters";
import { channelFor, mailtoHref } from "@/modules/delivery";
import { listStatements } from "@/modules/petitions";
import type { Recipient } from "@/modules/officials-directory";
import type { NearbyResult } from "@/modules/datacenters";

interface Packet {
  location: { matchedAddress: string; state: string; stateName: string };
  recipients: Recipient[];
  datacenters: NearbyResult;
}

const EMPTY: Sender = { fullName: "", street: "", town: "", state: "", zip: "", email: "" };

const GROUP_LABEL: Record<Recipient["group"], string> = {
  federal: "Congress",
  state: "Your state",
  local: "Your town",
  caucus: "AI safety caucus",
  "national-executive": "White House and cabinet",
  international: "International",
};

export default function Writer() {
  const [sender, setSender] = useState<Sender>(EMPTY);
  const [packet, setPacket] = useState<Packet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);

  const letters = useMemo(() => {
    if (!packet) return new Map<string, Letter>();
    const dc = packet.datacenters.count > 0 ? packet.datacenters : null;
    return new Map(packet.recipients.map((r) => [r.id, composeLetter(r, sender, packet.location.stateName, dc)]));
  }, [packet, sender]);

  const emailRecipients = packet?.recipients.filter((r) => channelFor(r) === "email") ?? [];
  const printRecipients = packet?.recipients.filter((r) => channelFor(r) === "print") ?? [];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const address = `${sender.street}, ${sender.town}, ${sender.state} ${sender.zip}`;
      const res = await fetch("/api/recipients", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Lookup failed.");
      setPacket(json as Packet);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  const field = (key: keyof Sender, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field">
      <span>{label}</span>
      <input
        required
        value={sender[key]}
        onChange={(e) => setSender({ ...sender, [key]: e.target.value })}
        {...props}
      />
    </label>
  );

  const mark = (id: string) => setDone(new Set(done).add(id));

  return (
    <section className="writer">
      <form className="form" onSubmit={submit}>
        <h2>Your details</h2>
        <p className="note">Letters are signed with these. Use the address where you are registered to vote.</p>
        {field("fullName", "Full name", { autoComplete: "name" })}
        {field("street", "Street address", { autoComplete: "street-address" })}
        <div className="row">
          {field("town", "Town or city", { autoComplete: "address-level2" })}
          {field("state", "State", { autoComplete: "address-level1", maxLength: 2, placeholder: "NJ", pattern: "[A-Za-z]{2}" })}
          {field("zip", "ZIP", { autoComplete: "postal-code", inputMode: "numeric", pattern: "\\d{5}" })}
        </div>
        {field("email", "Your email", { type: "email", autoComplete: "email" })}
        <button className="primary" disabled={loading}>
          {loading ? "Finding your officials..." : "Write my letters"}
        </button>
        {error && <p className="error" role="alert">{error}</p>}
      </form>

      {packet && (
        <div className="results">
          <p className="matched">
            Letters for <strong>{packet.location.matchedAddress}</strong>.{" "}
            {packet.datacenters.count > 0
              ? `${packet.datacenters.count} data center site${packet.datacenters.count === 1 ? "" : "s"} within ${packet.datacenters.radiusMiles} miles, so your letters include a paragraph on local impact.`
              : `No known data center sites within ${packet.datacenters.radiusMiles} miles.`}
          </p>

          <h2>1. Send by email <span className="count">{done.size > 0 ? `${[...done].filter((d) => emailRecipients.some((r) => r.id === d)).length} of ` : ""}{emailRecipients.length}</span></h2>
          <p className="note">Each button opens your mail app with the letter filled in. Read it, then press send.</p>
          <ul className="list">
            {emailRecipients.map((r) => {
              const l = letters.get(r.id)!;
              return (
                <li key={r.id} className={done.has(r.id) ? "sent" : ""}>
                  <div className="who">
                    <span className="tag">{GROUP_LABEL[r.group]}</span>
                    <strong>{r.name}</strong>
                    <span>{r.role}</span>
                  </div>
                  <div className="actions">
                    <button className="link" onClick={() => setOpen(open === r.id ? null : r.id)}>
                      {open === r.id ? "Hide letter" : "Read letter"}
                    </button>
                    <a className="primary small" href={mailtoHref(r.email!, l.subject, letterAsText(l))} onClick={() => mark(r.id)}>
                      Open in mail
                    </a>
                  </div>
                  {open === r.id && <LetterView letter={l} />}
                </li>
              );
            })}
          </ul>

          <h2>2. Print, sign and mail <span className="count">{printRecipients.length}</span></h2>
          <p className="note">
            These offices do not publish an email address. Print the letters (one per page, address at the top), sign
            each one, and mail it. Most need a standard stamp; the OECD letter goes to France and needs international
            postage.
          </p>
          <button className="primary" onClick={() => window.print()}>
            Print all {printRecipients.length} letters
          </button>
          <ul className="list">
            {printRecipients.map((r) => (
              <li key={r.id}>
                <div className="who">
                  <span className="tag">{GROUP_LABEL[r.group]}</span>
                  <strong>{r.name}</strong>
                  <span>{r.role}</span>
                </div>
                <div className="actions">
                  <button className="link" onClick={() => setOpen(open === r.id ? null : r.id)}>
                    {open === r.id ? "Hide letter" : "Read letter"}
                  </button>
                  {r.contactForm && (
                    <a className="link" href={r.contactForm} target="_blank" rel="noreferrer">
                      Also send online
                    </a>
                  )}
                </div>
                {open === r.id && <LetterView letter={letters.get(r.id)!} />}
              </li>
            ))}
          </ul>

          <h2>3. Add your name</h2>
          <p className="note">Public statements you can sign yourself. We never sign for you.</p>
          <ul className="list">
            {listStatements().map((s) => (
              <li key={s.id}>
                <div className="who">
                  <span className="tag">{s.organizer}</span>
                  <strong>{s.title}</strong>
                  <span>{s.summary}</span>
                </div>
                <div className="actions">
                  <a className="primary small" href={s.url} target="_blank" rel="noreferrer">
                    Open and sign
                  </a>
                </div>
              </li>
            ))}
          </ul>

          <div className="print-only">
            {printRecipients.map((r) => (
              <article key={r.id} className="printed">
                <div className="from">{letters.get(r.id)!.signature.slice(0, 3).map((x) => <div key={x}>{x}</div>)}</div>
                <div className="date">{new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
                <div className="to">{(r.postal ?? []).map((x) => <div key={x}>{x}</div>)}</div>
                <LetterView letter={letters.get(r.id)!} signLine />
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function LetterView({ letter, signLine = false }: { letter: Letter; signLine?: boolean }) {
  return (
    <div className="letter">
      <p>{letter.greeting}</p>
      {letter.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <div className="sign-off">
        <p>{letter.closing}</p>
        {signLine && <div className="signature-space" />}
        {letter.signature.map((x) => (
          <div key={x}>{x}</div>
        ))}
      </div>
    </div>
  );
}
