# DayOne

**Try a career for 15 minutes.** DayOne puts you on a team at Harbor Parcel, a fictional delivery company. Pick a profession, work through two practical tasks, and decide what to do when the plan changes. Your decisions shape the handoff at the end of the day.

**v0.1.0 release candidate** · [Run locally](docs/release-notes.md) · [Demo walkthrough](docs/demo-script.md) · [Codex evidence](docs/evidence/INDEX.md) · Live URL pending

![DayOne home page with the six career workdays](docs/evidence/stage-07/home-1365.png)

[Mobile workday](docs/evidence/post-release-enhancements/after-developer-mobile.png) · [Completed report](docs/evidence/post-release-enhancements/after-developer-rollout.png) · [Report comparison](docs/evidence/post-release-enhancements/after-mixed-comparison.png)

The current source includes [enhancements since the v0.1.0 archive](docs/evidence/post-release-enhancements/record.md).

## What you can try

| Profession | Your assignment |
| --- | --- |
| Software Developer | Fix a free-shipping bug, test the checkout message, and decide whether to release the change. |
| UI/UX Designer | Diagnose tracking problems, build a mobile wireframe, and revise it after client feedback. |
| Product Manager | Prioritize a six-point backlog and respond to a new request from Support. |
| Data Analyst | Clean delivery records, compare late deliveries across regions, and decide how to communicate a correction. |
| Digital Marketer | Allocate a campaign budget, compare pilot signups, and adapt to a budget cut. |
| Architect | Arrange a parcel kiosk, compare access routes, and make room for more customers. |

## Your first workday

1. Choose **Open guided Developer demo** for hints at each step, or open any career workspace from the home page.
2. Review the role, tools and skills, then choose **Start workday**. Read the inbox and reference documents. Opening the assignment completes the briefing. The five steps include that briefing, two tasks, a decision and a handoff. Resuming goes straight to the saved step.
3. Acknowledge the handoff to see your ending, the evidence behind each rubric result, and suggestions for another attempt.
4. Optionally rate enjoyment and confidence from 1 to 5. These reflections stay separate from the rubric. The feedback describes your choices in the simulation.
5. Finish another workday and open **Compare reports**. Select two reports from different professions or compare two attempts at the same one.

## Using the workspace

Select a code line to review a repair, drag or place components in a phone preview, or choose items for a release within capacity. Other workdays let you filter and sort deliveries, distribute campaign credits with sliders, or move through a floor plan with the arrow keys and press Enter to place a zone. The controls beside each preview also support keyboard input.

The report shows which checks passed, what to practice and the evidence behind each decision. Open **Compare reports** to find previous outcomes, resume unfinished work or review two attempts side by side. DayOne gives feedback on this simulation only.

## Where your progress lives

DayOne runs without an account or an AI service. It saves accepted work, completed reports, and reflections in IndexedDB in the current browser profile. Each profession and the guided demo have separate progress. Restarting a workday replaces that active attempt after confirmation and keeps completed reports.

Use the same browser and site address to resume. Clearing site data removes saved progress. If browser storage is unavailable, DayOne warns you and keeps the current session in memory until you leave or reload.

## Quick start

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Development checks

Install Chromium once with `npx playwright install chromium`, or set `PLAYWRIGHT_CHANNEL` to `chrome` to use installed Chrome.

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright starts the built app on port 3100. Run `npm run start` to serve the production build separately.

## How it works

Next.js App Router, React and strict TypeScript power the interface. Tailwind CSS and local shadcn/ui components provide the styling. DM Sans is served with the app. Zod validates scenario data and saved records, and idb handles local storage.

- [Career catalog](lib/simulation/catalog.ts) defines the workdays and reference materials.
- [Simulation engine](lib/simulation/engine.ts) handles progression, replay, and feedback. Each profession has its own task rules.
- [Workplace](components/workplace/workspace.tsx) and [reports](components/reports/history.tsx) connect the simulation to the browser.
- [Browser tests](e2e/) cover all six professions, both endings, saving, resuming, and report comparison.
- [Product requirements](docs/PRD.md), [scenario design](docs/scenario-design.md), and [acceptance checks](docs/traceability.md) document the project.

## Credits and licensing

Harbor Parcel, the scenarios and the datasets are original fictional material. The interface uses [shadcn/ui](https://ui.shadcn.com/) components, [Lucide](https://lucide.dev/) icons and [DM Sans](https://fontsource.org/fonts/dm-sans) under the SIL Open Font License 1.1. Dependencies retain their respective licenses. The project source has no separate reuse license specified.
