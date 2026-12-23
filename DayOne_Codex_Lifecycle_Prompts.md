# DayOne — Build with Codex Hackathon Playbook

**Tagline:** Experience the career before choosing it.  
**Target:** A polished, runnable web application developed with the Codex extension in VS Code.  
**Submission:** Public GitHub repository with meaningful commit history and AGENTS.md, Codex Evidence Pack, and a working live URL or runnable release.

## 1. Project brief

DayOne allows students, fresh graduates and career switchers to experience a condensed working day in a profession through authentic work activities, workplace events, practical tasks and branching decisions. It is a career exploration tool, not a validated aptitude test.

### MVP (finish these before stretch features)

- Career exploration hub with descriptions, responsibilities and estimated simulation duration.
- Three original, fully playable career experiences: Software Developer, Product Manager, Data Analyst.
- Role-specific virtual workplace: inbox, task board, timeline, documents and interactive work tools.
- Reusable data-driven simulation engine with deterministic event triggers, branching, task validation, progress and endings.
- Developer: inspect a small code example, identify a bug, choose or edit a repair and review its expected behavior. Do not execute arbitrary user code on a server.
- Product Manager: prioritize a backlog under a resource constraint and respond to stakeholder trade-offs.
- Data Analyst: inspect/filter a small synthetic dataset, answer questions from computed results and submit a finding.
- Rule-based feedback with an explanation of each outcome and transparent skill-level breakdowns; do not infer a user's real aptitude.
- Resume, restart and compare completed simulations, including self-reported enjoyment and confidence.
- Accessible, responsive, attractive UI, seeded demo content and reliable deployment.
- No mandatory AI API, account creation or paid service for the core demo.

**Stretch goals:** visual scenario builder with validation, more professions, optional AI conversations, shareable reports. Begin these only after all core acceptance criteria pass.

**Stack deliberately undecided:** Stage 2 chooses technologies based on the constraints, comparing options (including a simple browser-first approach). Do not force a familiar framework or database solely for the hackathon.

## 2. How to use this playbook

1. Create an empty project directory and open it in VS Code. Initialize Git if needed; keep any existing work intact. Open the Codex extension and sign in.
2. Create a session for Stage 1. Choose the model and reasoning effort in the extension's controls **before** pasting the prompt. Use a separate session for each major stage so that screenshots and evidence are easy to associate.
3. Paste the entire fenced prompt for that stage. If asked for a decision, answer it and continue the same stage. Do not paste all eight prompts in one go.
4. Review diffs, run the stated checks, inspect the app yourself, and save authentic evidence. Only then commit the stage's work. Do not ask Codex to fabricate or backdate evidence.
5. Replace the session metadata placeholders in the stage's evidence record with settings actually visible in your extension. If a model or effort is unavailable, use the fallback and record the reason.
6. Start the next stage only after its predecessor's gate is satisfied or explicitly documented as blocked. Fix the issue instead of pretending a gate passed.

### Model and reasoning-effort plan

These are recommended choices, not claims about what your specific account exposes. Select the closest available equivalent in the VS Code model picker. The exact displayed model and effort, not the planned ones, belong in the evidence.

| Stage | Recommended model | Effort | Why |
|---|---|---|---|
| 1 — Discovery | GPT-6.2 Sol | Medium | Requirements, scope and acceptance criteria |
| 2 — Architecture | GPT-6.3 Astra | High | State machine, branching, scoring, data contracts and architectural trade-offs |
| 3 — Foundation | GPT-6 Luna | Low / Light | Bounded scaffolding and deterministic setup |
| 4 — Implementation | GPT-6.2 Sol | Medium | Routine feature delivery and integration; escalate engine complexity as needed |
| 5 — Testing | GPT-6.2 Sol | High | Cross-feature edge cases and thorough test design |
| 6 — Debugging | GPT-6.3 Astra | High | Root-cause analysis across layers and regression verification |
| 7 — Review and hardening | GPT-6.3 Astra | High | Independent correctness, security, accessibility and performance review |
| 8 — Release | GPT-6.2 Sol | Medium | Build, deploy, verify and assemble traceable evidence; Luna/Low for bounded documentation |

**Fallback:** If Luna is unavailable, use Sol at Low (or the lowest supported effort). If Astra is unavailable, use the most capable coding model available at High (or Sol at High). If visual inspection is particularly challenging and GPT-6.1 Terra is available, use it for a bounded visual-check session; document it separately. If a listed reasoning setting is not supported, choose the nearest supported setting. Avoid always selecting the highest reasoning effort. Escalate only after a concrete failure, difficult trade-off or high-risk task; de-escalate for routine work.

Official guidance: https://developers.openai.com/api/docs/guides/model-selection (model availability and effort controls vary by product/version). These prompts do not set the extension model themselves; select it in VS Code.

### Evidence rules — apply to every stage

- Create and keep the repository public-ready. Never commit API keys, tokens, secrets, personal data, private chat logs or screenshots exposing account details. Use synthetic sample content.
- Store stage evidence under `docs/evidence/stage-01/`, etc. Each stage has a `record.md`, plus genuine logs, screenshots and links as applicable. Keep raw evidence minimal but reproducible.
- Include a concise decision summary, not private model chain-of-thought. Capture prompts, visible responses/summaries, commands, outputs, diffs and test results.
- User captures screenshots of the extension model/effort picker and session when useful, and adds them to the evidence folder after reviewing/redacting them. Codex must not claim to have captured these unless it actually has access and did so. If screenshots are unavailable, record that honestly.
- Record commands, exit codes, observed results, elapsed time when measured, and exact filenames. Do not invent coverage, performance gains, bugs, commit IDs, session IDs or deployment links.
- Keep a real failing test or before/after artifact when one occurs. Do not deliberately add fake defects to pad evidence; explicitly label controlled mutation or failure-injection tests.
- Read `AGENTS.md`, existing documentation and Git status at the start of every coding stage. Respect uncommitted user changes. Never rewrite history, force push or delete user work.
- Commit only reviewed changes, with meaningful messages. If not configured/authorized to commit, prepare the changes and report the proposed command; the user commits.
- Use the smallest reasonable permissions; request approval for external deployments, remote writes or credentials. Never use proprietary employer assets or private repositories.

### Evidence record template (one per stage)

```md
# Stage NN — Name
- Date/time:
- Goal:
- Actual model displayed in VS Code: [user fills]
- Actual reasoning effort: [user fills]
- Why this selection:
- Additional sessions / escalation reasons:
- Prompt: relative link or saved text
- Session reference (if visible):
- Screenshot(s): [user adds; do not invent]
- Codex capabilities actually used: repository inspection / file edits / terminal / tests / review / other
- Decisions and alternatives:
- Files and artifacts changed:
- Commands and observed results (with exit codes):
- Human verification / edits:
- Remaining issues and limitations:
- Code commit SHA(s) verified after commit:
- Gate: PASS / BLOCKED / NOT RUN
```

Record the real code commit SHA after committing (in a subsequent evidence-only commit if needed). Do not attempt to include the hash of the very commit that contains its own hash. Keep the final index relative-link based.

---

## Stage 1 — Product discovery and scope

**Model:** GPT-6.2 Sol | **Effort:** Medium  
**Purpose:** Translate the idea into a clear product plan and testable requirements, without jumping into code.

### Paste into Codex

```text
You are the product discovery lead for DayOne, a Build with Codex hackathon web app. DayOne lets students and career switchers experience realistic working days through interactive tasks and branching scenarios, rather than a generic quiz.

Inspect the current workspace and any existing instructions. Do not overwrite existing project work. This stage is discovery only: do not scaffold or implement application code.

Define an achievable solo-developer MVP with three roles: Software Developer, Product Manager and Data Analyst. Each role must have at least two meaningful role-specific interactions, an unexpected workplace event, consequential decisions, a complete day timeline and transparent feedback. Include career selection, a role-specific workplace, save/resume/restart, completed experience comparison and a seeded demo path. Keep essential features independent of paid AI APIs. Treat AI conversations, a visual scenario builder and extra careers as stretch goals.

Create:
- docs/PRD.md: problem, target users, jobs-to-be-done, value proposition, feature scope, non-goals, assumptions, user journeys, success metrics and risks. Distinguish assumptions from verified research; do not fabricate interviews.
- docs/acceptance-criteria.md: numbered, concrete Given/When/Then criteria covering every MVP feature, happy paths, invalid inputs, persistence, branching, feedback, keyboard access, mobile layouts and release smoke tests.
- docs/scenario-design.md: original synthetic content outlines for three roles; meaningful work tasks, branches, rubric criteria, event triggers and end states. Show examples of consequences, not just correct/incorrect multiple-choice questions.
- docs/roadmap.md: prioritized milestones, dependencies, risks and explicit MVP cutline.
- AGENTS.md: project purpose, read-before-changing rules, non-fabrication, safe Git habits, maintainability, accessibility, test expectations, privacy, synthetic data, and evidence workflow. In later stages update real run/test commands when available, without inventing them now.
- docs/evidence/stage-01/record.md and prompt.txt using the evidence conventions in this playbook.

Keep technical decisions open for Stage 2. Define performance and accessibility targets as targets, not measured results. State any uncertainty. Ensure each acceptance criterion has a unique ID for later mapping.

At the end summarize decisions, assumptions, documents created, and readiness for architecture. Show actual Git status. Ask me to review scope before implementation.
```

### Evidence and gate

- Capture requirements session + actual model settings.
- Save PRD, acceptance criteria, sample scenario flows and scope decisions.
- **Human review:** Are all three experiences achievable? Do they feel like work, not a questionnaire?
- **Gate:** Numbered criteria, meaningful tasks and explicit MVP/stretch split exist; no app implementation yet.
- Suggested commit: `docs: define DayOne scope and acceptance criteria`

---

## Stage 2 — Architecture and technical design

**Model:** GPT-6.3 Astra | **Effort:** High  
**Purpose:** Select an appropriate stack and design the reusable simulation engine.

### Paste into Codex

```text
Act as DayOne's software architect. Read AGENTS.md, the PRD, acceptance criteria, scenario design and roadmap before making decisions. Inspect the repository and Git status.

Do architecture only; do not build production features yet. Compare at least two viable stacks and persistence approaches, considering a browser-first implementation versus a server-backed one. Consider interactive UI, type/schema validation, state machine support, accessibility, testing, deployment, developer time and dependency risk. Choose the simplest defensible stack for the MVP and explain rejected alternatives. Do not force a particular framework or database.

Design an extensible, data-driven simulation engine that uses shared scenario definitions rather than career-specific hardcoded flows. Define:
- scenario schema/version, role, tasks, prerequisites, objectives, node types, actions, conditional branches, event triggers, rubric contributions, feedback and terminal states;
- session state, transition rules, immutable/idempotent action handling, deterministic seeded events, persistence and version migration/reset policy;
- validation for missing references, duplicate IDs, invalid prerequisites, unreachable required nodes, invalid scoring weights and unintended cycles (allow only deliberately bounded loops);
- career-specific task adapters for code review/repair, constrained backlog prioritization and dataset analysis with computed answers;
- explainable rubric scoring, evidence of completed tasks, bounded scores, fair handling of optional tasks, and comparison that avoids claiming validated aptitude;
- privacy, storage, input handling and safety: no arbitrary server-side code execution, no untrusted HTML or secrets, minimal personal data;
- UI structure, navigation, empty/error/loading states, responsive and keyboard-accessible interactions;
- testing strategy and deterministic fixtures, CI and deployment approach.

Create docs/architecture.md with component/data-flow and state diagrams (Mermaid is fine), module responsibilities and interfaces; docs/data-model.md with example schema and small synthetic scenarios; docs/test-strategy.md; docs/adr/ containing numbered architecture decisions with options, consequences and trade-offs; and an implementation milestone plan mapping acceptance IDs to modules and tests.

Document commands as planned until verified. Update AGENTS.md with agreed boundaries; retain existing instructions. Write docs/evidence/stage-02/record.md and prompt.txt. Do not claim diagrams were rendered or tests passed unless actually checked.

Finish with design risks, open questions, recommended stack and a clear implementation sequence. Flag high-risk assumptions for my approval.
```

### Evidence and gate

- Save architecture diagram, scenario contract, example branching graph, test approach and ADR comparing alternatives.
- Screenshot the architectural discussion and actual High effort selection.
- **Gate:** Clear stack choice, engine invariants, persistence contract, test strategy and deployment plan.
- Suggested commit: `docs: design reusable simulation engine and architecture`

---

## Stage 3 — Repository foundation and scaffolding

**Model:** GPT-6 Luna | **Effort:** Low / Light (fallback: Sol Low)  
**Purpose:** Establish a reproducible project that runs and builds before implementing features.

### Paste into Codex

```text
Act as DayOne's build and repository setup engineer. Read AGENTS.md, architecture, ADRs and acceptance criteria. Inspect Git status and preserve existing user changes. Use only the agreed stack; if the design is ambiguous, ask rather than silently redesigning it.

Scaffold a minimal working web application according to the selected architecture. Set up the package manager, lockfile, module structure, shared types/schema location, linting/formatting, type checking where applicable, unit test runner, integration/end-to-end test framework, build configuration, and basic CI workflow. Use only necessary dependencies, pinned via a lockfile. Avoid installing or configuring paid services.

Create a restrained, responsive application shell with navigation and a placeholder landing page, and a minimal smoke test. Keep implementation of career simulations for Stage 4. Configure sample environment variables only if needed; add .gitignore and .env.example as applicable. Set up a simple synthetic fixture without implementing the full simulation.

Update AGENTS.md and README.md with verified installation, local development, build, lint, typecheck and test commands and project structure. Add actual CI commands. Ensure the app starts from a clean setup. Run the available commands and record exit codes; if a tool cannot run in this environment, state the reason instead of claiming success.

Create docs/evidence/stage-03/record.md, prompt.txt and sanitized command output. Report the files changed, dependencies added and any failures. Leave the repository ready for feature work. Avoid unnecessary architectural changes or feature scope creep.
```

### Evidence and gate

- Capture model selection demonstrating a lower-effort task.
- Save initial UI screenshot, folder structure and actual install/test/build output.
- **Gate:** Reproducible install; starter app renders; smoke test and available checks pass.
- Suggested commit: `chore: scaffold DayOne and establish engineering checks`

---

## Stage 4 — Core implementation

**Model:** GPT-6.2 Sol | **Effort:** Medium  
**Escalation:** Astra High for genuinely difficult engine/state issues, recorded separately.  
**Purpose:** Deliver a complete vertical slice, then expand to all three careers.

### Paste into Codex

```text
You are DayOne's implementation engineer. Read AGENTS.md, all acceptance criteria, architecture, ADRs and scenario design. Inspect Git status and run baseline checks. Follow the approved architecture; document unavoidable deviations in an ADR.

Implement the MVP in small, reviewable milestones. Do not implement stretch goals until all mandatory behavior works.

Milestone A — Engine and one vertical slice:
1. Implement scenario schemas, validation, pure transition and scoring logic, deterministic event handling, progress, persistence and safe recovery/reset.
2. Implement the Software Developer scenario end-to-end with a realistic inbox/task board, a code-inspection activity, a second role-specific activity and a branching workplace challenge. Use trusted synthetic code examples and explicit evaluation; do not evaluate arbitrary user code on a server.
3. Provide the complete route from career selection through a completed report. Add unit tests for key invariants and invalid transitions as you implement.

Milestone B — Expand through shared abstractions:
4. Add Product Manager tasks using a backlog/resource constraint and stakeholder scenario.
5. Add Data Analyst tasks using synthetic tabular data, filtering/aggregation and evidence-based answer validation.
6. Load role definitions through the shared schema and task registry; keep role-specific logic isolated, not duplicated across pages. Ensure each role has at least two meaningful practical interactions, an event, at least one consequential branch, feedback and a reachable terminal state.

Milestone C — Product experience:
7. Complete a polished career exploration hub, responsive virtual workplace, inbox, timeline, practical task tools, accessible choices, progress controls and feedback.
8. Implement resume/restart and comparison of completed experiences (include self-reported enjoyment/confidence). Explain rubric calculations and distinguish simulated performance from aptitude. Provide helpful invalid/empty/loading/recovery states.
9. Use an original cohesive visual system with accessible contrast, coherent spacing, subtle motion respecting reduced-motion preferences, clear keyboard focus and responsive layouts. Use realistic synthetic content; avoid decorative filler.

At each milestone run the relevant tests and inspect the running app if tools permit. Report truthful results and capture code diffs, command output and screenshot references. Make small commits only after review/authorization (otherwise provide proposed commands). Keep a traceability note mapping acceptance IDs to implemented files/tests; list anything not yet done.

Create docs/evidence/stage-04/record.md, prompt.txt and milestone summaries. Do not invent screenshots or claim the UI was inspected if it wasn't. Request escalation only when a concrete complexity or failure warrants it; explain the decision.

Finish by demonstrating a complete playable path for every role, a genuine alternative outcome, reload/resume, restart and end report comparison. Run lint, type checking, tests and production build as supported. Do not proceed to expansion features if the core experience is incomplete.
```

### Evidence and gate

- Capture visible Codex repository edits, terminal commands, milestone diffs and actual model/effort settings.
- Save screenshots of landing, each role's interactive workspace, different branch outcomes, report and comparison.
- Record any real escalation separately, including why a simpler model was insufficient.
- **Gate:** Three end-to-end experiences, genuinely different work tasks, at least one consequential branch per role, progress recovery and reports; core checks pass.
- Suggested commits:
  - `feat: implement validated simulation engine and developer scenario`
  - `feat: add product manager and data analyst experiences`
  - `feat: complete career hub workplace reports and comparison`

---

## Stage 5 — Automated testing and quality verification

**Model:** GPT-6.2 Sol | **Effort:** High  
**Purpose:** Build a meaningful verification suite rather than superficial coverage.

### Paste into Codex

```text
Act as an independent QA engineer for DayOne. Read AGENTS.md, architecture, acceptance criteria, implementation summaries and source code. Inspect Git status; do not change product scope. Begin by running the current test/lint/build checks and record actual results.

Create or expand automated tests with deterministic fixtures and meaningful assertions. Cover:
- schema validation: missing refs, duplicate IDs, dangling branches, unreachable objectives, cycles, invalid weights and invalid task data;
- engine behavior: prerequisites, disallowed actions, valid transitions, seeded events, alternate branches, terminal states, repeated submissions, score bounds, optional tasks and actionable feedback;
- role task adapters: developer answers and invalid inputs, backlog budget/dependency constraints, data filters/aggregations and empty/invalid datasets;
- persistence: reload/resume, restart, corrupted or incompatible saved state and completed experience history;
- UI integration: career selection, inbox tasks, timeline/progress, branch results, reports, comparison and user-visible errors;
- end-to-end flows: complete all three roles, exercise at least one alternate branch, resume midway, restart and compare reports;
- accessibility: keyboard operation, focus, semantic labels, contrast and reduced-motion checks where supported; responsive mobile/desktop viewport tests;
- release smoke tests and deterministic CI behavior.

Use independent expected values rather than copying implementation outputs as assertions. Include negative and boundary cases. Do not weaken tests, hide failures, or mock away the actual core behavior just to pass. If a defect is found, record the reproducible issue, failing test and expected/observed result in docs/qa-issues.md; reserve substantial fixes for Stage 6. Report framework limitations and tests that cannot run. Capture coverage only if measured, and explain what it excludes.

Update docs/test-strategy.md and create docs/traceability.md mapping every acceptance ID to test names/files and actual PASS/FAIL/NOT RUN status. Save sanitized test logs and reports plus docs/evidence/stage-05/record.md and prompt.txt. Include command exit codes, counts only from output, and suggestions for prioritizing failures.

Finish with the highest-risk gaps and clear instructions to reproduce them. Keep failing tests genuine and visible; CI should not be configured to silently ignore them.
```

### Evidence and gate

- Save terminal test output, test files, CI output if available, traceability matrix, actual failures (if any), and browser test proof where available.
- **Gate:** Representative unit/integration/E2E tests exist; failures and untested criteria are explicitly recorded. A discovered failure is a Stage 6 input, not necessarily a Stage 5 failure.
- Suggested commit: `test: cover simulation invariants and user journeys`

---

## Stage 6 — Debugging and regression fixes

**Model:** GPT-6.3 Astra | **Effort:** High (increase only if a difficult blocker warrants it)  
**Purpose:** Demonstrate real end-to-end investigation, root cause, repair and regression verification.

### Paste into Codex

```text
Act as DayOne's debugging engineer. Read AGENTS.md, architecture, QA issues, traceability and Stage 5 evidence. Inspect Git status and preserve existing changes. Prioritize reproducible, user-impacting problems over speculative refactors.

For each confirmed issue:
1. Identify the acceptance criterion and record exact reproduction steps, expected behavior and actual observed behavior.
2. Reproduce it with a targeted failing test or a genuine manual scenario; preserve original logs/screenshots where available.
3. Trace the relevant code and state/data flow. State a concise evidence-backed root cause, distinguish hypotheses from confirmed facts.
4. Apply the smallest safe correction consistent with architecture. Avoid weakening validation or test assertions.
5. Add or retain a regression test that fails before the fix and passes afterwards; verify neighboring scenarios and run the full relevant suite.
6. Record changed code, before/after commands and exit codes, remaining risks and any limitations.

If Stage 5 found no failures, honestly report that. Run focused exploratory checks on repeat actions, stale/corrupted persistence, invalid scenario graphs, branch-specific score accounting, keyboard actions and mobile layout. Fix only real observed issues. A clearly labeled controlled fault-injection/mutation test is acceptable for robustness verification; never present it as a production bug and never leave the injected fault in the release.

Update docs/qa-issues.md, traceability and docs/debugging-report.md with issue IDs, severity, cause, fix and verification evidence. Store actual before/after logs and docs/evidence/stage-06/record.md and prompt.txt. Do not fabricate defects, results, timings or screenshots.

Retest all three complete career flows and the build. Summarize unresolved issues and release-blocking defects, with a proposed commit per meaningful fix. Do not claim readiness if a blocker remains.
```

### Evidence and gate

- Capture authentic issue reproduction, failing test, code diagnosis, fix diff, passing regression and final checks.
- If no defects are found, save exploratory verification results instead.
- **Gate:** All confirmed critical/high-impact release blockers resolved or explicitly blocked; regression tests pass; traceability updated.
- Suggested commit: `fix: resolve verified simulation and persistence regressions` (adjust to actual fixes)

---

## Stage 7 — Code review, security, accessibility and performance

**Model:** GPT-6.3 Astra | **Effort:** High  
**Purpose:** Independently review the integrated app with evidence-backed improvements.

### Paste into Codex

```text
Act as an independent senior reviewer for DayOne. Read AGENTS.md, architecture, ADRs, QA report and acceptance criteria. Inspect Git status and the entire integrated codebase. Review first, before editing; produce findings with severity, file/location, impact, reproduction/evidence and minimal remediation. Do not invent vulnerabilities or claim a formal security audit.

Review:
- correctness: branch/state invariants, events, scoring, feedback, repeat actions, persisted data and role-specific task validation;
- maintainability: duplicated behavior, module boundaries, schema contracts, naming, error handling and tests;
- security/privacy: unsafe HTML rendering, arbitrary code execution, untrusted scenario inputs, exposed secrets, dependency risks, storage abuse and permission boundaries; review relevant deployment config;
- accessibility/usability: semantic HTML, keyboard-only navigation, focus restoration, status announcements, alternative text, contrast, reduced motion, mobile responsiveness and clear report labels;
- performance: initial load/build output, unnecessarily heavy dependencies/rendering and realistic scenario size. Establish a reproducible baseline, then measure changes under comparable conditions using available tools. Do not promise improvements that were not measured.

Write docs/review-report.md with prioritized findings, evidence and proposed fixes. Then address verified critical/high issues and a small number of meaningful medium issues, maintaining feature behavior. Run targeted regression checks and full test/lint/typecheck/build after fixes. Where actual browser tooling is available, inspect desktop and mobile layouts; otherwise say that manual testing remains required. Run dependency/security checks supported by the stack and report limitations.

Create docs/evidence/stage-07/record.md, prompt.txt, review findings, real check outputs and before/after metrics or screenshots where measured. Update traceability, known limitations, README and relevant ADRs. Make sure no secret, private data, or misleading assessment claim appears in public artifacts.

Finish with findings fixed/deferred, verification results, residual risk and a release GO/NO-GO recommendation. Do not hide open blockers or expand scope.
```

### Evidence and gate

- Save review findings with file references, remediation diffs and relevant scan results.
- Save accessibility checks, desktop/mobile validation, actual performance measurements (or explicit unavailability).
- **Gate:** No unaddressed release blockers; verified core flows and build; findings and residual risks documented.
- Suggested commit: `refactor: harden simulation quality accessibility and performance`

---

## Stage 8 — Release, deployment and submission evidence

**Model:** GPT-6.2 Sol | **Effort:** Medium (Luna/Low for bounded formatting or documentation)  
**Purpose:** Submit a reproducible, verified web app and a credible Codex Evidence Pack.

### Paste into Codex

```text
Act as DayOne's release engineer for the Build with Codex hackathon. Read AGENTS.md, PRD, architecture, acceptance criteria, all evidence records, traceability, debugging and review reports. Inspect Git status and confirm Stage 7 readiness before releasing.

Run a clean reproducible installation where practical, final lint/type checks, unit/integration/end-to-end tests and production build. Verify the production build locally, including career selection, all three role simulations, one alternate outcome, resume/restart, completed report and comparison. Record commands, exit codes and actual results; never invent success.

Prepare deployment using the approved hosting approach. Create any required configuration and clear steps to deploy. Ask me to authorize external deployment, repository changes or credentials if required. Never place secrets in repo. If credentials or publishing access are unavailable, provide exact deployment/manual verification steps and mark live URL as PENDING, not verified. Verify a real deployed URL in a browser or HTTP check plus manual smoke testing when available; ensure direct navigation/refresh works, assets load, and no paid API is required for demo. If the event accepts runnable releases, prepare reproducible run instructions and a real release artifact where appropriate.

Polish README.md with project purpose, original features, screenshots (actual files only), architecture summary, chosen stack, quick start, run/test/build instructions, demo walkthrough, limitations, attribution/licensing and verified live URL or clearly pending status. Review public repository contents; ensure AGENTS.md, lockfile and CI config are present and no secrets/private data are committed. Do not publish or push without authorization.

Create docs/evidence/stage-08/record.md and prompt.txt. Assemble docs/evidence/INDEX.md as the Codex Evidence Pack, linked to all eight stages. Include:
- the submitted repo and live/release URL status;
- each stage's goal, actual model/effort (user-confirmed), rationale, capabilities actually used, decisions, evidence links, output and verified code commit SHA(s);
- acceptance-to-test traceability and verified check results;
- the clearest genuine architecture trade-off, debug example and review improvement;
- known gaps, model escalations/de-escalations and human interventions;
- mapping to all five hackathon judging criteria.
Use relative links and check them; flag missing screenshots, unknown model settings or unverified links for me to fill, rather than inventing them. Include only authentic evidence. Write docs/demo-script.md for a 2–3 minute demo: career problem, three roles, one interactive task and branching consequence, feedback/comparison, architecture/test proof and Codex lifecycle evidence.

Prepare release notes (v0.1.0 or appropriate version) and a final checklist. Report whether the repo is public, CI status, deployed URL or pending action, exact commit status and remaining limitations, using only verified facts. Suggest release/commit commands if not already authorized. Finish with the actions I need to perform manually before submission.
```

### Evidence and gate

- Save production build/check results, real live URL smoke test (or explicit pending status), demo screenshots/video if created, release link and evidence index.
- User reviews all public artifacts, confirms actual settings, and performs any required hosting/GitHub authorization.
- **Gate:** Public repository, AGENTS.md, genuine commit history, complete evidence pack and verified live URL/runnable release are ready for submission. Don't mark complete until the externally required items are confirmed.
- Suggested commit: `docs: finalize release and Codex evidence pack`

---

## 3. Suggested repository evidence structure

```text
DayOne/
├── AGENTS.md
├── README.md
├── .github/workflows/
├── [app/source/tests selected by Stage 2]
└── docs/
    ├── PRD.md
    ├── acceptance-criteria.md
    ├── scenario-design.md
    ├── roadmap.md
    ├── architecture.md
    ├── data-model.md
    ├── adr/
    ├── test-strategy.md
    ├── traceability.md
    ├── qa-issues.md
    ├── debugging-report.md
    ├── review-report.md
    ├── demo-script.md
    └── evidence/
        ├── INDEX.md
        ├── stage-01/
        ├── stage-02/
        ├── stage-03/
        ├── stage-04/
        ├── stage-05/
        ├── stage-06/
        ├── stage-07/
        └── stage-08/
```

Each stage directory contains record.md, prompt.txt and actual supporting artifacts. For screenshots, use numbered descriptions such as 01-model-and-effort.png, 02-session.png and 03-result.png only after they exist. Avoid redundant screenshots. Keep model settings evidence and result evidence distinct.

## 4. Submission scoring checklist

| Judging criterion | Weight | Evidence you should point judges to |
|---|---:|---|
| Lifecycle Coverage and Depth | 30 | All eight stage records, ADRs, criterion-to-test traceability, implementation and regression history |
| Codex Capability Use and Fit | 25 | Concrete session evidence of planning, reading repository files, editing, terminal execution, tests, debugging and reviewing |
| Model and Reasoning-Effort Discipline | 20 | Actual picker choices, rationale for low/medium/high, genuine escalation/de-escalation decisions |
| Working Result and Engineering Craft | 15 | Functional live app, accessible UI, three practical simulations, real tests, build and release checks |
| Problem Worth Solving and Originality | 10 | Clear problem, role-specific work interactions, original synthetic scenarios, explainable feedback and reusable simulation engine |

The weights reflect the criteria shared by the user, not a guarantee of scores or a substitute for the organizer's official rules.

### Before submitting

- [ ] Public GitHub URL verified and accessible.
- [ ] Meaningful, chronological commit history; no simulated or backdated commits.
- [ ] AGENTS.md accurately reflects project commands and constraints.
- [ ] README includes reproducible setup, demo and real live/release link.
- [ ] Three career simulations playable from start to finish.
- [ ] At least one alternative outcome per career, tested progress recovery and transparent reports.
- [ ] Actual test results and remaining limitations recorded.
- [ ] Evidence Pack INDEX.md links to all eight stages and genuine supporting files.
- [ ] Actual model and reasoning-effort selections user-confirmed throughout.
- [ ] No secrets, unconsented data or private/proprietary content in the public repo.
- [ ] Live URL or runnable release verified; CI and known issues reported honestly.
- [ ] Demo rehearsed in a fresh/incognito session with synthetic data, without depending on hidden credentials.

**Final strategy:** A small, polished set of realistic experiences supported by genuine evidence of disciplined engineering is more valuable than a long list of unfinished features.
