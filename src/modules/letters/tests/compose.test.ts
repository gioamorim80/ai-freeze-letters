import { describe, expect, it } from "vitest";
import { composeLetter, letterAsText, type LetterRecipient, type Sender } from "../index";
import { DEMANDS } from "../core/paragraphs";

const sender: Sender = {
  fullName: "Ana Souza",
  street: "1 Main St",
  town: "Trenton",
  state: "NJ",
  zip: "08608",
  email: "ana@example.com",
};
const groups: LetterRecipient["group"][] = ["federal", "state", "local", "national-executive", "caucus", "international"];
const recipient = (group: LetterRecipient["group"], id = `id-${group}`): LetterRecipient => ({
  id, name: "Someone", role: "Role", salutation: "Senator Someone", group,
  relationship: group === "federal" || group === "state" || group === "local" ? "constituent" : "citizen",
});
const dc = { radiusMiles: 10, count: 3, plannedCount: 1, towns: ["Edison", "Piscataway"] };

const hasThreeDemands = (text: string) =>
  /freeze/i.test(text) && /recursive self-improvement/i.test(text) && /data center/i.test(text);

describe("composeLetter", () => {
  it("every demands variant names all three demands", () => {
    for (const d of DEMANDS) expect(hasThreeDemands(d({} as never))).toBe(true);
  });

  it("every letter, for every group, carries the three demands and the international coordination ask", () => {
    for (const g of groups) {
      for (let i = 0; i < 20; i++) {
        const text = letterAsText(composeLetter(recipient(g, `r${i}`), sender, "New Jersey", null));
        expect(hasThreeDemands(text)).toBe(true);
        expect(text).toMatch(/China/);
      }
    }
  });

  it("adds the local data center paragraph only when sites are within the radius", () => {
    const withDc = composeLetter(recipient("federal"), sender, "New Jersey", dc);
    const without = composeLetter(recipient("federal"), sender, "New Jersey", { ...dc, count: 0, towns: [] });
    expect(withDc.paragraphs.length).toBe(without.paragraphs.length + 1);
    expect(withDc.paragraphs.join(" ")).toMatch(/within 10 miles/);
    expect(without.paragraphs.join(" ")).not.toMatch(/within 10 miles/);
  });

  it("is deterministic per sender and recipient, and varies across recipients", () => {
    const a = letterAsText(composeLetter(recipient("federal", "a"), sender, "New Jersey", null));
    const a2 = letterAsText(composeLetter(recipient("federal", "a"), sender, "New Jersey", null));
    expect(a).toBe(a2);
    const texts = new Set(Array.from({ length: 30 }, (_, i) => letterAsText(composeLetter(recipient("federal", `x${i}`), sender, "New Jersey", null))));
    expect(texts.size).toBeGreaterThan(10);
  });

  it("speaks as a constituent only to the sender's own representatives", () => {
    const own = composeLetter(recipient("federal"), sender, "New Jersey", null).paragraphs[0];
    const intl = composeLetter(recipient("international"), sender, "New Jersey", null).paragraphs[0];
    expect(intl).not.toMatch(/represent|one of the people you/);
    expect(own.length).toBeGreaterThan(0);
  });

  it("signs with the sender's name, address and email", () => {
    const l = composeLetter(recipient("state"), sender, "New Jersey", null);
    expect(l.signature).toEqual(["Ana Souza", "1 Main St", "Trenton, NJ 08608", "ana@example.com"]);
    expect(l.greeting).toBe("Dear Senator Someone,");
  });
});

describe("follow-up letter", () => {
  it("for every group, lists specific steps and restates that the freeze still stands", () => {
    for (const g of groups) {
      for (let i = 0; i < 10; i++) {
        const text = letterAsText(composeLetter(recipient(g, `f${i}`), sender, "New Jersey", null, "follow-up"));
        expect(text).toMatch(/do not replace, the immediate freeze/);
        expect(text).toMatch(/recursive self-improvement/);
        expect(text).not.toBe(letterAsText(composeLetter(recipient(g, `f${i}`), sender, "New Jersey", null)));
      }
    }
  });

  it("asks each kind of office for steps it can take", () => {
    const text = (g: LetterRecipient["group"]) =>
      letterAsText(composeLetter(recipient(g), sender, "New Jersey", null, "follow-up"));
    expect(text("federal")).toMatch(/Chip Security Act/);
    expect(text("state")).toMatch(/data centers/);
    expect(text("local")).toMatch(/public hearing/);
    expect(text("international")).toMatch(/IAEA/);
  });

  it("adds the local data center paragraph only when sites are within the radius", () => {
    const withDc = composeLetter(recipient("state"), sender, "New Jersey", dc, "follow-up");
    const without = composeLetter(recipient("state"), sender, "New Jersey", null, "follow-up");
    expect(withDc.paragraphs.length).toBe(without.paragraphs.length + 1);
  });

  it("defaults to the first letter when no kind is given", () => {
    const text = letterAsText(composeLetter(recipient("federal"), sender, "New Jersey", null));
    expect(text).not.toMatch(/second letter|wrote to you recently/);
  });
});
