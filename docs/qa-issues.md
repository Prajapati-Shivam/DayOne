# DayOne QA issues

## QA-01 · Landing page instructions have insufficient contrast

**Status** Fixed in Stage 6. **Severity** Medium. **Affected criterion** AC-30 and the PRD accessibility target.

The short instructions below “Try the work” are difficult to read at their normal size. Chrome reported 10px text, foreground `rgb(120, 128, 120)` and background `rgb(255, 254, 250)`. Their measured ratio was 4.0347391599673275:1. Normal-sized text requires at least 4.5:1 under the project's WCAG AA target. [WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

1. Run `npm run build` and set `PLAYWRIGHT_CHANNEL=chrome` to use installed Chrome.
2. Run `npm run test:e2e -- e2e/quality.spec.ts -g "normal-size landing page instructions"`.
3. The test reads the rendered instruction and the card background, computes relative luminance, and asserts a minimum ratio of 4.5. The initial focused run failed this assertion. See the [first run](evidence/stage-05/first-run.txt).

The observed colors correspond to `.step-card p` and `.step-card` in [global styles](../app/globals.css). Stage 6 increased the text size to 14px and darkened the foreground to `#4e6056`. Chrome measured 6.65:1. The regression test remains active.

## QA-02 · Primary links have unreadable labels

**Status** Fixed in Stage 6. **Severity** High. **Affected criterion** AC-30 and the PRD accessibility target.

Open the home page in Chrome and inspect “Find your first day” and the six workspace links under “Available workdays”. Each label should be readable at 4.5:1 or higher. The six workspace links measured 1.23:1 and the hero link measured 1.53:1. The unlayered global anchor color overrode Tailwind's foreground utility when Button rendered a link through Slot.

Removing the global anchor rule restored the button foreground. Chrome measured 9.73:1 for all six workspace links and 10.72:1 for the hero link. The [regression checks](../e2e/quality.spec.ts) cover every fresh workspace link. See the [before](evidence/stage-06/before-career-hub.png) and [after](evidence/stage-06/after-career-hub.png) captures.

## QA-03 · Narrow Developer review

**Severity** Low. **Affected criterion** AC-31.

At 320 CSS pixels, open the Developer workday, start it and open the assignment. The first pass of the refreshed layout required horizontal scrolling within the code sample to read the comparison. The table also extended past the content padding. The updated sample wraps and the narrow table uses smaller horizontal padding. See the [Stage 6 record](evidence/stage-06/record.md) for viewport checks.

## Test harness corrections

The first focused run also failed on the weaker-answer report reload. Its snapshot showed the career hub with the report link still visible. The test now waits for the report URL and heading before reloading. The initial Playwright configuration used an unsupported top-level option for reduced motion. The corrected test sets the preference on the page before navigating. These changes preserve the report assertions and the reduced-motion check.
