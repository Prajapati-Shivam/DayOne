# DayOne roadmap

| Priority | Stage | Depends on | Exit condition |
| --- | --- | --- | --- |
| P0 | 1. Discovery | Playbook, workspace inspection, and revised profession list | Requirements, unique acceptance IDs, six scenario outlines, MVP cutline, and discovery evidence are ready for review |
| P0 | 2. Architecture | Discovery gate and scope review | Stack and storage selected, engine and scoring invariants documented, test approach and implementation order mapped to acceptance IDs |
| P0 | 3. Foundation | Architecture gate | Minimal app can install, run, test and build using documented commands and CI configuration |
| P0 | 4A. Developer vertical slice | Foundation gate | Playable career selection through report, including alternate outcome and reload recovery |
| P0 | 4B. Planning and analysis roles | Developer vertical slice | Product Manager, Data Analyst, and Digital Marketer play end to end using shared allocation, table, and feedback patterns where appropriate |
| P0 | 4C. Design roles | Developer vertical slice | UI/UX Designer and Architect play end to end through bounded, keyboard-accessible layout controls |
| P0 | 4D. Complete core UX | Six playable roles | Workplace, seeded demo, restart, report comparison and accessible layouts work end to end |
| P0 | 5. Testing | Core implementation gate | Acceptance IDs traced to automated or manual checks with real results, plus a reproducible issue list if needed |
| P0 | 6. Debugging | Testing gate | Confirmed release blockers fixed and covered by regression checks, or explicitly blocked |
| P0 | 7. Review and hardening | Debugging gate | Findings and residual risks documented, with accessible core flows and verified build checks |
| P0 | 8. Release | Review gate and publishing authorization where required | Public repository, verified live demo or runnable release, and authentic evidence pack |
| P1 | Post-MVP expansion | All core acceptance criteria and release gates pass | Consider scenario authoring, additional careers, optional AI conversations, and report sharing |

Keep two practical tasks, one unexpected event, two distinct outcomes, and one handoff per role. If time is tight, reduce fixture size, optional narrative, and decorative polish. Preserve all six roles, the shared simulation engine, accessible controls, save/resume/restart, feedback and comparison, and a reproducible demo. A missing core feature remains a documented release gap.

The largest schedule risk is building six full-featured tools. Complete and verify the developer slice first. Use fixed fixtures and preset controls so each subsequent tool supports the decisions its scenario needs. Resolve persistence before adding role content and verify keyboard and mobile behavior as each new tool lands. Keep publishing and the runnable release path visible throughout the project so the demo does not depend on late hosting access.
