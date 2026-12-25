# Stage 7 review

## Findings before changes

- **Medium · Comparison discovery**. Open `/compare` in a fresh profile at 1365 × 636. The [baseline](evidence/stage-07/before-1365.png) shows a heading, a sentence and a link. With one saved report the page adds a single long link. Players cannot see the two report positions or resume a workday from this screen. Show both positions, the remaining work and the relevant shortcuts. Preserve distinct report selection and the existing report links. [History page](../components/reports/history.tsx)
- **Low · Branding**. The [root layout](../app/layout.tsx) has no icon and the global stylesheet uses Arial and Georgia. Chrome reported no icon link on the comparison route. Use the home compass and a locally served typeface. Check narrowing and reflow after changing text metrics.
- **Low · Documentation**. The README describes a starter fixture and smoke check. The current catalog has six working paths and completed reports. Give a visitor a short walkthrough and explain where progress lives.

## Review scope

The comparison view resolves distinct run IDs and falls back to another valid report when the first selection changes. History reads validate snapshots and sort by completion date, with a tie break on run ID. The shared workplace delegates task validation to the simulation modules. The guided demo has its own slot. The reflection form submits separate ratings through the browser repository. The reviewed UI uses React text rendering and bounded task choices. The source search found no raw HTML insertion, dynamic code execution or explicit fetch calls in app, components or lib. The review focused on comparison, browser storage and presentation. It was a targeted review of these paths.

## Findings from the first browser run

- **Medium · Mobile workday**. At 320 pixels the timeline, references and restart button preceded the assignment and occupied most of the first screen. A keyboard-operated disclosure now keeps the board accessible above the assignment on small screens. Desktop retains the full board. The alternate-path tests open and close it before checking the locked steps.
- **Medium · Report hierarchy**. The full-width restart action came before the outcome. The report now leads with the outcome and summary, groups reflections and separates the rubric checks from the submitted work. Comparison and repeat actions follow the evidence.
- **Low · Landing page**. The role strip duplicated the six workday cards, and the initials in the hero had no identifiable function. The career link now targets the actual cards. The landing page explains local progress and the time commitment.
- **Low · Initial bundle**. The home page imported a history hook from the comparison view, which also imported the catalog and report UI. The hook and storage status now have their own module. See the [timings](evidence/stage-07/record.md) for the observed mobile performance.

## Verification

The updated comparison view preserves report filtering and distinct selection. It shows a guided start, career browsing, and valid resume links when history is available. The browser checks cover the new mobile path and the original zero, one and two-report states. The dependency audit reported zero known vulnerabilities. The [Stage 7 record](evidence/stage-07/record.md) covers the checks and remaining limits.
