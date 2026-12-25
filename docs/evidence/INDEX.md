# DayOne · Codex Evidence Pack

[Public GitHub repository](https://github.com/Prajapati-Shivam/DayOne) · [Stage 7 CI](https://github.com/Prajapati-Shivam/DayOne/actions/runs/51730579288) · [Run the release](../release-notes.md) · [Demo script](../demo-script.md)

The public main branch was verified at `54c21d1` during release preparation. The Stage 8 commit and source archive are local. The live URL, public release link and submission remain pending. The [release record](stage-08/record.md) distinguishes the local verification from hosted checks.

## Post-release enhancements

The [enhancement record](post-release-enhancements/record.md) covers six professional tools, progress, accessible controls, reports and career history. Inspect the [before and after screenshots](post-release-enhancements/before-after.md) and [local regression results](post-release-enhancements/regression-test-results.md). These changes are separate from the Stage 8 archive.

## Lifecycle

The [playbook](../../DayOne_Codex_Lifecycle_Prompts.md) describes recommended model choices. **Actual model and reasoning effort for every stage are pending user confirmation.** The table records the reason for the work, not a claim about the picker. Model screenshots and any changes in model or effort remain unverified.

| Stage | Goal and reason | Work and evidence | Verified commit |
| --- | --- | --- | --- |
| 1 · Discovery | Make career exploration concrete | Defined the six-role scope and 42 acceptance criteria. [Prompt](stage-01/prompt.txt) · [Record](stage-01/record.md) · [PRD](../PRD.md) | 6626023 |
| 2 · Architecture | Keep progression, feedback and storage consistent | Compared approaches, documented graph and storage contracts and checked fixtures. [Prompt](stage-02/prompt.txt) · [Record](stage-02/record.md) · [Decisions](../adr/001-application-stack.md) | 41fba43 |
| 3 · Foundation | Establish a reproducible build | Scaffolded Next.js and shadcn/ui, tested Chrome and revised the CI browser setup. [Prompt](stage-03/prompt.txt) · [Record](stage-03/record.md) · [Workflow](../../.github/workflows/ci.yml) | 724c189, 000d108 |
| 4 · Implementation | Put a complete working day behind each career | Built the Developer slice, planning and analysis roles, visual tools and report comparison. [Prompt](stage-04/prompt.txt) · [Record](stage-04/record.md) · [Engine](../../lib/simulation/engine.ts) | 006074b, f0df4d1, 054ab0b, f727fd1 |
| 5 · Testing | Exercise every ending and recovery path | Ran invariant checks and Chrome journeys. Measured an instruction contrast failure. [Prompt](stage-05/prompt.txt) · [Record](stage-05/record.md) · [Failure](stage-05/verification.txt) | ef15768 |
| 6 · Debugging | Make actions readable | Reproduced inherited link colors, corrected the cascade and retested. [Prompt](stage-06/prompt.txt) · [Record](stage-06/record.md) · [Before](stage-06/before-career-hub.png) · [After](stage-06/after-career-hub.png) | cd464ed |
| 7 · Review | Reduce friction in the comparison and mobile flows | Reviewed screenshots, changed the task board and report hierarchy, measured mobile readiness. [Prompt](stage-07/prompt.txt) · [Record](stage-07/record.md) · [Review](../review-report.md) | 54c21d1 |
| 8 · Release | Verify a clean install and prepare a runnable source archive | Checked public CI, added release tests, packaged and verified the release. [Prompt](stage-08/prompt.txt) · [Record](stage-08/record.md) · [Release notes](../release-notes.md) | See the release commit containing this index |

## Evidence for judging

- **Lifecycle coverage and depth · 30%**. The [acceptance map](../traceability.md) ties requirements to tests and shows outstanding checks. The [storage decision](../adr/003-local-progress.md) explains why IndexedDB transactions let a report and active slot change together, at the cost of browser-specific history.
- **Codex capability use and fit · 25%**. The [debugging report](../debugging-report.md) connects a failing browser assertion to the conflicting CSS rule. [Regression measurements](stage-06/finalrun.txt) show workspace contrast rising from 1.23:1 to 9.73:1.
- **Model and reasoning-effort discipline · 20%**. The [planning table](../../DayOne_Codex_Lifecycle_Prompts.md) describes intended choices. User confirmation of actual selections, switches and rationale remains outstanding.
- **Working result and engineering craft · 15%**. The [release checks](stage-08/record.md) cover the production build and browser paths. The [mobile review](stage-07/mobile-review.png) shows the collapsed timeline. The [mobile measurements](stage-07/final-mobile.txt) document the cost of the updated design.
- **Problem worth solving and originality · 10%**. The [scenario design](../scenario-design.md) connects practical decisions to consequences at a fictional delivery company. The [comparison view](stage-07/comparison.png) shows two different outcomes for the same workday.

## Human input and remaining work

The user expanded the scope to six professions, selected Next.js and shadcn/ui, requested staged commits, and supplied screenshots of the CI failure, unreadable links and empty comparison screen. Those interventions shaped the scope, runner setup and visual revisions. The [submission checklist](../release-notes.md) tracks the remaining external approvals and verification.

Use `git log --format="%H %s" -- docs/evidence/INDEX.md` to identify the full SHA of the commit containing this pack. The archive is generated from that commit.
