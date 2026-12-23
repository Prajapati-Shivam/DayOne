# 001 · Browser application and delivery

Stage 2 decision for the [six-profession MVP](../PRD.md). Use npm, Vite, strict TypeScript, React, plain CSS and Zod. Ship a static build with hash navigation. Use GitHub Pages as the planned host and keep a runnable build as a fallback. Publishing requires approval.

| Decision factor | Vite + TypeScript with native DOM | Vite + React + TypeScript | React framework with server routes and SQL |
| --- | --- | --- | --- |
| Interactive tools | Low runtime cost. Must coordinate draft edits, preview updates and focus by hand | Reusable controlled forms and previews share one state snapshot | Similar client forms plus server synchronization and loading cases |
| Content and state | Zod and pure transition function work directly | Same checks. One controller supplies state to the workplace and reports | Can validate on both sides. Must decide where authoritative state lives |
| Accessibility | Native HTML is direct. Renders must preserve focus carefully | Native HTML plus explicit focus after transitions. Stable keyed controls preserve edits | Same obligations plus focus across route and network transitions |
| Testing | Unit tests and browser flows, more manual DOM lifecycle work | Vitest, Testing Library and Playwright cover domain, UI and production | Also needs database isolation, API failure tests and deployment parity |
| Solo effort and dependencies | Smallest package surface, more bespoke view updates across six tools | Moderate toolchain. Shared rendering saves work on previews and accessible errors | Highest setup cost for hosting, storage, identity and upgrades |

The main driver is keeping the draft, computed preview and feedback consistent in six different tools. React earns its runtime cost here. Keep navigation, state transitions, tables and wireframe slots simple enough to use platform controls and local functions. Zod validates runtime inputs at content and storage boundaries. Infer types from those schemas to limit drift. A small pure function handles the finite graph described in [002](002-simulation-engine.md).

Pin dependencies through the npm lockfile. Measure the production hub before adding optimizations. Bundle the small career catalog with the shell and load interactive tools on entering a career. A failed tool load offers retry. Reconsider server hosting if a future requirement introduces cross-device identity or shared sessions.
