# Regression test results

Windows, Node v24.11.1, npm 11.6.2, installed Chrome, Next.js production server on loopback. The baseline and final checks used the existing install. Commands ran in order and stopped on a nonzero exit.

```powershell
npm.cmd run lint
npm.cmd run format:check
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
$env:PLAYWRIGHT_CHANNEL='chrome'
npm.cmd run test:e2e
```

| Run | Lint, format, types | Vitest unit and integration | Production build | Playwright |
| --- | --- | --- | --- | --- |
| [Baseline](baseline.txt) | Passed | 33 passed in 6 files | Passed | 24 passed |
| [Final](final.txt) | Passed | 33 passed in 6 files | Passed | 33 passed |

## Incremental results

Each focused run below used `npm.cmd run test:e2e --` followed by the listed files with Chrome selected. Implementation milestones rebuilt with `npm.cmd run build`. The totals overlap with the final suite.

1. [Reproduction](progress-before.txt) on the baseline build. `e2e/enhancements.spec.ts` failed as expected. The meter had value 0 and maximum 4 after opening the assignment.
2. [Progress](progress-after.txt). `e2e/enhancements.spec.ts e2e/developer.spec.ts e2e/quality.spec.ts e2e/release.spec.ts` passed 14 tests. Two earlier assertions now require 2 of 5 after the first assessed task, consistent with the accepted briefing.
3. Tools. `e2e/tools.spec.ts e2e/developer.spec.ts e2e/design.spec.ts e2e/planning.spec.ts e2e/alternate.spec.ts` passed 19 tests and failed one new test. The slot label matched both a preview button and the ordering control. Scoping the query to the combobox retained the value checks. The [focused rerun](tools.txt) of `e2e/tools.spec.ts` passed all 6.
4. [Reports](reports.txt). `e2e/quality.spec.ts e2e/developer.spec.ts e2e/planning.spec.ts` passed 14 tests, including full and partial assessment feedback.
5. [Introductions and history](career-history.txt). `e2e/developer.spec.ts e2e/planning.spec.ts e2e/release.spec.ts e2e/quality.spec.ts` passed 16 tests.
6. [Accessibility and layout](accessibility.txt). `e2e/enhancements.spec.ts e2e/tools.spec.ts e2e/alternate.spec.ts e2e/design.spec.ts` passed 16 tests. Screenshot review caught a locked first briefing and missing pending handoff. The rerun checked all five entries before starting.
7. Prettier flagged `lib/simulation/catalog.ts` on the first full check. After formatting, the [full suite passed](pre-capacity.txt). Screenshot review then found singular capacity wording. The final run includes checks for one remaining point, an over-capacity draft and the accepted decision. Node emitted warnings about conflicting terminal color variables.

## Coverage and interpretation

- Developer rollout and staging, Designer tracking and support, Architect expanded waiting and appointment pickup, Product revised and retained scope, Analyst publication and verification, Marketer split and focused budgets all reach their handoffs. Browser checks also cover invalid work, prerequisites, event updates, references and saved decisions.
- Guided replay, active refresh, canceled and confirmed restart, isolated saves, stale tabs, unreadable records, failed writes and memory-only fallback are exercised in isolated test contexts.
- Report tests compare repeated and mixed careers, save reflections and reopen detailed evidence. To test the earlier format, the browser test clones a completed report with a fresh ID and removes its reflection in the test database. This verifies the missing-field default alongside current reports. No personal browser profile was used.
- The new layout checks cover all six introductions and first tasks at 320 and 1280 CSS pixels with reduced motion. Design journeys include 320 and 1440 pixels. Tests exercise keyboard activation, grid navigation, drag and drop, focus after validation, and existing contrast checks. These checks do not certify compliance or cover physical devices, other browser engines or screen reader output.
