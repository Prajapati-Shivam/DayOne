# DayOne product requirements

## Problem and audience

People can read job descriptions and watch career videos without finding out whether they enjoy the decisions and constraints that shape the work. DayOne gives students choosing a direction, recent graduates comparing early-career roles, and career switchers considering a move a short, hands-on way to explore those differences.

| When I am… | I want to… | So I can… |
| --- | --- | --- |
| Considering a role for the first time | Try a small piece of its everyday work with enough context to begin | Decide what I want to learn more about |
| Unsure how I would respond under pressure | See what changes after a plausible workplace decision | Recognize a trade-off before I encounter it on the job |
| Comparing several roles | Revisit what I did and how I felt | Explain which kinds of work I want to explore next |

## MVP experience

1. Explore Software Developer, UI/UX Designer, Product Manager, Data Analyst, Digital Marketer, and Architect. Each career card names typical responsibilities, describes the activity, and estimates its duration. The planning estimate is 12–18 minutes per role.
2. Start a standard scenario or use a clearly signposted seeded demo. The demo starts the Software Developer day with the same synthetic content and event sequence available to a standard run. A short walkthrough guides reviewers from the first task to a finished report.
3. Open a role-specific workplace with an inbox, task board, timeline, reference documents, and practical tools. In each role, complete two work artifacts, receive an unexpected workplace event, make a consequential decision, and finish the day's handoff. Completed work, the current activity, and outstanding prerequisites stay visible.
4. Leave and resume from the last accepted action on the same browser. Restart a career after confirmation. Preserve completed reports and in-progress work in other careers.
5. Review an ending and rubric that cite submitted work and explain each level. Optionally record enjoyment and confidence separately on a 1–5 scale. Compare two or more completed reports side by side, including repeat runs of a role. Show skipped ratings explicitly and explain that the results describe a practice session.

The [scenario outlines](scenario-design.md) define the work and outcomes. The [acceptance criteria](acceptance-criteria.md) define what it takes to ship.

| Profession | First work artifact | Second work artifact | Unexpected event |
| --- | --- | --- | --- |
| Software Developer | Review and repair a shipping-rule change | Complete a small feature and its regression checks | A partner requirement changes the release scope |
| UI/UX Designer | Review a brief and flag usability problems | Assemble a wireframe from supplied components | A client asks to prioritize a support link |
| Product Manager | Prioritize a backlog within six team points | Prepare a release plan and stakeholder update | Support requests a delivery-window update |
| Data Analyst | Clean a delivery dataset and compute regional rates | Create a chart and present a finding | An East delivery outcome is corrected to pending |
| Digital Marketer | Select audiences, channels, and a campaign budget | Analyze pilot campaign results | Finance cuts the launch budget |
| Architect | Build a concept floor plan in a constrained grid | Compare and explain two layout alternatives | A client requests a larger waiting area |

## Scope boundaries

- MVP content covers six original, beginner-friendly days in one fictional organization. Shared mechanics include prerequisites, deterministic events, branching, progress, saved sessions, and explainable reporting. Each profession has one small fixture, a bounded task tool, and two possible endings.
- Core access requires only a supported web browser. Accounts, cross-device sync, multiplayer, and validated aptitude or hiring assessments are outside MVP scope. The experience offers no credential or recommendation about suitability for a role.
- Stretch scope includes a visual scenario builder, extra careers, optional AI conversations, and shareable reports. All four wait until the MVP gates pass.
- Design uses supplied components, architecture uses a conceptual grid, analytics uses preset chart types and synthetic data, and marketing uses simulated campaign results. Full design editors, CAD, external data imports, ad platform integrations, and code execution are outside the MVP.
- Stage 2 will select the stack, hosting, storage implementation, and validation approach.

## Assumptions and targets

The project has no documented user research or measured baseline at discovery. The audience, duration, success thresholds, and resemblance to everyday work are hypotheses to check with reviewers.

| Target | How to check |
| --- | --- |
| A first-time player can finish a role in 12–18 minutes | Time an unassisted session from career start to report and record interruptions separately |
| At least 4 of 5 first-time pilot participants can finish a chosen role without facilitator help | Observe task completion during a small formative pilot and report numerator, denominator, and careers selected |
| At least 4 of 5 pilot participants can name one role-specific trade-off after finishing | Ask participants to describe one consequence in their own words |
| Keyboard-only play works through every required activity and report | Walk each full path with keyboard only and check semantics, focus, status announcements, contrast, and reduced motion against the applicable WCAG 2.2 AA criteria |
| The career hub becomes usable within 3 seconds on the agreed mobile release profile | Define device, network, browser, and cold-load procedure in Stage 2. Measure the production build and report the profile and result |

Use voluntary observation for pilot measurement. The core demo does not need tracking or personal details.

## Risks

| Risk | Mitigation |
| --- | --- |
| Tasks feel like a questionnaire | Require players to produce work artifacts using code review, backlog planning, or data analysis tools. Ask reviewers to identify where an action changed the outcome. |
| Six task tools exceed solo-developer time | Build a complete developer slice first. Reuse the workplace and engine, use accessible preset controls, and keep each role to two practical tasks plus one event decision. |
| Reports imply an aptitude judgment | Cite observable actions, give role-specific feedback, separate reflection from scoring, and omit cross-role rankings. |
| A saved session cannot resume | Explain recovery, isolate invalid records where feasible, and let players restart without losing other readable work. |
| Specialized tasks lock out beginners | Supply short in-context instructions, reference documents, accessible controls, and actionable validation messages. |
