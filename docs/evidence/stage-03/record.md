# Stage 03 — Repository foundation

## Decisions and artifacts

- The user selected Next.js and shadcn/ui after Stage 2. The revised [stack decision](../../adr/001-application-stack.md) records the App Router, Tailwind CSS and a Node.js deployment. Browser-local IndexedDB remains the persistence design for Stage 4.
- The foundation includes a responsive landing page, an editable shadcn Button, a Zod fixture, a pinned npm lockfile and a read-only GitHub Actions CI job. The [README](../../../README.md) documents the commands and project structure.
- [Original Stage 3 prompt](prompt.txt). The model picker and reasoning effort were unavailable for verification.

## Recovery

Initial concurrent npm installs left an inconsistent package tree. A later clean install failed with Windows EPERM while the SWC binary was still held open. The local Next.js processes were stopped before retrying. The first production build failed because Turbopack's PostCSS subprocess could not connect over loopback. Worker threads allowed the build to complete. The browser smoke check starts and stops its own production server on a dedicated loopback port.

The initial dependency audit reported two findings under Vitest. The lockfile was updated to Vitest 4.1.12 and a fresh audit exited 0 with zero reported vulnerabilities. [Vitest advisory](https://github.com/advisories/GHSA-5xrq-8626-4rwp) · [Mocker advisory](https://github.com/advisories/GHSA-qxg6-89mg-rqv8).

## Final verification

Windows with Node.js 24.11.1. The browser smoke used installed Chrome with `PLAYWRIGHT_CHANNEL=chrome`. CI is configured to install Playwright Chromium and run the same smoke on Linux.

| Command | Exit | Sanitized output or observed result |
| --- | ---: | --- |
| `npm ci --prefer-offline --no-audit --no-fund --fetch-retries=1` | 0 | `added 476 packages in 4m` |
| `npm audit --fetch-retries=0` | 0 | `found 0 vulnerabilities` |
| `npm run lint` | 0 | ESLint exited without diagnostics |
| `npm run format:check` | 0 | `All matched files use Prettier code style!` |
| `npm run typecheck` | 0 | TypeScript completed without diagnostics |
| `npm test` | 0 | `Test Files 2 passed (2)`. `Tests 3 passed (3)`. |
| `npm run build` | 0 | Compiled successfully and prerendered `/` and `/_not-found` |
| `npm run test:e2e` | 0 | Production server rendered the foundation landing page in Chrome. `1 passed (30.7s)`. |

The build and typecheck initially caught a stale Vitest JSX option after the upgrade. The ESM test configuration now uses the compiler settings in `tsconfig.json`. The npm reinstall reported deprecation warnings for ESLint and a jsdom dependency. GitHub Actions remains pending a remote run.

**Gate** — PASS. Clean installation, production build, landing-page render and smoke checks verified locally. [Production landing screenshot](landing.png).

## First GitHub Actions run

Run 1 on `724c189` stopped at `npx playwright install --with-deps chromium` with exit code 1, as shown in the user's screenshot. The screenshot also reported deprecated Node 20 action runtimes. The browser installation log was unavailable.

The workflow now uses the Chrome installed on the Ubuntu 24.04 hosted image and v5 of checkout and setup-node, both of which declare Node 24. All checks remain required. [Ubuntu 24.04 runner image](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md) · [Checkout manifest](https://raw.githubusercontent.com/actions/checkout/v5/action.yml) · [Setup Node manifest](https://raw.githubusercontent.com/actions/setup-node/v5/action.yml).

The revised workflow YAML parsed and its check order was verified. Local lint, formatting, typecheck, all three Vitest tests, build and the Chrome Playwright smoke exited 0. Playwright reported `1 passed (24.4s)`. The updated workflow awaits a GitHub run.
