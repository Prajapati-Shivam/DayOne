# DayOne QA issues

## QA-01 · Landing page instructions have insufficient contrast

**Status** Open for Stage 6. **Severity** Medium. **Affected criterion** AC-30 and the PRD accessibility target.

The short instructions below “Try the work” are difficult to read at their normal size. Chrome reported 10px text, foreground `rgb(120, 128, 120)` and background `rgb(255, 254, 250)`. Their measured ratio was 4.0347391599673275:1. Normal-sized text requires at least 4.5:1 under the project's WCAG AA target. [WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

1. Run `npm run build` and set `PLAYWRIGHT_CHANNEL=chrome` to use installed Chrome.
2. Run `npm run test:e2e -- e2e/quality.spec.ts -g "normal-size landing page instructions"`.
3. The test reads the rendered instruction and the card background, computes relative luminance, and asserts a minimum ratio of 4.5. The initial focused run failed this assertion. See the [first run](evidence/stage-05/first-run.txt).

The observed colors correspond to `.step-card p` and `.step-card` in [global styles](../app/globals.css). Prioritize correcting the text color and verifying related small text in Stage 6. Keep the regression test active in CI.

## Test harness corrections

The first focused run also failed on the weaker-answer report reload. Its snapshot showed the career hub with the report link still visible. The test now waits for the report URL and heading before reloading. The initial Playwright configuration used an unsupported top-level option for reduced motion. The corrected test sets the preference on the page before navigating. These changes preserve the report assertions and the reduced-motion check.
