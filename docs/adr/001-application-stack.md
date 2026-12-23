# 001 · Browser application and delivery

Stage 2 decision, revised at the user's direction before scaffolding. Use npm, Next.js App Router, strict TypeScript, Tailwind CSS, shadcn/ui and Zod. Deploy as a Node.js application. Keep browser-local IndexedDB for player progress and use server-rendered/static shell pages without accounts. GitHub Pages is replaced because it does not run the intended Next.js server deployment. The actual host remains a release-stage decision.

| Decision factor | Vite + TypeScript with native DOM | Vite + React + TypeScript | Next.js App Router + shadcn/ui |
| --- | --- | --- | --- |
| Interactive tools | Low runtime cost. Must coordinate draft edits, preview updates and focus by hand | Reusable controlled forms and previews share one state snapshot | Reusable React components with accessible primitives. shadcn components are owned in the repo |
| Content and state | Zod and pure transition function work directly | Same checks. One controller supplies state to the workplace and reports | Server/client boundaries are explicit. Keep simulation and browser storage in client modules |
| Accessibility | Native HTML is direct. Renders must preserve focus carefully | Native HTML plus explicit focus after transitions | shadcn primitives help with dialogs and menus. Verify each composed flow with keyboard and assistive technology |
| Testing | Unit tests and browser flows, more manual DOM lifecycle work | Vitest, Testing Library and Playwright cover domain, UI and production | Same tools plus Next.js production server and route checks |
| Solo effort and dependencies | Smallest package surface, more bespoke view updates across six tools | Moderate toolchain. Shared rendering saves work on previews and accessible errors | Larger framework setup and server deployment. UI primitives remain in the project source |

The user's stack preference selects Next.js and shadcn/ui for the six interactive tools. Use the App Router with a clear client boundary around interactive workspaces and IndexedDB. Use shadcn for a small set of controls, forms, dialogs and navigation primitives, then add role-specific tools as local components. Zod validates runtime inputs at content and storage boundaries. Infer types from those schemas to limit drift. A small pure function handles the finite graph described in [002](002-simulation-engine.md).

The user requested this stack after Stage 2. This revision supersedes the earlier Vite decision. The comparison above includes Vite as a considered alternative.

Pin dependencies through the npm lockfile. Measure the production hub before adding optimizations. Bundle the small career catalog with the shell and load interactive tools on entering a career. A failed tool load offers retry. Next.js deployment must support its Node server output. Static-only GitHub Pages is no longer the target.
