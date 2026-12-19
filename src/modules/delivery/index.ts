/**
 * delivery: how each letter leaves. Email opens the sender's own mail app pre-filled;
 * everything else is printed and mailed (plus the office's web form when there is one).
 */
export type Channel = "email" | "print";

export interface Deliverable {
  email?: string;
  contactForm?: string;
  postal?: string[];
}

/** Email when the office publishes an address; otherwise print and mail. */
export function channelFor(r: Deliverable): Channel {
  return r.email ? "email" : "print";
}

/** mailto: link that opens the user's mail app with recipient, subject and body filled in. */
export function mailtoHref(to: string, subject: string, body: string): string {
  // encodeURIComponent, not URLSearchParams: mail apps expect %20, not "+", for spaces.
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
