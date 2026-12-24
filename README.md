# DayOne

Explore six professions through short, practical work simulations. DayOne is an account-free career exploration demo. Its reports describe choices made during a simulation and do not measure real-world aptitude.

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, Zod and IndexedDB.

## Quick start

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Checks

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright starts the production server on port 3100 after `npm run build`. Install Chromium with `npx playwright install chromium`. To use an installed Chrome browser, set `PLAYWRIGHT_CHANNEL` to `chrome`. Run `npm run start` to serve the production build separately.

## Structure

- `app/` — App Router shell, home page and global styles
- `components/ui/` — locally owned shadcn/ui primitives
- `lib/` — shared helpers and starter Zod fixture
- `e2e/` — production smoke check
- `docs/` — product definition, architecture, test plan and stage evidence

All six workdays are playable from the landing page. The guided Developer demo walks through a complete workday. Progress and reports are saved in the current browser. Rate enjoyment and confidence on a completed report, or skip either rating. Open **Compare reports** to review any two completed workdays, including repeat runs of a career.
