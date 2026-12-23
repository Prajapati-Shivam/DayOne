import { describe, expect, it } from "vitest";
import { demoFixture, demoFixtureSchema } from "./schema";

describe("starter content fixture", () => {
  it("parses the seeded demo fixture", () => {
    expect(demoFixture.durationMinutes).toBe(15);
    expect(demoFixtureSchema.safeParse(demoFixture).success).toBe(true);
  });

  it("rejects an empty title or unsupported role", () => {
    expect(
      demoFixtureSchema.safeParse({ ...demoFixture, title: "" }).success,
    ).toBe(false);
    expect(
      demoFixtureSchema.safeParse({ ...demoFixture, role: "Architect" })
        .success,
    ).toBe(false);
  });
});
