import { describe, expect, it } from "vitest";
import { analyst, deliveryRows, regionalRates } from "./analyst";
import {
  buildReport,
  createRun,
  replay,
  transition,
  type Command,
  type Payload,
  type Run,
  type Scenario,
} from "./engine";
import { marketing } from "./marketing";
import { parsePlan, product } from "./product";

const at = "2026-12-23T00:00:00.000Z";
const start = (scenario: Scenario) =>
  createRun(scenario, {
    runId: "987c263d-765a-4e87-a95f-91d0a4e74b26",
    slot: "primary",
    startedAt: at,
    seed: 0,
  });
function step(
  scenario: Scenario,
  run: Run,
  type: Command["type"],
  payload: Payload = {},
) {
  return transition(scenario, run, {
    runId: run.envelope.runId,
    nodeId: run.node.id,
    expectedRevision: run.envelope.revision,
    type,
    payload,
  });
}
function accept(
  scenario: Scenario,
  run: Run,
  type: Command["type"],
  payload?: Payload,
) {
  const result = step(scenario, run, type, payload);
  if (result.status !== "accepted") throw new Error(JSON.stringify(result));
  return result.run;
}
const firstTask = (scenario: Scenario) =>
  accept(scenario, start(scenario), "open");
const ready = (scenario: Scenario, first: Payload, second: Payload) =>
  accept(
    scenario,
    accept(scenario, firstTask(scenario), "submit", first),
    "submit",
    second,
  );
const allocation = {
  senders: "300",
  merchants: "300",
  sendersChannel: "search",
  merchantsChannel: "newsletter",
};
const cleaning = {
  deduplicate: "yes",
  trim: "yes",
  eastLate: "2",
  eastKnown: "5",
  eastRate: "40",
  westLate: "1",
  westKnown: "5",
  westRate: "20",
};

function checkEndings(
  scenario: Scenario,
  event: Run,
  branches: [Payload, Payload],
) {
  for (const decision of branches) {
    const resumed = replay(scenario, event.envelope);
    const handoff = accept(scenario, resumed, "decide", decision);
    const report = buildReport(
      scenario,
      accept(scenario, handoff, "acknowledge"),
      at,
    );
    expect(report.outcome).toBe(decision.choice);
    expect(
      report.artifacts.map(
        (artifact) => artifact.checks.filter((check) => check.passed).length,
      ),
    ).toEqual([2, 2, 2]);
  }
}

describe("planning and analysis workdays", () => {
  it("validates Product Manager capacity and dependencies, then accepts both plans", () => {
    expect(parsePlan("", false)).toContain("at least one");
    expect(parsePlan("normalization,validation,copy,export", false)).toContain(
      "six-point",
    );
    expect(parsePlan("validation", false)).toContain("requires");
    const event = ready(
      product,
      { items: "normalization,validation,copy" },
      {
        outcome: "failures",
        signal: "failures",
        deferred: "export",
        reason: "impact",
      },
    );
    expect(
      step(product, event, "decide", {
        choice: "revise",
        items: "normalization,validation,copy,help",
        reason: "help",
        followUp: "product",
      }),
    ).toMatchObject({ status: "rejected" });
    checkEndings(product, event, [
      { choice: "keep", items: "", reason: "protect", followUp: "support" },
      {
        choice: "revise",
        items: "normalization,copy,help",
        reason: "help",
        followUp: "product",
      },
    ]);
  });

  it("computes cleaned and corrected regional rates and separates published rates from held rates", () => {
    expect(deliveryRows(false, false)).toHaveLength(11);
    expect(regionalRates(deliveryRows(true, true))).toEqual([
      { region: "East", late: 2, known: 5, rate: 40 },
      { region: "West", late: 1, known: 5, rate: 20 },
    ]);
    expect(regionalRates(deliveryRows(true, true, true))[0]).toEqual({
      region: "East",
      late: 2,
      known: 4,
      rate: 50,
    });
    expect(
      step(analyst, firstTask(analyst), "submit", {
        ...cleaning,
        eastRate: "101",
      }),
    ).toMatchObject({ status: "rejected" });
    const event = ready(analyst, cleaning, {
      metric: "rate",
      finding: "east",
      caveat: "sample",
    });
    const hold = { choice: "hold", denominator: "4", followUp: "verify" };
    const provisional = {
      choice: "provisional",
      denominator: "4",
      followUp: "refresh",
    };
    expect(
      accept(analyst, event, "decide", hold).artifacts.at(-1)?.values.join(" "),
    ).not.toContain("50%");
    expect(
      accept(analyst, event, "decide", provisional)
        .artifacts.at(-1)
        ?.values.join(" "),
    ).toContain("50%");
    checkEndings(analyst, event, [hold, provisional]);
  });

  it("rejects incompatible campaign channels and validates full or split funding", () => {
    expect(
      step(marketing, firstTask(marketing), "submit", {
        ...allocation,
        sendersChannel: "newsletter",
      }),
    ).toMatchObject({ status: "rejected" });
    const event = ready(marketing, allocation, {
      sendersCost: "10",
      merchantsCost: "15",
      recommendation: "senders",
      reason: "cost",
    });
    expect(
      step(marketing, event, "decide", {
        ...allocation,
        choice: "split",
        measure: "compare",
      }),
    ).toMatchObject({ status: "rejected" });
    checkEndings(marketing, event, [
      {
        ...allocation,
        choice: "focused",
        merchants: "0",
        measure: "efficiency",
      },
      {
        ...allocation,
        choice: "split",
        senders: "150",
        merchants: "150",
        measure: "compare",
      },
    ]);
  });
});
