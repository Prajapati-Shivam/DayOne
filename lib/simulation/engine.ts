import { z } from "zod";

const id = z.string().regex(/^[A-Za-z][A-Za-z0-9-]{0,59}$/);
const label = z.string().trim().min(1);
const base = { id, requires: z.array(id) };
const visible = {
  ...base,
  title: label,
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  text: label,
};
const objective = { ...visible, tool: id, criterion: label };
const nodeSchema = z.discriminatedUnion("kind", [
  z.strictObject({ ...visible, kind: z.literal("brief"), next: id }),
  z.strictObject({ ...objective, kind: z.literal("task"), next: id }),
  z.strictObject({
    ...objective,
    kind: z.literal("event"),
    trigger: id,
    variants: z.array(label).min(1),
    choices: z.tuple([
      z.strictObject({ id, label, target: id }),
      z.strictObject({ id, label, target: id }),
    ]),
  }),
  z.strictObject({
    ...visible,
    kind: z.literal("handoff"),
    outcome: id,
    next: id,
  }),
  z.strictObject({ ...base, kind: z.literal("end") }),
]);
const scenarioSchema = z.strictObject({
  schemaVersion: z.literal(1),
  contentVersion: z.number().int().positive(),
  id,
  role: label,
  start: id,
  nodes: z.array(nodeSchema).length(7),
});
const payloadSchema = z.record(id, z.string().max(100));
const commandSchema = z.strictObject({
  runId: z.uuid(),
  expectedRevision: z.number().int().min(0).max(4),
  nodeId: id,
  type: z.enum(["open", "submit", "decide", "acknowledge"]),
  payload: payloadSchema,
});
export const envelopeSchema = z.strictObject({
  saveVersion: z.literal(1),
  contentVersion: z.number().int().positive(),
  scenarioId: id,
  slot: id,
  runId: z.uuid(),
  startedAt: z.iso.datetime(),
  seed: z.number().int().min(0).max(0xffffffff),
  revision: z.number().int().min(0).max(5),
  actions: z.array(commandSchema).max(5),
});

const artifactSchema = z.strictObject({
  criterion: label,
  values: z.array(label).min(1),
  checks: z.tuple([
    z.strictObject({ passed: z.boolean(), explanation: label }),
    z.strictObject({ passed: z.boolean(), explanation: label }),
  ]),
});
const rating = z.number().int().min(1).max(5).nullable();
export const reflectionSchema = z.strictObject({
  enjoyment: rating,
  confidence: rating,
});
export type Reflection = z.infer<typeof reflectionSchema>;

export const reportSchema = z.strictObject({
  saveVersion: z.literal(1),
  completedAt: z.iso.datetime(),
  runId: z.uuid(),
  slot: id,
  scenarioId: id,
  contentVersion: z.number().int().positive(),
  role: label,
  outcome: id,
  title: label,
  summary: label,
  artifacts: z.array(artifactSchema).length(3),
  reflection: reflectionSchema
    .extend({
      revision: z.number().int().nonnegative(),
    })
    .default({ enjoyment: null, confidence: null, revision: 0 }),
});

export type Node = z.infer<typeof nodeSchema>;
type Definition = z.infer<typeof scenarioSchema>;
export type Command = z.infer<typeof commandSchema>;
export type Envelope = z.infer<typeof envelopeSchema>;
export type Report = z.infer<typeof reportSchema>;
export type Payload = z.infer<typeof payloadSchema>;
type Artifact = z.infer<typeof artifactSchema>;
export type Evaluation = Omit<Artifact, "criterion"> & { choice?: string };
export type Adapter = (
  input: Payload,
  previous: ReadonlyMap<string, Payload>,
) => Evaluation | string;
export type Scenario = Definition & {
  byId: ReadonlyMap<string, Node>;
  tools: Readonly<Record<string, Adapter>>;
};
export type Run = {
  envelope: Envelope;
  node: Node;
  artifacts: Artifact[];
  handoff?: Extract<Node, { kind: "handoff" }>;
};

export function parseScenario(
  input: unknown,
  tools: Scenario["tools"],
): Scenario {
  const scenario = scenarioSchema.parse(input);
  const byId = new Map(scenario.nodes.map((node) => [node.id, node]));
  if (byId.size !== scenario.nodes.length)
    throw new Error("Duplicate node ID.");
  const reached = new Set<string>();
  const outcomes = new Set<string>();
  const sequence = ["brief", "task", "task", "event", "handoff", "end"];
  function visit(nodeId: string, path: Node[]) {
    const node = byId.get(nodeId);
    const prior = new Set(path.map((step) => step.id));
    if (!node || prior.has(nodeId) || node.kind !== sequence[path.length]) {
      throw new Error("Invalid scenario route.");
    }
    if (
      new Set(node.requires).size !== node.requires.length ||
      node.requires.some((required) => !prior.has(required))
    ) {
      throw new Error("Invalid prerequisite.");
    }
    reached.add(nodeId);
    const nextPath = [...path, node];
    if (node.kind === "task" || node.kind === "event") {
      if (
        !Object.hasOwn(tools, node.tool) ||
        path.some(
          (step) => "criterion" in step && step.criterion === node.criterion,
        )
      ) {
        throw new Error("Invalid tool or repeated rubric criterion.");
      }
    }
    if (node.kind === "event") {
      const [first, second] = node.choices;
      if (
        node.trigger !== path.at(-1)?.id ||
        first.id === second.id ||
        first.target === second.target
      ) {
        throw new Error("Invalid event trigger or choices.");
      }
      for (const choice of node.choices) visit(choice.target, nextPath);
    } else if (node.kind !== "end") {
      if (node.kind === "handoff") outcomes.add(node.outcome);
      visit(node.next, nextPath);
    }
  }
  visit(scenario.start, []);
  if (reached.size !== byId.size || outcomes.size !== 2)
    throw new Error("Unreachable nodes or duplicate outcomes.");
  return { ...scenario, byId, tools };
}

export function createRun(
  scenario: Scenario,
  identity: Pick<Envelope, "runId" | "slot" | "startedAt" | "seed">,
): Run {
  const envelope = envelopeSchema.parse({
    ...identity,
    saveVersion: 1,
    contentVersion: scenario.contentVersion,
    scenarioId: scenario.id,
    revision: 0,
    actions: [],
  });
  return { envelope, node: scenario.byId.get(scenario.start)!, artifacts: [] };
}

const actionFor = {
  brief: "open",
  task: "submit",
  event: "decide",
  handoff: "acknowledge",
  end: null,
} as const;
export function transition(
  scenario: Scenario,
  run: Run,
  input: unknown,
):
  | { status: "accepted" | "duplicate"; run: Run }
  | { status: "rejected"; message: string } {
  const rejected = (message: string) => ({
    status: "rejected" as const,
    message,
  });
  const parsed = commandSchema.safeParse(input);
  if (!parsed.success) return rejected("Check the submitted fields.");
  const action = parsed.data;
  const { envelope, node } = run;
  if (action.runId !== envelope.runId)
    return rejected("This action belongs to another run.");
  const prior = envelope.actions[action.expectedRevision];
  if (
    prior &&
    prior.nodeId === action.nodeId &&
    prior.type === action.type &&
    Object.keys(prior.payload).length === Object.keys(action.payload).length &&
    Object.entries(prior.payload).every(
      ([key, value]) => action.payload[key] === value,
    )
  ) {
    return { status: "duplicate", run };
  }
  if (
    node.kind === "end" ||
    action.type !== actionFor[node.kind] ||
    action.nodeId !== node.id ||
    action.expectedRevision !== envelope.revision
  ) {
    return rejected("This step is no longer active.");
  }
  let artifacts = run.artifacts;
  let successor: string;
  if (node.kind === "task" || node.kind === "event") {
    const previous = new Map(
      envelope.actions.map((entry) => [entry.nodeId, entry.payload]),
    );
    const result = scenario.tools[node.tool](action.payload, previous);
    if (typeof result === "string") return rejected(result);
    const choice =
      node.kind === "event" &&
      node.choices.find((option) => option.id === result.choice);
    if (node.kind === "event" && !choice)
      return rejected("Choose a response to the event.");
    successor = node.kind === "task" ? node.next : choice ? choice.target : "";
    artifacts = [
      ...artifacts,
      {
        criterion: node.criterion,
        values: result.values,
        checks: result.checks,
      },
    ];
  } else {
    if (Object.keys(action.payload).length)
      return rejected("This step does not accept fields.");
    successor = node.next;
  }
  return {
    status: "accepted",
    run: {
      envelope: {
        ...envelope,
        revision: envelope.revision + 1,
        actions: [...envelope.actions, action],
      },
      node: scenario.byId.get(successor)!,
      artifacts,
      handoff: node.kind === "handoff" ? node : run.handoff,
    },
  };
}

export function replay(scenario: Scenario, saved: unknown): Run {
  const envelope = envelopeSchema.parse(saved);
  if (
    envelope.scenarioId !== scenario.id ||
    envelope.contentVersion !== scenario.contentVersion ||
    envelope.actions.length !== envelope.revision
  ) {
    throw new Error("Unsupported or damaged run.");
  }
  let run = createRun(scenario, {
    slot: envelope.slot,
    runId: envelope.runId,
    startedAt: envelope.startedAt,
    seed: envelope.seed,
  });
  for (const action of envelope.actions) {
    const result = transition(scenario, run, action);
    if (result.status !== "accepted")
      throw new Error("Damaged action history.");
    run = result.run;
  }
  return run;
}

export function buildReport(
  scenario: Scenario,
  run: Run,
  completedAt: string,
): Report {
  if (run.node.kind !== "end" || !run.handoff)
    throw new Error("Complete the handoff first.");
  return reportSchema.parse({
    saveVersion: 1,
    completedAt,
    slot: run.envelope.slot,
    runId: run.envelope.runId,
    role: scenario.role,
    scenarioId: scenario.id,
    contentVersion: scenario.contentVersion,
    outcome: run.handoff.outcome,
    title: run.handoff.title,
    summary: run.handoff.text,
    artifacts: run.artifacts,
  });
}

export function eventMessage(run: Run) {
  if (run.node.kind === "event")
    return run.node.variants[run.envelope.seed % run.node.variants.length];
}
