# What changed

All paths below are relative to the repository root.

| Area | Files | Behavior |
| --- | --- | --- |
| Career entry and progress | `lib/simulation/catalog.ts`, `components/workplace/workspace.tsx` | New players see the role, skills, tools and estimated time. Active attempts resume directly. Five timeline entries match the progress meter, including the pending handoff. |
| Shared controls | `components/workplace/fields.tsx`, `app/globals.css` | Controlled draft selections, focus styling, narrow fieldsets and keyboard controls. |
| Developer | `components/workplace/developer-tools.tsx` | Select a syntax-highlighted line, preview a repair and check test expectations against checkout behavior. All examples remain bounded. |
| Designer and Architect | `components/workplace/design-tools.tsx` | Drag or select components for a phone layout. Move and rotate zones in a grid with conflict and circulation feedback. |
| Product, analysis and marketing | `components/workplace/planning-tools.tsx`, `lib/simulation/product.ts` | Choose scope with effort and priority, sort and filter deliveries, inspect cleaning effects and adjust credit allocations with synchronized sliders. Shared wording describes remaining or excess points in the board and remaining points in new evidence. |
| Results | `components/reports/report-view.tsx` | See the outcome, completed criteria and checks, practice suggestions, decisions and ratings. Passed checks supply strengths. Criteria with missed checks supply improvement areas. |
| History | `components/reports/history.tsx`, `components/reports/use-history.tsx` | Open individual attempts, resume work, see recorded ratings and compare outcomes. Handle loading, missing reports and unavailable storage. |
| Browser tests | `e2e/enhancements.spec.ts`, `e2e/tools.spec.ts`, `e2e/developer.spec.ts`, `e2e/quality.spec.ts`, `e2e/release.spec.ts`, `e2e/planning.spec.ts` | Cover new controls, capacity feedback, five steps, focus, narrow screens, introductions, full and partial assessments and older reports. |

The README, architecture, [decision 005](../../adr/005-workday-progress.md), acceptance map and evidence index document the changes. This directory contains the checks and images.

## Boundaries

The simulation engine, validation rules, scenario graphs, scoring, IndexedDB schema, routes, dependency files and deployment configuration are unchanged. Existing report snapshots retain their original wording. Preview controls share the draft values submitted to the existing validators. The console compares expectations with simulated behavior. The assessment still checks the policy. Editing a draft never saves an accepted step.

Priority on the product board follows selection order. The original scope and dependency rules still decide whether the submission is valid. The floor grid and phone preview keep equivalent controls for people who prefer a keyboard or cannot drag. Ratings stay independent of assessment. No overall career score is computed.
