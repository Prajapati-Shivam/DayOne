# Stage 04 — Core implementation

## Milestone 4A · Software Developer

The shared version 1 engine validates both routes before accepting a definition. It applies typed commands, rejects stale and invalid actions, recognizes exact retries, replays accepted history, and builds a report from three pairs of evidence checks. The first role includes shipping-rule review, a checkout message preview with regression assertions, and a branch between limited release and a staging hold. The standard workday and guided demo have independent IndexedDB slots.

- [Stage 4 playbook prompt](prompt.txt). The current roadmap extends the original prompt to six professions. Model picker and reasoning effort were unavailable for verification.
- [Workspace route decision](../../adr/004-workplace-routes.md).
- The remaining five professions, standalone report routing, reflection ratings, cross-run comparison, and release accessibility checks remain pending in Stage 4B–4D and later verification stages.

| Acceptance IDs | Milestone evidence |
| --- | --- |
| AC-02–09 | Developer entry points, brief, task board, inbox, references, deterministic transition and replay, duplicate action handling, and guided workday |
| AC-10–12 | Inclusive boundary preview, required regression cases, release decision and both handoffs |
| AC-21–25, AC-28 | Slot-local save and restart, report archive and evidence, unsupported-version rejection, and memory fallback. Browser coverage exercises reload and restart. Unavailable-storage and corrupt-record browser coverage remain pending. |
| AC-29–31 | Native labeled controls, status feedback, focus after navigation and responsive workspace. Full keyboard and viewport coverage remains pending. |

The baseline Vitest suite passed with three tests. The initial Stage 4A browser run surfaced a Playwright locator collision between the task alert and the Next.js route announcer. The check now scopes the alert to the workspace.

The Next.js production build served `/work/[slot]`. Playwright used the installed Chrome channel and passed all three checks, including both endings, reload at the event, restart cancellation and confirmation, and demo slot isolation. The three screenshots came from the production browser run. [Partner event](developer-event.png) · [Limited rollout report](developer-rollout.png) · [Staging hold report](developer-staging.png).

| Command | Exit | Observed result |
| --- | ---: | --- |
| `npm run lint` | 0 | No ESLint diagnostics |
| `npm run format:check` | 0 | All matched files passed Prettier |
| `npm run typecheck` | 0 | No TypeScript diagnostics |
| `npm test` | 0 | 9 tests in 3 files passed |
| `npm run build` | 0 | Production compilation and route generation succeeded |
| `npm run test:e2e` with `PLAYWRIGHT_CHANNEL=chrome` | 0 | 3 tests passed in 19.0 seconds |

**Gate** — Milestone 4A verified locally. Stage 4 remains in progress.

## Milestone 4B · Planning and analysis workdays

The Product Manager, Data Analyst, and Digital Marketer are playable from the career hub. They reuse the Developer workspace, IndexedDB storage, transition validation and scoring. A role adds its own fixture, tools and handoffs through the career catalog. This milestone builds on commit `006074b`.

| Acceptance IDs | Observed coverage |
| --- | --- |
| AC-13–16 | The Product Manager browser path rejects a missing dependency, accepts a full six-point backlog, submits a stakeholder update, and records the displaced item on revision. Engine checks cover over-budget plans, both endings and branch scoring. |
| AC-17–20 | The Data Analyst browser path cleans and filters records, rejects an out-of-range rate, renders the chart, and shows the corrected 2/4 rate in a provisional brief. Engine tests cover the hold path and verify the distribution artifact omits the rate. |
| AC-37–39 | The Digital Marketer browser path rejects an incompatible channel, records pilot costs and splits 300 credits across two audiences. Engine tests verify the focused launch and reject an invalid revised allocation. |

The first browser run timed out on exact label locators for select elements. A rerun located the same controls by accessible role and name. Lint, formatting, typechecking, 12 Vitest tests, and the Next.js production build exited 0. The final Playwright run used installed Chrome and reported `6 passed (32.2s)`. Alternate endings for the three new roles were exercised in engine tests.

Production browser screenshots. [Product Manager](product-workspace.png) · [Data Analyst](analyst-workspace.png) · [Digital Marketer](marketing-workspace.png).

**Gate** — Milestone 4B verified locally. UI/UX Designer, Architect, reflection ratings and comparison remain pending.

## Milestone 4C · Design workdays

The six-profession catalog now includes both design roles. These workdays use the existing transition engine, browser storage and report flow. The branch previews and reports retain the selected arrangement, trade-off and follow-up. This milestone builds on commit `f0df4d1`.

| Acceptance IDs | Observed coverage |
| --- | --- |
| AC-34–36 | The Designer links two observations to screen elements and impacts, assembles a three-slot mobile wireframe, and previews both revised hierarchies. The browser check rejects an incomplete frame. The engine rejects duplicate components. |
| AC-40–42 | The Architect places three zones, compares the west and north reception routes, and expands waiting or proposes appointment pickup. Engine checks cover rotation, bounds, circulation, overlap and edge access. The browser check corrects an overlapping placement. |
| AC-29–31 | Both design workdays use keyboard input at 320×740 and 1440×900. The browser suite checks page width at editing, decision and report steps. Full accessibility and comparison review remains pending. |

The first parallel verification run timed out in the landing-page component test. A standalone run passed all 15 Vitest tests without altering the timeout. The first browser run passed all 10 tests. Inspection of the mobile screenshot showed a clipped long option, so the shared select control now displays the full selected text below the field on smaller screens.

The Designer preview initially duplicated the original layout when tracking remained primary. The revised preview places support next to shipment status and distinguishes the primary action from the secondary action. The report records both the order and the primary action. [Designer preview](designer-workspace.png) · [Architect capacity decision](architect-workspace.png).

The final sequential run exited 0 for `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` (15 tests in 5 files), `npm run build` and `npm run test:e2e` with `PLAYWRIGHT_CHANNEL=chrome` (10 passed in 46.7 seconds). Screenshots were copied from that run.

**Gate** — Milestone 4C verified locally. Stage 4D covers reflection, comparison and integrated hub behavior.
