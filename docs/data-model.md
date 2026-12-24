# Scenario, action and storage contracts

Version 1 uses the same shape for all [six scenarios](scenario-design.md). The contracts below guide implementation. They describe data independently of React.

## Scenario definition

| Field | Meaning and validation |
| --- | --- |
| schemaVersion, contentVersion | Positive integers. Schema describes the layout. Content version changes whenever tasks, branching, evaluation, or fixtures change for this scenario. |
| id, role, fixture, start | Stable scenario ID, career catalog key, registered fixture key, and first node ID. The catalog contains the display name, duties, description and duration. |
| nodes | Ordered list of discriminated objects with unique IDs, a kind, a timeline label where shown, and an explicit list of prerequisite IDs. Brief, task and handoff have one next ID. An event has two labeled choices with target IDs. An end has no transitions. |
| tool, objective, criterion | Required on the two tasks and the event. Resolve tool to a registered input schema and evaluator. Objective names the requested work. Criterion references a rule with exactly two checks, each weighted 1. |
| trigger, variants | Event names the accepted second task as its trigger. Nonempty ordered list of message keys selects equivalent wording deterministically. |
| outcome | Handoff key for the reply and evidence summary. The selected handoff determines the terminal report's ending. |

### Developer example

Fixture keys resolve to bundled typed data, including brief, documents, task labels, choices, predicate IDs, criterion labels, feedback and outcome text. This is a complete example of graph structure. The identifiers in it are illustrative catalog references.

```json
{
  "schemaVersion": 1,
  "contentVersion": 1,
  "id": "shipping",
  "role": "developer",
  "fixture": "checkout",
  "start": "brief",
  "nodes": [
    {"id":"brief","kind":"brief","time":"09:00","requires":[],"next":"review"},
    {"id":"review","kind":"task","time":"10:00","requires":["brief"],"tool":"codeReview","objective":"Repair eligibility","criterion":"boundary","next":"message"},
    {"id":"message","kind":"task","time":"12:30","requires":["review"],"tool":"checkoutMessage","objective":"Wire and test checkout","criterion":"regression","next":"partner"},
    {"id":"partner","kind":"event","time":"14:00","requires":["review","message"],"trigger":"message","variants":["partnerOrders"],"tool":"releaseDecision","objective":"Choose release scope","criterion":"risk","choices":[{"id":"limit","target":"limited"},{"id":"hold","target":"staging"}]},
    {"id":"limited","kind":"handoff","time":"16:30","requires":["partner"],"outcome":"firstParty","next":"done"},
    {"id":"staging","kind":"handoff","time":"16:30","requires":["partner"],"outcome":"verifyPartner","next":"done"},
    {"id":"done","kind":"end","requires":["partner"]}
  ]
}
```

### Example fixture fragments

```json
{
  "checkout": {
    "cutoffCents": 5000,
    "cases": [4999, 5000, 5001],
    "repairs": ["strictGreater", "inclusive", "alwaysFree"],
    "boundary": [
      {"check": "comparisonLine", "weight": 1},
      {"check": "passesAllOrders", "weight": 1}
    ]
  },
  "launch": {
    "initialCredits": 600,
    "revisedCredits": 300,
    "packages": [
      {"audience":"senders","channel":"search","spend":120,"signups":12},
      {"audience":"merchants","channel":"newsletter","spend":120,"signups":8}
    ]
  }
}
```

### Validation order

1. Strictly parse known schema shapes. Require unique scenario IDs across the catalog and unique node, option, criterion, document, and message IDs within their namespaces. Reject empty labels, invalid times, non-finite numbers, duplicate check contributions and weights other than 1. Only allow registered references of the correct kind. Check task fixtures with their own rule validators.
2. Resolve the start, prerequisites, triggers, edges, choice targets, check IDs and outcome text. Reject edges to missing nodes, duplicate choice targets, self-dependencies, invalid fixture references, and cycles in both prerequisite and transition graphs. Version 1 forbids all loops.
3. Walk every route from the start with an independent set of completed nodes per path. Check that each prerequisite was completed on that path. Require brief → two ordered tasks → triggered event → selected handoff → end. Ensure exactly one of each required objective and criterion per route, two different outcomes, no dead ends, and no unreachable nodes. A valid inbound edge alone cannot prove that prerequisites are reachable.
4. Verify at least one accepted fixture sequence per branch in content tests. Both branches must admit full evidence. Fail CI on invalid bundled content. At runtime isolate the failing role.

## Run and actions

A saved active envelope contains saveVersion, slot, runId, scenarioId, contentVersion, seed, revision, startedAt and an ordered list of accepted actions. Use the role key as the standard slot and a dedicated developer-demo slot. Generate a fresh run ID and timestamp in the controller on start. Use an unsigned 32-bit seed, fixed at 0 for the guided demo. Select the event's message by seed modulo variant count. With one variant every seed produces the same event. IDs and wall-clock times have no bearing on scoring or outcomes.

An active run begins at the brief, revision 0. Each action carries runId, expectedRevision, nodeId, type and a bounded payload. The accepted log is authoritative. Derive the cursor, artifacts, checks, event, branch, progress and ending from that log. A complete example of a submitted first task after opening the brief follows.

```json
{
  "runId": "example-001",
  "expectedRevision": 1,
  "nodeId": "review",
  "type": "submit",
  "payload": {"line": "comparison", "repair": "inclusive"}
}
```

| Node | Action | Acceptance and effect |
| --- | --- | --- |
| brief | open | Enter task one. Show 0 of 4 completed steps. |
| task | submit | Parse and evaluate the task payload. Store normalized evidence. Advance to the sole successor. The second acceptance makes the event visible once. |
| event | decide | Require a listed choice ID and branch-specific evidence. Follow only the target matching that ID and render the corresponding reply. |
| handoff | acknowledge | Capture the chosen handoff, enter end and archive a report under the run ID atomically. |
| end | none | Reject further gameplay. Reflection editing is a separate report operation. |

Match the run, revision, current node, action type and prerequisites before evaluating. Replaying an identical accepted command returns the current state with no effect. A different payload at an old revision is a conflict. Unknown or invalid input yields field errors, leaving the current task editable. On success return a fresh state with a single appended action and revision increased by one. A rejected attempt never enters the log. Replay starts from the same scenario version and seed, validates every accepted action, then checks revision equals log length. Active logs contain at most four actions. Completion is the fifth.

## Adapter and evidence rules

Each evaluator receives the validated fixture, earlier accepted artifacts, and typed payload. It returns field errors or a normalized artifact with display values, two check results and any authorized choice ID. Preview uses the same domain calculations without changing the log. Collect reasons, owners, limitations and follow-ups through labeled options where they affect scoring. Validate membership, bounds, uniqueness and references. A plausible but weaker choice can advance. Invalid shapes, impossible allocations, and missing required fields cannot.

| Profession | Two task adapters and branch validation |
| --- | --- |
| Software Developer | Review named lines and repair IDs against integer-cent cases. Preview the chosen message using the accepted repair. Compare player assertions with the independent shipping policy, requiring the cutoff and at least one neighbor. Validate rollout safeguard and owner against the selected branch. |
| UI/UX Designer | Pair two distinct problem locations with observation and impact IDs. Require unique slots for readable status, tracking and support. Retain the original order and the revised hierarchy. Check primary action, displaced action and proposed follow-up test against the client's selected response. |
| Product Manager | Sum distinct backlog item costs, enforce six points and dependencies, and withhold help until the event. Match release scope to the accepted plan and deferred item to its complement. Keep the original plan or revalidate a revision containing help. Compute scope changes by set difference. |
| Data Analyst | Deduplicate by delivery ID and trim region labels. Filter cleaned rows and compute late / known for each region. Exclude pending from known. For zero known outcomes show unavailable. Validate integer counts and finite percentages in 0–100. Build the chart from computed data. Apply the event correction to a copy and keep the original finding. Suppress distributed rates on hold. |
| Digital Marketer | Enforce the audience–channel table, one allocation per audience, 150 or 300 per selected package, initial total 1–600. Calculate pilot spend / signups from the fixture. Reject a zero-signup fixture for this exercise. Require exactly 300 for one package or 150 each for two after the cut. Compare the proposed measurement to the chosen plan. |
| Architect | Expand one-based row, column, width, height and rotation into cells on a 6×4 grid. Reject missing zones, collisions, overflow, row 1 and column 1 occupancy, and missing edge access for waiting or reception. Compare entrance distances along circulation plus one entry step. Expansion permits relocating zones, then validates the full 3×2 waiting plan. Retaining 2×2 requires the appointment proposal. |

Score each criterion by summing its two Boolean checks as integers. Examples for boundary diagnosis are 0 for neither check, 1 for identifying the line alone, and 2 with a repair passing all cases. Include criterion label, artifact reference, expected and observed values, why each check passed or failed, and a concrete improvement for each miss. Respect the [role rubrics](scenario-design.md). Both decision branches have the same ceiling. Optional actions, viewing documents, timing and ratings contribute zero weight. Present separate levels with a simulation-specific explanation. Comparison preserves role labels and evidence without an aggregate ranking.

## Persistence and recovery

Use IndexedDB database dayone, version 1. Store active records by slot and completed reports by runId. Keep the database layout version, envelope saveVersion and contentVersion independent. A report snapshot contains its saveVersion, runId, role, scenario and version, completion timestamp, chosen outcome and text, artifact and criterion details, and a reflection revision with enjoyment and confidence independently nullable or integers 1–5. Null displays as skipped. Validate snapshot shape, evidence references and bounds on read. Snapshots retain the original wording when content changes.

- **Start and resume.** Create only in an empty slot. If occupied, resume or offer confirmed restart. Hydrate each record separately. Replay the active log against its exact supported version. Unsent drafts stay in the tab. Save after each accepted action, including opening the assignment.
- **Commit.** Serialize actions in the controller. In a single read/write transaction read the slot and compare run ID and revision with the command. Write the next envelope or add the final snapshot and remove the matching slot together. Show saved status only after commit. Duplicate completion resolves to the existing report. A stale tab reloads the latest state on conflict and explains why. Never turn a conflict into a second run.
- **Restart and ratings.** Confirm before replacing only the selected slot with a fresh run, checking the expected prior record inside the transaction. Cancel leaves it intact. For ratings, update only the reflection fields after comparing the report's reflection revision. Refresh comparison from the latest reports. Read earlier version 1 reports without reflection fields as two skipped ratings at revision zero. The first save adds the fields.
- **Invalid or old data.** Validate before use. Use explicit, fixture-tested migrations for known older formats, validating the result before replacement. Version 1 has no legacy converters. For corrupt or unsupported saves, show the affected slot and offer a confirmed fresh start. Compare the original record again before replacement. Isolate unreadable reports, keep readable ones available and avoid global resets.
- **Unavailable storage.** If opening or committing fails, retain loaded state and the proposed change in memory, including any new report. Show a persistent warning that a reload can lose work. Continue in memory for the rest of the tab session. The last durable checkpoint survives an aborted transaction. Retry from storage on a later load. Avoid automatic merging of divergent sessions.
