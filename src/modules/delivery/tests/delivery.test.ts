import { describe, expect, it } from "vitest";
import { channelFor, mailtoHref } from "../index";

describe("delivery", () => {
  it("emails when an address is published, prints otherwise", () => {
    expect(channelFor({ email: "a@b.gov" })).toBe("email");
    expect(channelFor({ contactForm: "https://x.gov", postal: ["x"] })).toBe("print");
  });

  it("encodes spaces as %20 and keeps line breaks, so mail apps show the letter as written", () => {
    const href = mailtoHref("asm@njleg.org", "Freeze AI now", "Dear A,\n\nLine & more");
    expect(href.startsWith("mailto:asm%40njleg.org?subject=Freeze%20AI%20now&body=")).toBe(true);
    expect(href).toContain("%0A%0A");
    expect(href).toContain("%26");
    expect(href).not.toContain("+");
  });

  it("cannot be steered into extra recipients or headers by a crafted name or body", () => {
    const href = mailtoHref("a@b.gov", "s", "x&cc=evil@x.com\r\nbcc: evil@x.com");
    const params = new URL(href).searchParams;
    expect(params.get("cc")).toBeNull();
    expect(params.get("bcc")).toBeNull();
  });
});
