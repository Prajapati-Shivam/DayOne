# DayOne repository guidance

DayOne helps people explore a career through a simulated working day. Keep the experience grounded in the work people do and describe feedback as specific to the simulation.

## Before changing files

- Read applicable repository instructions, [the lifecycle playbook](DayOne_Codex_Lifecycle_Prompts.md), and the relevant product and architecture documents. Inspect Git status and the diff. Preserve existing work.
- Work within the active stage. [The roadmap](docs/roadmap.md) defines the MVP cutline and stage gates. Update related requirements and evidence when an approved decision changes them.
- Use the [current PRD](docs/PRD.md) and [scenario design](docs/scenario-design.md) for the six-profession MVP. Apply that scope when an original playbook prompt refers to three professions.
- Use small, reviewable changes. Avoid destructive Git operations and history rewrites. Commit only after review and authorization. Obtain approval for pushes, publication, and deployments.

## Product and engineering

- Keep scenario content data-driven and reusable where roles share behavior. Prefer readable code, clear contracts, few dependencies, and reproducible checks.
- Use original, synthetic scenarios and datasets. Keep secrets, private data, private logs, and proprietary material out of the repo. Minimize information stored about players.
- Keep the core demo independent of accounts, paid services, and AI APIs. Developer exercises use trusted examples and bounded responses. Arbitrary user code must never execute on a server.
- Design for keyboard navigation, visible focus, semantic labels, accessible status updates, mobile layouts, and reduced-motion preferences.
- Retain tests that protect user-facing behavior. Check happy paths, rejected actions, alternate branches, saved progress, and role-specific results. Record the commands actually run and their observed results. Add verified setup, build, and test commands here once available.

## Architecture boundaries

- Read the [architecture](docs/architecture.md), [data model](docs/data-model.md), [implementation plan](docs/implementation-plan.md) and [test strategy](docs/test-strategy.md) before scaffolding. The planned stack uses npm, Vite, React, strict TypeScript, plain CSS, Zod and IndexedDB via idb. Verify commands in Stage 3 before labeling them operational.
- Keep progression, replay and rubric evaluation pure. Validate scenario data, actions and stored records at their boundaries. Put career-specific rules in registered task adapters. Use one shared workplace and keep drafts separate from accepted evidence.
- Preserve role and demo slot isolation. Archive completed reports atomically with retirement of their active slot. Warn on memory-only progress. Test both endings for every profession and keep ratings independent of skill evidence.
- Record material design changes as numbered decisions under `docs/adr/`. Use the current six-role acceptance map for later implementation and release checks.

## Evidence

- Keep each stage's prompt and evidence record under `docs/evidence/stage-NN/`. Record observed outputs, authored files, decisions, and limitations. Use only redacted, shareable evidence.
- Leave unobserved model settings, screenshots, test results, and commit identifiers pending. Record an actual commit identifier only after verifying the commit. Distinguish hypotheses and targets from observed results.
