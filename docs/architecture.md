# DayOne architecture

The six [workdays](scenario-design.md) use one simulation engine. The player works on a draft, reviews its preview and submits a bounded artifact. Only acceptance advances the day. Each report shows the effect of the player's decision and the evidence behind three rubric levels.

## Components and data flow

```mermaid
flowchart LR
    Content[Scenario and synthetic fixtures] --> Validate[Schema and graph checks]
    Validate --> Engine[Pure transition and replay]
    UI[Hub and workplace] -->|submitted action| Controller[Session controller]
    Controller -->|current run and action| Engine
    Engine <-->|evaluate artifact| Rules[Registered task rules]
    Engine -->|result or field errors| Controller
    Controller <-->|commit or hydrate| Store[Local repository]
    Store --> DB[(IndexedDB)]
    Store --> Memory[Tab memory on storage failure]
    Controller -->|accepted state and save status| UI
    Controller --> Reports[Reports and comparison]
    UI -->|draft| Preview[Tool preview]
    Preview --> Rules
```

The [stack decision](adr/001-application-stack.md), [engine decision](adr/002-simulation-engine.md) and [persistence decision](adr/003-local-progress.md) explain alternatives. Next.js App Router serves the hub and report shell. Client components own active simulation controls and IndexedDB access. shadcn/ui provides copied, editable primitives. Paths below describe planned boundaries.

| Module | Interface and responsibility |
| --- | --- |
| `src/content` | Career summaries, versioned scenario records, message and reference text, demo walkthrough and deterministic synthetic fixtures. Resolve a role ID to its record. |
| `src/domain` | `parseScenario(input)`, `createRun(scenario, identity, seed)`, `transition(scenario, run, action)`, `replay(scenario, envelope)`, and `buildReport(scenario, run)`. Return new values or explicit errors. Keep browser APIs, clocks, and UI imports outside this layer. |
| `src/tasks` | One registry keyed by tool ID. Pure rules supply `validateFixture`, `preview` and `evaluate` with the same typed inputs and prior artifacts. Keep React views in separate files. Reuse allocation and table controls where semantics match. |
| `src/storage` | Open stores, validate envelopes, load individual slots and reports, and commit transitions with revision checks. Return saved, conflict or unavailable. Inject a memory repository for degraded operation. |
| `src/app` | Resolve hash routes, allocate IDs and timestamps, hydrate state, serialize submissions, select the active slot and display recovery notices. Bind domain results to views. |
| `src/workplace` | Render the brief, inbox, timeline, task board, references, active tool, decision and handoff. Preserve drafts across panel switches and validation failures. |
| `src/reports` | Render completed snapshots, edit optional ratings, select distinct run IDs and compare by role and completion time. |

## One day from start to finish

```mermaid
stateDiagram-v2
    [*] --> Brief
    Brief --> TaskOne: Open assignment
    TaskOne --> TaskTwo: Accept first artifact
    TaskTwo --> Event: Accept second artifact
    Event --> Limited: Choose limited rollout
    Event --> Hold: Choose staging hold
    Limited --> Complete: Acknowledge release
    Hold --> Complete: Acknowledge hold
    Complete --> [*]
```

The diagram uses the Developer branches. Each of the six definitions supplies its own labels, tools and ending text. The event is the single current node immediately after acceptance of task two. The inbox derives that message from the run. Reloading the view has no trigger side effects. Simulated times label milestones, so players can pause freely. Four steps count toward progress after the brief opens the assignment. Both branches complete the same two tasks, decision and handoff. Endings are immutable apart from separate reflection fields.

The [data contract](data-model.md) defines valid edges, evidence, saves and versions. The [implementation plan](implementation-plan.md) maps every acceptance ID to work and [verification](test-strategy.md).

## Screen and navigation behavior

| Route | Behavior |
| --- | --- |
| `#/` | Render six cards with descriptions, duties and time estimates. Offer Start or Resume by role and a separate guided Developer demo. Display storage status. |
| `#/work/<slot>` | Open the current step for this slot. A missing run offers a route to the hub. Keep reference material and prior results available while drafting. Restart asks for confirmation with a named career. Cancel restores focus. |
| `#/report/<runId>` | Show the ending, original artifacts, rubric checks and suggestions. Let the player skip or edit each rating. A missing record links to history. |
| `#/compare` | List completed runs, including repeats. Explain how many more runs are needed to reach two. Select distinct reports for a side-by-side view. Group by criterion and role on narrow screens. |

A direct link or browser Back resolves the latest saved state. Navigation never accepts an action. Until storage opens, show a labeled loading state for resume and history. Show career content independently and queue a start until the slot is resolved. If a scenario fails validation, identify the unavailable role and offer another. A blocked storage upgrade offers a retry after closing other tabs or continuing in memory. An invalid route links home.

Desktop uses a workplace navigation column, task area and references. At 320 CSS pixels stack panels in reading order with a compact labeled navigation menu. Allow local scrolling for data tables and code. Use a text equivalent for chart series, a labeled ordered list for wireframes and coordinate controls plus a textual zone summary for floor plans. Every operation works with standard buttons, inputs and selects. Make pointer dragging optional.

Use landmarks, a skip link, headings, field groups, visible focus and labeled dialog controls. Announce saves and task unlocks through a polite status region. Focus the first invalid field with its linked error or the next task heading after acceptance. Preserve focus while typing. Honor reduced motion, distinguish state in words and test contrast against the PRD target.

## Trust and scope

Use only bundled synthetic content. Treat routes, saved records and submitted values as untrusted input. Validate data before rendering or advancing. Render strings as text. Use trusted IDs for components, resources and rule selection. Developer previews compare named expressions through fixed predicates. Keep executable strings, raw HTML, external submissions, identity fields, ad connections and secret configuration out of the workflow. All messages, releases and campaigns occur inside the simulation.

## Assumptions to review

- **Data lifetime.** Storage is local to one browser origin. Shared devices expose that profile's history to other users of the profile. The demo uses a separate slot. Changing hosting origin or clearing data can make prior runs unavailable.
- **Judgment tasks.** Structured evidence options make rationale checks reproducible. Pilot reviewers should confirm that these options still feel like meaningful work, especially for design and architecture.
- **Feasibility.** Test the Developer path and a keyboard-operated grid early. Six bespoke editing environments would exceed the intended scope. Each tool supports only the interactions in its brief.
- **Release.** The planned host and mobile performance profile need approval before public release. A runnable static build remains the fallback.
