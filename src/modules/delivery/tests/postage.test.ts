import { describe, expect, it } from "vitest";
import { estimatePostage, formatDollars, groupByPriority, stampFor } from "../index";

const r = (group: string, abroad = false) => ({ group, abroad });

describe("postage", () => {
  it("uses a Forever stamp in the US and a Global stamp abroad", () => {
    expect(stampFor(r("international"))).toBe("forever"); // the UN is in New York
    expect(stampFor(r("international", true))).toBe("global");
  });

  it("totals the Trenton packet without float noise: 11 Forever + 1 Global = $10.77", () => {
    const letters = [...Array.from({ length: 11 }, () => r("federal")), r("international", true)];
    const e = estimatePostage(letters);
    expect(e).toEqual({ letters: 12, forever: 11, global: 1, dollars: 10.77 });
    expect(formatDollars(e.dollars)).toBe("$10.77");
  });

  it("costs nothing when nothing is selected", () => {
    expect(estimatePostage([])).toEqual({ letters: 0, forever: 0, global: 0, dollars: 0 });
  });

  it("orders groups federal, state, local, caucus, executive, international, unknown last, and drops empty groups", () => {
    const g = groupByPriority([r("international"), r("mystery"), r("caucus"), r("federal"), r("state"), r("federal")]);
    expect(g.map((x) => x.group)).toEqual(["federal", "state", "caucus", "international", "mystery"]);
    expect(g[0].items).toHaveLength(2);
  });
});
