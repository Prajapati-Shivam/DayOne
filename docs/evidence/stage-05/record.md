# Stage 05 — Automated testing and quality verification

The Stage 4 baseline was `f727fd12d22fe2310cb1b145482979e2fcca44a6`, verified with `git rev-parse HEAD`. The working tree was clean. [Stage 5 prompt](prompt.txt) · [Acceptance traceability](../../traceability.md) · [QA issues](../../qa-issues.md).

The session used repository inspection, local terminal commands, test edits, production browser automation and screenshot inspection. The actual VS Code model and effort picker settings remain unconfirmed. The test environment was Windows with local Chrome through Playwright, using the existing npm installation and the Next.js production server. No remote CI run was available for inspection. Coverage percentages were not measured.

## Results

| Check | Baseline | Expanded suite |
| --- | --- | --- |
| `npm run lint` | Exit 0 | Exit 0 |
| `npm run format:check` | Exit 0 | Exit 0 |
| `npm run typecheck` | Exit 0 | Exit 0 |
| `npm test` | Exit 0, 16 passed in 5 files | Exit 0, 33 passed in 6 files |
| `npm run build` | Exit 0 | Exit 0 |
| `npm run test:e2e` with `PLAYWRIGHT_CHANNEL=chrome` | Exit 0, 12 passed | Exit 1, 18 passed and 1 failed |

[Baseline log](baseline.txt) · [First focused run](first-run.txt) · [Full verification log](verification.txt) · [Instruction screenshot](instruction-contrast.png)

The first focused run revealed a test navigation race and a contrast failure. The report check passed after waiting for the report route before reload. A separate first typecheck rejected the top-level Playwright reduced-motion option. The test now uses page media emulation. The failure on normal-sized landing instructions reproduced in the full browser run at 4.03:1 against 4.5:1.

## Scope and remaining checks

- [Invariants](../../../lib/simulation/invariants.test.ts) cover graph validity, seeded replay, invalid commands, evidence levels and input boundaries.
- [Alternate paths](../../../e2e/alternate.spec.ts) complete the remaining Product Manager, Data Analyst and Digital Marketer endings using keyboard controls at 320×740. With the existing suite, all twelve endings reached reports in Chrome.
- [Quality checks](../../../e2e/quality.spec.ts) cover the hub, reduced motion, stale tabs, partial feedback and direct report reloads. The contrast assertion remains active and will fail CI until corrected.
- The [test strategy](../../test-strategy.md) records remaining checks for write failures, assistive technologies, full tab traversal and the release profile. The stage's implementation commit is recorded in Git history after verification.

**Gate** — Stage 5 verification complete with one open defect. Stage 6 should reproduce QA-01 and correct the contrast before rerunning the suite.
