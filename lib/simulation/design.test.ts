import { describe, expect, it } from "vitest";
import {
  architect,
  north,
  receptionMoves,
  validateLayout,
  west,
} from "./architect";
import { designer } from "./designer";
import {
  buildReport,
  createRun,
  transition,
  type Payload,
  type Scenario,
} from "./engine";

describe("concept layout validation", () => {
  it("checks physical constraints before accepting a plan", () => {
    expect(validateLayout({})).toContain("all three zones");
    expect(validateLayout({ ...west, storageColumn: "6" })).toContain(
      "outside",
    );
    expect(validateLayout({ ...west, storageRow: "1" })).toContain(
      "circulation",
    );
    expect(validateLayout({ ...west, storageColumn: "2" })).toContain(
      "overlap",
    );
    expect(validateLayout({ ...west, receptionColumn: "3" })).toContain("edge");
    expect(
      validateLayout({ ...west, storageOrientation: "vertical" }),
    ).toHaveLength(3);
    expect(validateLayout(west, true)).toHaveLength(3);
    expect(
      validateLayout({ ...west, waitingOrientation: "vertical" }, true),
    ).toContain("overlap");
    expect([receptionMoves(west), receptionMoves(north)]).toEqual([4, 5]);
  });
});

function complete(
  scenario: Scenario,
  first: Payload,
  second: Payload,
  decision: Payload,
) {
  const at = "2026-12-24T00:00:00.000Z";
  let run = createRun(scenario, {
    runId: "987c263d-765a-4e87-a95f-91d0a4e74b26",
    slot: "primary",
    startedAt: at,
    seed: 0,
  });
  for (const [type, payload] of [
    ["open", {}],
    ["submit", first],
    ["submit", second],
    ["decide", decision],
    ["acknowledge", {}],
  ] as const) {
    const result = transition(scenario, run, {
      runId: run.envelope.runId,
      nodeId: run.node.id,
      expectedRevision: run.envelope.revision,
      type,
      payload,
    });
    if (result.status !== "accepted") throw new Error(JSON.stringify(result));
    run = result.run;
  }
  const report = buildReport(scenario, run, at);
  expect(report.outcome).toBe(decision.choice);
  expect(
    report.artifacts.every((artifact) =>
      artifact.checks.every((check) => check.passed),
    ),
  ).toBe(true);
  return report;
}

it("connects the observations to the wireframe and both client responses", () => {
  const review = {
    color: "status",
    colorImpact: "unclear",
    help: "support",
    helpImpact: "delay",
  };
  const frame = {
    top: "status",
    middle: "tracking",
    bottom: "support",
    reason: "status",
  };
  expect(
    designer.tools.designWireframe({ ...frame, bottom: "tracking" }, new Map()),
  ).toContain("exactly once");
  for (const choice of ["tracking", "support"]) {
    const report = complete(designer, review, frame, {
      choice,
      secondary: choice === "tracking" ? "support" : "tracking",
      test: choice,
    });
    expect(report.artifacts[2].values[0]).toContain(
      "Contact support → Track parcel",
    );
    expect(report.artifacts[2].values[1]).toEqual(
      choice === "tracking"
        ? "Primary action: Track parcel"
        : "Primary action: Contact support",
    );
  }
});

it("compares access and records both capacity responses", () => {
  const compare = { nearer: "west", route: "adjacent" };
  const expanded = complete(architect, west, compare, {
    ...west,
    choice: "expand",
    reason: "space",
  });
  const retained = complete(architect, west, compare, {
    choice: "retain",
    reason: "appointments",
  });
  expect(expanded.artifacts[2].values).toContain(
    "6 waiting cells · 5 unassigned cells",
  );
  expect(retained.artifacts[2].values).toContain(
    "4 waiting cells · 7 unassigned cells",
  );
});
