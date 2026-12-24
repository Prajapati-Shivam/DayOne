# Stage 06 — Debugging and UI corrections

The clean Stage 5 baseline was `ef15768`. The [prompt](prompt.txt), [debugging report](../../debugging-report.md), [QA issues](../../qa-issues.md) and [acceptance map](../../traceability.md) describe the scope. Checks ran locally on Windows against the Next.js production server in Chrome. Logs omit local paths, process IDs and terminal formatting.

## Reproduction

With the existing build and the new regression checks, set `$env:PLAYWRIGHT_CHANNEL='chrome'` and run `npm.cmd run test:e2e -- e2e/quality.spec.ts -g 'contrast threshold|link buttons|Developer review' --workers=1`. Exit 1 with two failures and one pass. The Developer keyboard check passed while both contrast checks failed. [Original output](before.txt).

| Measured text | Before | After |
| --- | ---: | ---: |
| Try the work instructions | 4.03:1 | 6.65:1 |
| Find your first day | 1.53:1 | 10.72:1 |
| All six workspace links | 1.23:1 | 9.73:1 |
| Selected Developer field | 16.36:1 | 16.36:1 |

## Verification

Ran `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run test`, `npm.cmd run build` and `npm.cmd run test:e2e` with the same Chrome channel. Each exited 0. Vitest passed 33 tests in six files. Playwright passed all 21 tests, including both endings for each profession, storage recovery and reduced motion. [Final output](finalrun.txt).

An additional local Playwright check opened the hub, selected the Developer review comparison, returned to the hub and opened comparison at 320, 992 and 1280 CSS pixels. The first probe used a relative URL without a base URL and stopped after the mobile review. The corrected probe set the production server as the base URL and exited 0. Page scroll and client widths matched at each step. The code sample fit its container and the resume link used the same foreground and background as the primary buttons. [Viewport measurements](visual3.txt).

| Screen | Before | After |
| --- | --- | --- |
| Career hub | [Original](before-career-hub.png) | [Desktop](after-career-hub.png) · [992px](hub-992.png) · [320px](hub-320.png) |
| Developer review | [Original](before-developer-review.png) | [Desktop](after-developer-review.png) · [320px](review-320.png) |
| Instructions | [Original](before-instruction-contrast.png) | [Updated](after-instruction-contrast.png) |

## Changes and limitations

The shared Button, global theme and landing page changed alongside the career hub, workplace and report controls. The new shadcn/ui primitives live in `components/ui`. Regression coverage is in `e2e/quality.spec.ts`. The browser controls the appearance of the open native options menu. These checks covered keyboard selection and the closed control. The recorded results apply to local Chrome. Full assistive technology review and release verification remain pending.

Stage 6 resolved the reproduced contrast failures and mobile review layout issue. The local checks found no remaining blocker in these flows.
