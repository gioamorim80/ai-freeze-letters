import { afterEach, describe, expect, it } from "vitest";
import { flags } from "@/shared";

describe("flags.whyThisMatters", () => {
  afterEach(() => {
    delete process.env.FEATURE_WHY_THIS_MATTERS;
  });

  it("is on when the variable is not set", () => {
    expect(flags.whyThisMatters()).toBe(true);
  });

  it("is off only when set to false", () => {
    process.env.FEATURE_WHY_THIS_MATTERS = "false";
    expect(flags.whyThisMatters()).toBe(false);
  });
});
