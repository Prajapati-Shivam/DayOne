# Stage 02 — Architecture and technical design

- **Date and time** — The local terminal reported 2026-12-23T21:55:32+05:30 during initial inspection.
- **Goal** — Design the shared workflow, six task families, persistence, accessibility and release checks for the revised MVP.
- **Actual model and reasoning effort displayed in VS Code** — Pending user confirmation. The playbook recommends Astra with High effort because the stage spans state transitions, scoring and storage consistency. Picker settings were unavailable for verification.
- **Session** — Continued the discovery conversation after the user expanded scope and directed work to continue. No additional session, escalation, shareable session ID or picker screenshot recorded.
- **Prompt** — [Stage 2 text](prompt.txt) extracted from the [playbook](../../../DayOne_Codex_Lifecycle_Prompts.md). The [Stage 1 revision](../stage-01/record.md) establishes the six professions.
- **Capabilities used** — Repository inspection, decision analysis, file edits and terminal verification of documentation and examples.

## Decisions and outputs

| Artifact | Decision |
| --- | --- |
| [Application stack](../../adr/001-application-stack.md) | Use Vite, React, TypeScript, CSS and Zod for a static application after considering native DOM and a server-backed app. |
| [Engine](../../adr/002-simulation-engine.md) | Use one typed, acyclic graph and evidence rules across six careers. |
| [Local progress](../../adr/003-local-progress.md) | Use IndexedDB via idb for transactions, with in-memory fallback. |
| [Architecture](../../architecture.md) | Component and state diagrams, navigation, interaction and failure behavior. |
| [Data model](../../data-model.md) | Graph example, adapter contracts, validation, immutable replay, reports and persistence. |
| [Implementation plan](../../implementation-plan.md) | Ordered milestones and acceptance-to-module and test map. |
| [Test strategy](../../test-strategy.md) | Six role fixtures, browser coverage, proposed performance profile, CI and release verification. |
| [Repository guidance](../../../AGENTS.md) | Added boundaries and test obligations for subsequent stages. |

## Observations

| Command or check | Exit | Observed result |
| --- | ---: | --- |
| `git status --short --branch --untracked-files=all` at entry | 0 | main tracked origin/main. The playbook, AGENTS.md and six discovery files were untracked. |
| `git diff --stat HEAD` | 0 | Empty tracked diff. Untracked documents were read directly. |
| `Get-Content` and `rg` on the repository guidance, product documents, discovery evidence and Stage 2 prompt | 0 | Confirmed revised scope, 42 criteria and the architecture-only gate. |
| `node --version` and `npm.cmd --version` | 0 | v24.11.1 and 11.6.2 respectively. |
| PowerShell prompt extraction | 0 | Saved the fenced prompt to this directory. |
| Inline documentation assertions via `node -` | 0 | Matched all 42 unique IDs in order, resolved local links, compared the saved prompt, parsed three JSON examples, traversed both Developer graph routes with prerequisite checks, checked the pilot costs and found six role rows in the test strategy. |
| `git diff --check HEAD` | 0 | No tracked whitespace errors. This command excludes untracked files. |

**Human review pending.** Confirm the browser-local retention trade-off, feasibility of constrained design tools and structured rationale options, and proposed release profile. Publication needs separate authorization. No app tests, diagram rendering, builds, performance measurements or deployment occurred in this design stage. Only the Developer graph has a machine-checked example at this point.

**Gate** — PASS for the architecture deliverables. The next stage establishes a runnable foundation.

**Architecture commit** — `41fba43ce6e2edf1cda30c5253b44594aaffb694`, verified with `git rev-parse HEAD` before committing Stage 3. The user authorized separate local commits for each stage.
