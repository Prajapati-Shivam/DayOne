# Implementation milestones and acceptance coverage

This is a plan for the [acceptance criteria](acceptance-criteria.md). Test names denote intended coverage. Stage 5 will record actual test locations and results. Module paths are relative to the proposed [source layout](architecture.md).

## Build sequence

1. **Stage 3 foundation.** Bootstrap npm, Next.js App Router, React, strict TypeScript, Tailwind CSS and shadcn/ui. Establish Zod schemas for a tiny synthetic fixture, an accessible application shell and a smoke test. Lock dependencies and verify the [CI sequence](test-strategy.md). Check the grid interaction with native coordinate controls during early design review.
2. **Stage 4A Developer slice.** Validate content, build transition and replay, then connect IndexedDB, workplace, Developer rules and terminal reporting. Check both branches, interrupted saves, reload, keyboard use and the guided demo before adding another role.
3. **Stage 4B planning and analysis.** Add Product Manager, Data Analyst and Digital Marketer in that order. Reuse allocation summaries and accessible tables. Keep business rules in separate adapters. Require two completed paths per role.
4. **Stage 4C design.** Deliver the wireframe slot editor, then the floor-plan grid. Validate each with keyboard-only input and narrow viewports. Preserve a text description for each visual outcome.
5. **Stage 4D integration.** Finish all six hub cards, history, comparison, reflection, failure states and responsive polish. Run the full role matrix with preserved history and fresh profiles.
6. **Stages 5–8.** Execute and trace tests, fix verified regressions, review hardening and performance, then verify the release artifact and authorized deployment. Keep new features behind the MVP cutline.

## Planned coverage

| ID | First milestone | Owner modules | Planned check |
| --- | --- | --- | --- |
| AC-01 | 4D | content, app | Hub lists six complete career cards |
| AC-02 | 4A | app, workplace | Fresh profile opens 09:00 brief |
| AC-03 | 4A | workplace | All panels show the selected career |
| AC-04 | 4A | domain, workplace | Locked action names missing prerequisite |
| AC-05 | 4A | domain, workplace | First acceptance unlocks task two |
| AC-06 | 4A | domain, workplace | Second acceptance delivers one event |
| AC-07 | 4A | domain | Replay equal inputs yields equal outcomes |
| AC-08 | 4A | domain, storage | Repeated and stale commands have no additional effect |
| AC-09 | 4A | app, content | Demo reproduces the release handoff |
| AC-10 | 4A | tasks/developer | All three shipping boundaries match policy |
| AC-11 | 4A | tasks/developer | Message preview and required cutoff assertion |
| AC-12 | 4A | tasks/developer, reports | Release and staging handoffs differ |
| AC-13 | 4B | tasks/product | Six-point allocation leaves zero |
| AC-14 | 4B | tasks/product | Empty, over-budget and dependent-only plans rejected |
| AC-15 | 4B | tasks/product | Release update uses actual plan and deferred work |
| AC-16 | 4B | tasks/product | Keep versus revise, including invalid revisions |
| AC-17 | 4B | tasks/analyst | Deduplication, trimming and initial rates |
| AC-18 | 4B | tasks/analyst | Empty filters, missing values and invalid rates |
| AC-19 | 4B | tasks/analyst | Chart, text and finding share a basis |
| AC-20 | 4B | tasks/analyst | Corrected denominator and publish versus hold |
| AC-21 | 4A | storage, app | Reload pending event once |
| AC-22 | 4A | storage, app | Cancel and confirm restart with other records |
| AC-23 | 4A | storage | Malformed and incompatible saves isolated |
| AC-24 | 4A | domain, reports | Each acknowledged outcome creates one report |
| AC-25 | 4A | domain, reports | Partial evidence explains level and next step |
| AC-26 | 4D | reports, storage | Independent ratings, skips and persistence |
| AC-27 | 4D | reports | Empty, singleton, repeat and mixed comparison |
| AC-28 | 4A | storage, app | Storage failure preserves tab progress and warns |
| AC-29 | 4D | workplace, tasks, reports | Keyboard-only journey through every role |
| AC-30 | 4D | app, workplace, reports | Names, errors, status, motion and contrast |
| AC-31 | 4D | app, tasks, reports | 320-pixel and desktop workflows |
| AC-32 | 8 | app, storage, reports | Fresh production release smoke and deep links |
| AC-33 | 7 | app, content | Cold-load mobile hub timing, recheck at release |
| AC-34 | 4C | tasks/designer | Observation links and usability impact |
| AC-35 | 4C | tasks/designer | Slot order, required components and preview |
| AC-36 | 4C | tasks/designer | Primary versus secondary support and test plan |
| AC-37 | 4B | tasks/marketing | Audience eligibility, budget and invalid combinations |
| AC-38 | 4B | tasks/marketing | Independent cost calculations and recommendation |
| AC-39 | 4B | tasks/marketing | Focused and split revised allocations |
| AC-40 | 4C | tasks/architect | Coordinates, rotation, collisions and access |
| AC-41 | 4C | tasks/architect | Entrance distances and waiting route |
| AC-42 | 4C | tasks/architect | Expansion and appointment alternatives |
