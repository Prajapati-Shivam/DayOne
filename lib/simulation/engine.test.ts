import { describe, expect, it } from "vitest";
import { reflectionSchema, reportSchema } from "./engine";
import { developer, developerDefinition, developerTools } from "./developer";
import {
  buildReport,
  createRun,
  eventMessage,
  parseScenario,
  replay,
  transition,
  type Command,
  type Payload,
  type Run,
} from "./engine";

const time = "2026-12-23T00:00:00.000Z";
const start = () =>
  createRun(developer, {
    runId: "987c263d-765a-4e87-a95f-91d0a4e74b26",
    slot: "developer",
    startedAt: time,
    seed: 0,
  });
const command = (run: Run, type: Command["type"], payload: Payload = {}) => ({
  runId: run.envelope.runId,
  expectedRevision: run.envelope.revision,
  nodeId: run.node.id,
  type,
  payload,
});
function advance(run: Run, type: Command["type"], payload?: Payload) {
  const result = transition(developer, run, command(run, type, payload));
  if (result.status !== "accepted")
    throw new Error("Expected an accepted command");
  return result.run;
}
const reviewed = () =>
  advance(advance(start(), "open"), "submit", {
    line: "comparison",
    repair: "inclusive",
  });
const event = () =>
  advance(reviewed(), "submit", {
    message: "rule",
    case4999: "paid",
    case5000: "free",
    case5001: "free",
  });

describe("versioned scenario engine", () => {
  it("rejects invalid prerequisite, cyclic transition, and unknown tool", () => {
    for (const changes of [
      { requires: ["message"] },
      { next: "review" },
      { tool: "missing" },
    ]) {
      const graph = structuredClone(developerDefinition);
      Object.assign(graph.nodes[1], changes);
      expect(() => parseScenario(graph, developerTools)).toThrow();
    }
  });

  it("rejects locked steps and treats exact retry as a no-op", () => {
    const run = start();
    expect(transition(developer, run, command(run, "submit"))).toMatchObject({
      status: "rejected",
    });
    const action = command(run, "open");
    const next = advance(run, "open");
    expect(run.envelope.revision).toBe(0);
    expect(transition(developer, next, action)).toEqual({
      status: "duplicate",
      run: next,
    });
    expect(
      transition(developer, next, { ...action, payload: { extra: "invalid" } }),
    ).toMatchObject({ status: "rejected" });
  });

  it("keeps the draft step active when a cutoff assertion is missing", () => {
    const run = reviewed();
    const result = transition(
      developer,
      run,
      command(run, "submit", {
        message: "rule",
        case4999: "paid",
        case5000: "skip",
        case5001: "free",
      }),
    );
    expect(result).toMatchObject({
      status: "rejected",
      message: expect.stringContaining("5000-cent"),
    });
    expect(run.envelope.revision).toBe(2);
  });

  it.each([
    ["limit", "rollback", "firstParty"],
    ["hold", "contract", "verifyPartner"],
  ])(
    "replays %s with the same event and produces a distinct full-credit ending",
    (choice, safeguard, outcome) => {
      const run = event();
      const restored = replay(
        developer,
        JSON.parse(JSON.stringify(run.envelope)),
      );
      expect(eventMessage(restored)).toContain("partner orders");
      expect(restored).toEqual(run);
      const handoff = advance(restored, "decide", {
        choice,
        safeguard,
        owner: "release",
      });
      const terminal = advance(handoff, "acknowledge");
      const report = buildReport(developer, terminal, time);
      const legacy = { ...report, reflection: undefined };
      expect(reportSchema.parse(legacy).reflection).toEqual({
        enjoyment: null,
        confidence: null,
        revision: 0,
      });
      expect(report.outcome).toBe(outcome);
      expect(
        report.artifacts.map(
          (artifact) => artifact.checks.filter((entry) => entry.passed).length,
        ),
      ).toEqual([2, 2, 2]);
      expect(
        transition(developer, terminal, command(handoff, "acknowledge")),
      ).toEqual({ status: "duplicate", run: terminal });
    },
  );

  it("accepts weaker work with evidence and rejects an unsupported save version", () => {
    const run = advance(advance(start(), "open"), "submit", {
      line: "comparison",
      repair: "strictGreater",
    });
    expect(run.artifacts[0].checks.map((item) => item.passed)).toEqual([
      true,
      false,
    ]);
    expect(() =>
      replay(developer, { ...run.envelope, contentVersion: 2 }),
    ).toThrow("Unsupported");
  });
});

it("accepts skipped and independent ratings and rejects out-of-range values", () => {
  expect(reflectionSchema.parse({ enjoyment: 5, confidence: null })).toEqual({
    enjoyment: 5,
    confidence: null,
  });
  for (const value of [0, 6, 2.5, "4"]) {
    expect(
      reflectionSchema.safeParse({ enjoyment: value, confidence: 3 }).success,
    ).toBe(false);
  }
});
