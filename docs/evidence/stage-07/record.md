# Stage 07 — Comparison, branding and usability

The clean baseline was `cd464ed`. This pass focused on the comparison screen, mobile workplace, reports, typography, favicon and README. See the [playbook prompt](prompt.txt), [review](../../review-report.md) and [acceptance map](../../traceability.md).

## Screens

| Page | Before | Updated |
| --- | --- | --- |
| Compare reports, desktop | [1365px](before-1365.png) | [1365px](after-1365.png) |
| Compare reports, mobile | [320px](before-320.png) | [320px](after-320.png) |
| Home | — | [Desktop](home-1365.png) · [Mobile](home-320.png) |
| Developer review | [Mobile](../stage-06/review-320.png) | [Mobile](mobile-review.png) |
| Completed work | — | [Report](developer-rollout.png) · [Two reports](comparison.png) |

The comparison view offers the guided workday, a link to careers and shortcuts for active slots. A saved report links directly to its outcome. The two-report view uses the same distinct-run selectors. The home page uses one career list and the mobile workplace has a keyboard-operated timeline disclosure. The report outcome precedes the reflection and rubric. These changes use the existing browser storage contracts.

The root layout uses the Latin variable DM Sans font from `@fontsource-variable/dm-sans@5.3.1` under OFL-1.1. Next.js serves a [compass icon](compass.png) at its generated icon URL. Chrome reported PNG with HTTP 200. The home and comparison pages fit the 320px and 1365px viewports.

## Verification

Ran `npm.cmd install --save-exact @fontsource-variable/dm-sans@5.3.1 --no-fund --no-audit --fetch-retries=1` and `npm.cmd audit --audit-level=high --fetch-retries=1`. The audit exited 0 with [zero known vulnerabilities](audit.txt).

Ran `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run test`, `npm.cmd run build` and `npm.cmd run test:e2e` with `PLAYWRIGHT_CHANNEL=chrome`. See the [final command output](checks.txt). Browser coverage includes fresh, singleton and paired reports, keyboard access to the timeline and resuming a saved workday from comparison.

## Mobile measurements

The local Playwright probe started the built app on loopback. Chrome 159 on Windows with an Intel Core i7-5500U used new contexts, a disabled cache, 390 × 844 CSS pixels, device scale factor 2, touch, 4× CPU throttling, 150 ms latency, 1.6 Mbit/s down and 750 kbit/s up. A requestAnimationFrame mark checked seven workspace links, the resolved report count and loaded fonts. A follow-up click opened the Developer workspace. This measures readiness in an animation frame as a proxy for paint.

| Run | Times in milliseconds | Median | Worst |
| --- | --- | ---: | ---: |
| [Baseline](baseline.txt) | 1890, 1911, 2136, 2083, 2351 | 2083 | 2351 |
| [Concurrent with browser tests](concurrent.txt) | 3057, 3513, 2180, 3442, 3051 | 3057 | 3513 |
| [Isolated after history split](isolated.txt) | 2598, 2397, 2237, 2170, 2299 | 2299 | 2598 |
| [Final isolated build](final-mobile.txt) | 2077, 2737, 2104, 2685, 2776 | 2685 | 2776 |

The concurrent run had other browser workloads. These results cannot isolate the cost of any single change. The final median was 602 ms slower than the baseline and met the 3000 ms target.

## Decision

All six local verification commands exited 0. Vitest passed 33 tests and Playwright passed 22. The changes are ready for local review. Public release remains pending the full accessibility review, release environment checks and publishing authorization.
