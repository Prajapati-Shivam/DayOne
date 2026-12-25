# Stage 5–8 acceptance traceability

Results refer to the local production build and Vitest run. PASS means the indicated behavior was exercised by the named tests. NOT RUN marks a remaining check even when a related test passed. See the [QA issues](qa-issues.md) and [Stage 5 evidence](evidence/stage-05/record.md).

## Post-release coverage

The [progress and layout journeys](../e2e/enhancements.spec.ts) cover five steps, resume, restart and all six introductions. [Tool journeys](../e2e/tools.spec.ts) cover direct manipulation and keyboard input. The [Developer journey](../e2e/developer.spec.ts) also opens a report without a reflection alongside current reports. See the [enhancement checks](evidence/post-release-enhancements/regression-test-results.md) for scope and results.

## Test files

[R](../e2e/release.spec.ts) · [Stage 8 release results](evidence/stage-08/record.md)

[Q](../e2e/quality.spec.ts) · [A](../e2e/alternate.spec.ts) · [D](../e2e/developer.spec.ts) · [P](../e2e/planning.spec.ts) · [L](../e2e/design.spec.ts) · [S](../e2e/smoke.spec.ts) · [I](../lib/simulation/invariants.test.ts) · [E](../lib/simulation/engine.test.ts) · [U](../lib/simulation/planning.test.ts) · [V](../lib/simulation/design.test.ts)

## Results

| ID | Result | Files | Test or remaining check |
| --- | --- | --- | --- |
| AC-01 | PASS | Q | Six named workdays and duration |
| AC-02 | PASS | A,D,P,L | Hub to 09:00 brief across the six roles |
| AC-03 | PASS | A,D,R | Inbox, current timeline step, reference documents and first task for all six roles |
| AC-04 | PASS | I,A | Locked steps and missing prerequisites |
| AC-05 | PASS | A,D | First acceptance advances the board and unlocks task two |
| AC-06 | PASS | D,A | Partner update after both artifacts and available responses |
| AC-07 | PASS | I,E | Seeded variants and identical replay at every prefix |
| AC-08 | PASS | I,E | Exact retries and terminal commands |
| AC-09 | PASS | D | Guided Developer run and first-party report |
| AC-10 | PASS | D,Q | Boundary preview and persisted inclusive repair |
| AC-11 | PASS | Q,D,E | Message preview and missing cutoff correction |
| AC-12 | PASS | D,E | Limited release and staging hold |
| AC-13 | PASS | P,A | Six-point plan and zero remaining |
| AC-14 | PASS | A,P,I | Empty, over-budget and dependency failures |
| AC-15 | PASS | P,A | Stakeholder update and deferred work |
| AC-16 | PASS | A,P | Keep or revise and reject an oversized revision |
| AC-17 | PASS | P,A,U | Deduplicate and trim, then compare cleaned counts |
| AC-18 | PASS | P,I | Empty filter, reset, missing and out-of-range input |
| AC-19 | PASS | A,P | Chart text, regional rates and caveat |
| AC-20 | PASS | A,P,U | Corrected denominator, hold or publish |
| AC-21 | PASS | D | Event reload and saved work |
| AC-22 | PASS | D | Cancel and confirm restart with isolated demo |
| AC-23 | PASS | D,I | Unsupported save and malformed history |
| AC-24 | PASS | D,A,P,L | Both handoffs and archived reports |
| AC-25 | PASS | Q,I | Partial report feedback and bounded levels |
| AC-26 | PASS | D,E | Skipped ratings, persistence and bounds |
| AC-27 | PASS | D,P,Q | Empty, one, repeat and mixed comparison. Guided start and mobile resume shortcut |
| AC-28 | PASS | D,R | Unavailable storage on open and simulated write failure after a checkpoint. Continued work, warning and checkpoint recovery verified |
| AC-29 | NOT RUN | A,L,Q | Keyboard flows. Complete tab-order and focus restoration review pending |
| AC-30 | NOT RUN | Q | Stage 6 resolved QA-01 and QA-02. Contrast, keyboard selection and reduced motion passed. Assistive technology announcements still need review |
| AC-31 | NOT RUN | A,L,D,Q | Mobile timeline, comparison and workday checks passed. Full desktop and mobile matrix pending |
| AC-32 | PASS | S,D,P,L,A,R | Clean local production build, assets, six careers, alternate outcomes, resume, restart and comparison. Hosted verification pending |
| AC-33 | PASS | [Stage 7](evidence/stage-07/record.md) | Local mobile readiness median 2685 ms across five isolated runs, using an animation frame as the paint proxy |
| AC-34 | PASS | L,V | Observation links and impact |
| AC-35 | PASS | L,V | Wireframe slots and missing or duplicate component rejection |
| AC-36 | PASS | L,V | Both hierarchies and follow-up tests |
| AC-37 | PASS | P,I | Channel validation and six hundred credits |
| AC-38 | PASS | P,A,U | Pilot costs and recommendation |
| AC-39 | PASS | P,A,U | Focused and split allocation |
| AC-40 | PASS | L,V | Placement, overlap, bounds, rotation and circulation |
| AC-41 | PASS | L,V | Route comparison and four versus five moves |
| AC-42 | PASS | L,V | Six waiting cells or appointment pickup |
