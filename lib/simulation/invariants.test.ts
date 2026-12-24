import { describe, expect, it } from "vitest";
import { analyst, rates } from "./analyst";
import { developer, developerDefinition, developerTools } from "./developer";
import {
  buildReport,
  createRun,
  eventMessage,
  parseScenario,
  replay,
  transition,
  type Run,
} from "./engine";
import { marketing } from "./marketing";
import { product } from "./product";

const identity = {
  runId: "987c263d-765a-4e87-a95f-91d0a4e74b26",
  slot: "developer",
  startedAt: "2026-12-24T00:00:00.000Z",
  seed: 0,
};
const commands = [
  { nodeId: "brief", type: "open", payload: {} },
  {
    nodeId: "review",
    type: "submit",
    payload: { line: "comparison", repair: "inclusive" },
  },
  {
    nodeId: "message",
    type: "submit",
    payload: {
      message: "rule",
      case4999: "paid",
      case5000: "free",
      case5001: "skip",
    },
  },
  {
    nodeId: "partner",
    type: "decide",
    payload: { choice: "hold", safeguard: "contract", owner: "release" },
  },
  { nodeId: "staging", type: "acknowledge", payload: {} },
].map((action, expectedRevision) => ({
  ...action,
  expectedRevision,
  runId: identity.runId,
}));

function advance(run: Run, action: unknown, scenario = developer) {
  const result = transition(scenario, run, action);
  if (result.status !== "accepted")
    throw new Error("Expected an accepted transition");
  return result.run;
}

describe("Scenario validation", () => {
  it.each([
    ["duplicate ID", 1, { id: "brief" }],
    ["dangling edge", 2, { next: "absent" }],
    ["unreachable required task", 0, { next: "message" }],
    ["missing prerequisite", 1, { requires: ["missing"] }],
    ["repeated criterion", 2, { criterion: "Diagnose the boundary defect" }],
    ["unexpected weight", 1, { weight: -1 }],
    ["invalid time", 2, { time: "24:30" }],
    ["invalid trigger", 3, { trigger: "brief" }],
    ["duplicate outcome", 5, { outcome: "firstParty" }],
    [
      "dangling branch",
      3,
      {
        choices: [
          { id: "hold", label: "Hold", target: "missing" },
          { id: "limit", label: "Limit", target: "limited" },
        ],
      },
    ],
  ] as const)("rejects %s", (_, index, changes) => {
    const graph = structuredClone(developerDefinition);
    Object.assign(graph.nodes[index], changes);
    expect(() => parseScenario(graph, developerTools)).toThrow();
  });
});

describe("Transition and save integrity", () => {
  it("replays every accepted prefix, preserves past states and rejects replays with altered history", () => {
    let run = createRun(developer, identity);
    for (const action of commands) {
      const before = structuredClone(run);
      const next = advance(run, action);
      expect(run).toEqual(before);
      expect(replay(developer, next.envelope)).toEqual(next);
      expect(transition(developer, next, action)).toEqual({
        status: "duplicate",
        run: next,
      });
      run = next;
    }
    expect(run.node.kind).toBe("end");
    expect(
      transition(developer, run, { ...commands[4], nodeId: "done" }).status,
    ).toBe("rejected");
    expect(() => replay(developer, { ...run.envelope, revision: 2 })).toThrow();
    expect(() =>
      replay(developer, { ...run.envelope, actions: [...commands].reverse() }),
    ).toThrow();
    expect(() =>
      replay(developer, { ...run.envelope, saveVersion: 0 }),
    ).toThrow();
  });

  it("rejects a stale revision, a foreign run, and an invalid repair without advancing", () => {
    const run = advance(createRun(developer, identity), commands[0]);
    for (const action of [
      { ...commands[1], expectedRevision: 0 },
      { ...commands[1], runId: "77777777-7777-4777-a777-777777777777" },
      { ...commands[1], payload: { line: "comparison", repair: "untrusted" } },
      {
        ...commands[1],
        payload: { line: "comparison", repair: "inclusive", extra: "x" },
      },
    ])
      expect(transition(developer, run, action).status).toBe("rejected");
    expect(run.envelope.revision).toBe(1);
    expect(run.artifacts).toHaveLength(0);
  });

  it("uses the seed to select a message reproducibly across reloads", () => {
    const graph = structuredClone(developerDefinition);
    Object.assign(graph.nodes[3], {
      variants: ["First message", "Second message"],
    });
    const scenario = parseScenario(graph, developerTools);
    for (const [seed, expected] of [
      [0, "First message"],
      [1, "Second message"],
      [4294967295, "Second message"],
    ] as const) {
      const initial = createRun(scenario, { ...identity, seed });
      const run = commands
        .slice(0, 3)
        .reduce((state, action) => advance(state, action, scenario), initial);
      expect(eventMessage(run)).toBe(expected);
      expect(eventMessage(replay(scenario, run.envelope))).toBe(expected);
    }
  });

  it("explains zero, partial and full evidence independently of ratings", () => {
    const inputs = structuredClone(commands);
    inputs[1].payload = { line: "parameter", repair: "strictGreater" };
    inputs[2].payload = {
      message: "always",
      case4999: "paid",
      case5000: "free",
      case5001: "skip",
    };
    const run = inputs.reduce(
      (state, action) => advance(state, action),
      createRun(developer, identity),
    );
    const report = buildReport(developer, run, identity.startedAt);
    expect(
      report.artifacts.map(
        (item) => item.checks.filter((check) => check.passed).length,
      ),
    ).toEqual([0, 1, 2]);
    expect(report.artifacts[0].checks[0].explanation).toContain(
      "Flag the comparison",
    );
    expect(report.artifacts[1].checks[0].explanation).toContain("conditional");
    expect(report.reflection).toEqual({
      enjoyment: null,
      confidence: null,
      revision: 0,
    });
  });
});

describe("Task boundaries", () => {
  it("rejects duplicate backlog items, early help, and a deferred item already in scope", () => {
    for (const items of [
      "copy,copy",
      "help",
      "validation",
      "normalization,validation,export",
    ]) {
      expect(product.tools.productBacklog({ items }, new Map())).toEqual(
        expect.any(String),
      );
    }
    const previous = new Map([
      ["backlog", { items: "normalization,validation" }],
    ]);
    expect(
      product.tools.productUpdate(
        {
          outcome: "failures",
          signal: "failures",
          deferred: "validation",
          reason: "impact",
        },
        previous,
      ),
    ).toContain("outside");
  });
  it("leaves the rate unavailable for empty and pending-only records", () => {
    for (const rows of [
      [],
      [{ id: "E1", region: "East", outcome: "pending" as const }],
    ]) {
      expect(rates(rows)).toEqual({ known: 0, late: 0, rate: null });
    }
    const counts = {
      deduplicate: "yes",
      trim: "yes",
      eastLate: "2",
      eastKnown: "5",
      eastRate: "40",
      westLate: "1",
      westKnown: "5",
      westRate: "20",
    };
    for (const changes of [
      { eastRate: "" },
      { eastRate: "NaN" },
      { westKnown: "0" },
      { westLate: "6" },
      { eastKnown: "2.5" },
    ]) {
      expect(
        analyst.tools.analystClean({ ...counts, ...changes }, new Map()),
      ).toEqual(expect.any(String));
    }
  });
  it("rejects unsupported package sizes and nonfinite pilot costs", () => {
    expect(
      marketing.tools.marketingBudget(
        {
          senders: "450",
          merchants: "300",
          sendersChannel: "search",
          merchantsChannel: "newsletter",
        },
        new Map(),
      ),
    ).toEqual(expect.any(String));
    expect(
      marketing.tools.marketingPilot(
        {
          sendersCost: "Infinity",
          merchantsCost: "15",
          recommendation: "senders",
          reason: "cost",
        },
        new Map(),
      ),
    ).toEqual(expect.any(String));
  });
});
