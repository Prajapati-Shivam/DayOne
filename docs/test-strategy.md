# Verification strategy

The [milestone map](implementation-plan.md) assigns each acceptance criterion. The [Stage 5 traceability table](traceability.md) records local verification and remaining checks. See [QA issues](qa-issues.md) for reproducible failures.

## Deterministic fixtures

Use one [synthetic day](scenario-design.md) per role, seed 0 for the demo, and fixed IDs and timestamps in unit tests. Derive expected values independently from the fixture inputs. Run each row twice from the same pre-decision state with different choices. Both endings must allow full evidence, preserve the original work and produce different handoffs.

| Role | Independent checkpoint | Ending pair |
| --- | --- | --- |
| Software Developer | 4,999 paid, 5,000 and 5,001 free. The inclusive change and correct cases earn full evidence. | Release to first-party checkout or hold in staging |
| Product Manager | Normalization + validation + copy costs 6. Normalization + copy + help costs 5. Exercise spare capacity too. | Original plan with interim support or revised plan with help |
| Data Analyst | Clean 11 rows to 10 unique deliveries. East 2/5 and West 1/5 become East 2/4 and West 1/5 after the event. | Provisional corrected rate or verification update without a rate |
| Digital Marketer | 120/12 = 10 and 120/8 = 15. Permit one full package or two half packages after the cut. | One audience at 300 or two at 150 each |
| UI/UX Designer | Pair the color-only status and buried link with their observations. Verify slot order by label. | Tracking primary or support primary |
| Architect | The documented west and north reception entries need 4 and 5 moves respectively. The example expansion adds two cells. | Six waiting cells or four plus appointment pickup |

## Test layers

- **Unit, Vitest.** Reject missing references, duplicate IDs, unsupported versions, prerequisite cycles, transition cycles, ambiguous choices, unreachable nodes, invalid weights and impossible fixtures. Exercise all node actions, mismatched run IDs, out-of-order and repeated submissions, replay from every accepted prefix, immutability and terminal behavior. Check equal seeds and a multi-variant test fixture with two seeds. Verify levels 0, 1 and 2, branch parity, ignored optional actions and unchanged results after reflection.
- **Adapter units.** Independently check the table above and weaker valid answers. Include unknown repair IDs, missing assertions, repeated components, budget overflow, missing dependencies, invalid audience pairs, zero denominators, whitespace, duplicate rows, pending records, out-of-bounds cells, diagonal-only access, overlaps and rotation. A rejected input must preserve the preceding accepted state.
- **Component integration, Testing Library and jsdom.** Query by role and accessible name. Check retained drafts, previews, linked errors, inbox and task updates, loading, recovery, confirmation and focus restoration. Inject unavailable and conflict repository responses. Keep the actual engine and adapters in the loop.
- **Browser, Playwright.** Run production preview in Chromium with an isolated browser context per case. Exercise all twelve ending paths and a separate history flow with repeat and mixed roles. Use actual IndexedDB to verify reload, restart isolation, duplicate acknowledgment, stale tabs, corrupted saves and unsupported versions. In a controlled failure test abort the completion transaction and verify the last durable checkpoint plus the warned in-memory report. Run the guided demo alongside an active Developer run.
- **Accessibility and responsive review.** Complete each career by keyboard, including both design tools. Test at 320×740 and 1440×900 CSS pixels. Check page overflow, visible focus, label associations, status announcements, dialog dismissal, table scrolling and reduced motion. Manually review screen-reader output, reading order and contrast against WCAG 2.2 AA. Record the browser, assistive technology and any untested combination.
- **Release smoke.** On the actual release build, repeat the six standard paths and at least one alternate, reload during an event, restart one career, compare reports and refresh direct hash URLs under the intended base. Check asset loading and core flows in a fresh profile without credentials. Record live and local results separately.

## Proposed performance profile

Use a production preview served locally over HTTP. Record host CPU, OS and pinned Chromium version. Use a mobile viewport of 390×844 CSS pixels, device scale factor 2, touch emulation, 4× CPU slowdown, 150 ms added latency, 1.6 Mbit/s download and 750 kbit/s upload. Use a new context and disabled cache for each of five runs. Measure from navigation start to the first painted frame with all six cards and usable Start controls after slot resolution, using a browser timing mark and a follow-up click check. Report every value, median and worst. Proposed AC-33 gate is median at or below 3,000 ms. Repeat on the same profile for comparisons. Record departures from this proposed profile and treat unavailable measurements as unverified.

## Stage 5 checks and limits

Run `npm test` for graph, transition, adapter, report and component tests. The invariant suite uses fixed identities and a two-message fixture to check seeded replay. Version 1 uses exactly two Boolean checks per criterion. The validator rejects additional weight fields. The six production workdays have no optional tasks. The reflection tests cover optional ratings.

The production suite uses a fresh Playwright context for each test. The alternate planning paths use keyboard input at 320×740 with reduced motion. The design paths run at both 320×740 and 1440×900. The quality suite checks task focus, stale-tab writes, partial credit, deep report links and computed contrast. The storage failure test disables IndexedDB before opening a workday. Additional checks for a failed commit during an active run, screen-reader output and complete keyboard traversal remain open.

## Commands and CI

The local checks use Node 24 and the committed lockfile. GitHub Actions runs the same scripts on Ubuntu 24.04 with Chrome. The release checks use direct Next.js paths for workplaces and reports.

1. Install with `npm ci`. CI uses the Chrome browser included on the GitHub-hosted Ubuntu 24.04 runner.
2. Run `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm test` in non-watch mode.
3. Build with `npm run build`. Run `npm run test:e2e` to start the Next.js production server against that build, wait for readiness and fail on assertion or server errors.
4. Run the sequence on pull requests and pushes with read-only repository access. Retain minimal sanitized failure artifacts and surface failed steps. The local development entry point is planned as `npm run dev`.
5. For approved releases, deploy the verified Next.js build to a Node.js host and repeat smoke checks at the actual URL. If publishing is unavailable, package the verified build with reproducible serving instructions. A release needs either an observed live result or a tested runnable artifact.
