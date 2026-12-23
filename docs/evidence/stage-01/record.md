# Stage 01 — Product discovery and scope

- **Date and time** — 2026-12-23, local offset +05:30. The terminal clock read 21:44:49 at the start of discovery.
- **Goal** — Define an achievable three-role MVP and document the product, scenarios, acceptance criteria, and stage gates.
- **Actual model displayed in VS Code** — Pending user confirmation.
- **Actual reasoning effort** — Pending user confirmation.
- **Selection rationale** — The playbook recommends medium effort for requirements and scoping. The actual picker selection was not observed.
- **Additional sessions or escalations** — None used during this work.
- **Prompt** — The user asked to refer to the playbook and start. [Stage 1 prompt](prompt.txt) is the fenced Stage 1 prompt extracted from the [playbook](../../../DayOne_Codex_Lifecycle_Prompts.md).
- **Session reference** — No shareable session identifier captured.
- **Screenshots** — None captured. The user can add redacted screenshots of the session and picker if available.
- **Codex capabilities used** — Repository inspection, Markdown file edits, terminal commands, and documentation checks.

## Decisions

- All three careers share a workplace, two practical artifacts, one unexpected decision, and one final handoff. The branch changes what is shipped, scheduled, or shared at the end of the day.
- Use short synthetic workdays. Make the Developer day the reproducible seed for the demo and the first implementation slice.
- Compare session evidence and voluntary reflections side by side. Keep reflection out of rubric scoring and omit cross-role rankings.
- Leave stack, hosting, and persistence technology to Stage 2. Defer additional careers, AI conversations, visual authoring, and report sharing until after MVP gates.

## Artifacts

- [Repository guidance](../../../AGENTS.md)
- [Product requirements](../../PRD.md)
- [Acceptance criteria](../../acceptance-criteria.md)
- [Scenario design and seeded walkthrough](../../scenario-design.md)
- [Roadmap](../../roadmap.md)
- [Stage 1 prompt](prompt.txt) and this record

## Observed results

| Command or check | Exit code | Result |
| --- | --- | --- |
| `git status --short --branch` before edits | 0 | `main...origin/main`. The lifecycle playbook was untracked before discovery. |
| `rg --files --hidden -g AGENTS.md -g '!.git' -g '!node_modules'` | 1 | No matching repository instructions at discovery start. |
| `git ls-files` and `Get-Content -LiteralPath README.md` | 0 | The only tracked file was the README with the heading `# DayOne`. |
| Stage 1 prompt extraction with PowerShell | 0 | Created `docs/evidence/stage-01/prompt.txt` from the fenced prompt. |
| PowerShell documentation verification | 0 | Verified seven nonempty deliverables, local Markdown links, sequential IDs AC-01 through AC-33, and equality between the saved prompt and the source prompt body. |
| `git diff --exit-code HEAD -- README.md` and `git diff --cached --check` | 0 | The tracked README matched HEAD and the index contained no staged discovery changes. |
| `git status --short --branch --untracked-files=all` after edits | 0 | `main...origin/main`. Seven new discovery files and the original lifecycle playbook were untracked. |

## Review and limitations

- **Human verification** — Scope review pending. Review whether all three days are feasible for one developer and whether the tasks resemble real work.
- **Limitations** — No documented user research, performance measurements, accessibility results, or runtime checks at this stage.
- **Discovery commit** — `662602377979e9b76d295d37872a8fc7e90fa073` verified with `git rev-parse HEAD` (exit 0) after the six-profession revision.
- **Gate** — PASS for discovery deliverables. The scope review is pending before Stage 2.

## Scope revision

The user expanded the MVP to Software Developer, UI/UX Designer, Product Manager, Data Analyst, Digital Marketer, and Architect. Their listed responsibilities are covered by playable artifacts or the event decision. The PRD, scenarios, acceptance criteria, roadmap, and repository guidance reflect the revised scope. The initial three-profession decisions above and the saved prompt record the original pass.

Each profession still has two practical artifacts, one event decision, and two endings. The Designer and Architect use bounded layout tools, the Marketer uses a synthetic campaign fixture, and the Developer and Analyst gained a small feature exercise and data cleaning and charting respectively. All six are release scope. No architecture or application code was added in this revision.

The revised PowerShell documentation check exited 0. It verified six profession outlines, 42 sequential acceptance criteria, and local links in the revised documents.
