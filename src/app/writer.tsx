"use client";

/**
 * The writer: collects the sender's details, fetches recipients for the address, composes letters
 * in the browser and hands each one to the right channel. Wiring only; content lives in modules.
 */
import { useMemo, useState } from "react";
import { composeLetter, letterAsText, type Letter, type LetterKind, type Sender } from "@/modules/letters";
import { channelFor, estimatePostage, formatDollars, groupByPriority, mailtoHref, stampFor, STAMP_PRICES } from "@/modules/delivery";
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

export default function Writer({ followUpEnabled = false }: { followUpEnabled?: boolean }) {
  const [kind, setKind] = useState<LetterKind>("first");
  const [sender, setSender] = useState<Sender>(EMPTY);
  const [packet, setPacket] = useState<Packet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  // Printed letters the user chose to skip (all are selected by default).
  const [skipped, setSkipped] = useState<Set<string>>(new Set());

  const letters = useMemo(() => {
    if (!packet) return new Map<string, Letter>();
    const dc = packet.datacenters.count > 0 ? packet.datacenters : null;
    return new Map(packet.recipients.map((r) => [r.id, composeLetter(r, sender, packet.location.stateName, dc, followUpEnabled ? kind : "first")]));
  }, [packet, sender, kind, followUpEnabled]);

  const emailRecipients = packet?.recipients.filter((r) => channelFor(r) === "email") ?? [];
  const printRecipients = packet?.recipients.filter((r) => channelFor(r) === "print") ?? [];
  const printGroups = groupByPriority(printRecipients);
  const selectedPrint = printRecipients.filter((r) => !skipped.has(r.id));
  const postage = estimatePostage(selectedPrint);

  /** Toggle one letter, or a whole group when several ids are passed. */
  const toggle = (ids: string[], include: boolean) => {
    const next = new Set(skipped);
    ids.forEach((id) => (include ? next.delete(id) : next.add(id)));
    setSkipped(next);
  };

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
      setSkipped(new Set());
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
        {followUpEnabled && (
          <fieldset className="kind">
            <legend>Which letter?</legend>
            <label>
              <input type="radio" name="kind" checked={kind === "first"} onChange={() => setKind("first")} />
              <span>
                <strong>First letter.</strong> Asks for the freeze, the ban on recursive self-improvement and caps on
                data centers.
              </span>
            </label>
            <label>
              <input type="radio" name="kind" checked={kind === "follow-up"} onChange={() => setKind("follow-up")} />
              <span>
                <strong>Follow-up letter.</strong> For people who already wrote once: specific steps each office can
                take, such as tracking AI chips, protecting whistleblowers and conditions on new data centers.
              </span>
            </label>
          </fieldset>
        )}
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
            each one, and mail it. They are listed in order of priority: if stamps add up, uncheck from the bottom.
            A Forever stamp is {formatDollars(STAMP_PRICES.forever)} and covers any letter inside the US, including the
            UN in New York; Forever stamps you already own still work. Letters abroad need a Global Forever stamp (
            {formatDollars(STAMP_PRICES.global)}).
          </p>
          {printGroups.map(({ group, items }) => {
            const groupCost = estimatePostage(items);
            const allOn = items.every((r) => !skipped.has(r.id));
            return (
              <div key={group} className="print-group">
                <label className="group-head">
                  <input
                    type="checkbox"
                    checked={allOn}
                    onChange={(e) => toggle(items.map((r) => r.id), e.target.checked)}
                  />
                  <span className="group-name">{GROUP_LABEL[group as Recipient["group"]] ?? group}</span>
                  <span className="group-cost">
                    {items.length} letter{items.length === 1 ? "" : "s"} · {formatDollars(groupCost.dollars)}
                  </span>
                </label>
                <ul className="list">
                  {items.map((r) => (
                    <li key={r.id} className={skipped.has(r.id) ? "skipped" : ""}>
                      <label className="who pick">
                        <input type="checkbox" checked={!skipped.has(r.id)} onChange={(e) => toggle([r.id], e.target.checked)} />
                        <span>
                          <strong>{r.name}</strong>
                          <span>
                            {r.role} · {stampFor(r) === "global" ? `Global stamp ${formatDollars(STAMP_PRICES.global)}` : `Forever stamp ${formatDollars(STAMP_PRICES.forever)}`}
                          </span>
                        </span>
                      </label>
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
              </div>
            );
          })}
          <div className="postage-total">
            <p>
              <strong>{postage.letters}</strong> of {printRecipients.length} letters selected ·{" "}
              {postage.forever} Forever stamp{postage.forever === 1 ? "" : "s"}
              {postage.global > 0 && ` + ${postage.global} Global stamp${postage.global === 1 ? "" : "s"}`} ·{" "}
              <strong>{formatDollars(postage.dollars)}</strong> in postage
            </p>
            <button className="primary" disabled={postage.letters === 0} onClick={() => window.print()}>
              Print {postage.letters} selected letter{postage.letters === 1 ? "" : "s"}
            </button>
          </div>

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
            {groupByPriority(selectedPrint).flatMap((g) => g.items).map((r) => (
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
