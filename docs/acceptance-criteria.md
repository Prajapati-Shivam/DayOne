# MVP acceptance criteria

Use synthetic fixtures. Complete one standard path and one alternate path for each role. Verify the checkpoints shown in [scenario design](scenario-design.md).

## Discovery and workplace

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-01 | A first-time visitor opens the career hub | They review the choices | Software Developer, UI/UX Designer, Product Manager, Data Analyst, Digital Marketer, and Architect are available with descriptions, responsibilities, and estimated durations |
| AC-02 | A visitor has no account or AI credentials | They choose a career and start it | The 09:00 role brief opens in the selected workplace without a sign-in, payment, or AI setup requirement |
| AC-03 | A role has started | The player opens its inbox, task board, timeline, documents, and practical work tool | Each surface shows role-relevant content and the current task can be reached from the workplace |
| AC-04 | An earlier task is incomplete | The player attempts a later task | The later task remains locked, the prerequisite is named, and progress stays at the earlier task |
| AC-05 | A player submits a valid first work artifact | It is accepted | The task board and timeline mark it complete, retain its result, and unlock the second practical task |
| AC-06 | A player has submitted both work artifacts | The second submission is accepted | The unexpected role-specific event appears once at its intended timeline milestone. Two available responses and their trade-offs are visible |
| AC-07 | Two runs use the same career, scenario version, seed, and valid action sequence | They are played to the same point | The same event, progress, branch, and rubric outcomes appear |
| AC-08 | An action has already been accepted, or the day has ended | The action is repeated | Progress, event count, rubric evidence, and report count remain unchanged |
| AC-09 | A first-time reviewer selects the seeded demo | They follow the walkthrough to the end | The Developer day reproduces the documented inputs and decision outcome and opens a report |

## Software Developer

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-10 | The shipping rule is free at 5,000 cents and above | The player flags the comparison and submits the inclusive repair | The review shows that the original fails for 5,000 and that the proposed repair produces paid, free, and free for 4,999, 5,000, and 5,001 |
| AC-11 | The checkout message task is open | The player selects a supplied feature change that uses the shipping rule and submits the cutoff and a neighboring case | Preview shows no eligibility message for 4,999 cents and a message for 5,000 cents. Assertions are compared with the policy, and a missing cutoff leaves the task unsubmitted with a correction |
| AC-12 | The partner-order event is active in two equivalent runs | One opts for limited rollout and the other holds in staging | The first handoff describes a first-party release and partner follow-up. The second keeps the support escalation open and identifies verification before release |

## Product Manager

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-13 | The six-point backlog is open | The player selects normalization, validation, and status copy and submits | The tool accepts the six-point plan, displays zero remaining, and retains the chosen items |
| AC-14 | The backlog is open | The player submits an empty plan, a plan over six points, or validation without normalization | The tool explains the applicable constraint, preserves the draft, and leaves the task incomplete |
| AC-15 | A feasible plan has been accepted | The player submits release scope, an outcome, success signal, deferred item, and rationale | The release plan and stakeholder update record these selections, and the report explains whether the signal and rationale support the plan |
| AC-16 | The delivery window event occurs after a full initial plan | One run keeps the plan and the other revises to include help within budget | The keep branch retains the original scope with an interim support response. The revise branch shows updated scope, displaced work, and remaining capacity. An invalid revision leaves the event undecided |

## Data Analyst

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-17 | The delivery data contains a duplicate East record and a West label with extra whitespace | The player deduplicates, normalizes the label, and submits the regional counts and rates | Cleaned East shows 2/5 and 40%. Cleaned West shows 1/5 and 20%. The report evaluates the submitted counts and rates against those values |
| AC-18 | The data table is open | The player applies a filter with no matching rows, then attempts to submit a missing or out-of-range rate | The table shows an unavailable aggregate and a reset control. The invalid submission provides a correction and preserves progress |
| AC-19 | Both initial rates have been submitted | The player builds a regional late-rate comparison chart and submits a finding and caveat | The chart and its text equivalent show 40% and 20% on the same basis. The rubric explains whether the evidence supports the conclusion and why the caveat matters |
| AC-20 | The East delivery outcome is marked pending | One run publishes a provisional brief and the other holds publication | Both decision views show East at 2/4 known outcomes and 50%. The published brief includes the caveat and refresh action. The hold sends a verification update and keeps the rate out of the distributed brief |

## Persistence, reports, and comparison

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-21 | A career has two accepted artifacts and an unresolved event | The player reloads and resumes in the same supported browser | The accepted results, active event, and available choices are restored without creating a second event |
| AC-22 | A career is in progress with other readable saved work present | The player cancels restart, then confirms it | Cancel preserves progress. Confirm starts the selected career at 09:00 and preserves other careers' progress and readable completed reports |
| AC-23 | A saved session is corrupt or from an unsupported schema version | The player tries to resume it | The app shows a recovery action. A fresh run is possible and unrelated readable records remain available |
| AC-24 | Two tasks and a decision are complete on either branch | The player reviews and acknowledges the handoff | The timeline reaches its final point and the report shows the matching ending and completed artifacts |
| AC-25 | A completed run includes a supported weaker answer | The player reads its report | Each rubric level is within 0–2 and includes evidence and an explanation. The weaker answer surfaces an actionable improvement. The report explains that rubric results describe this simulation |
| AC-26 | A completed report is open | The player records or skips each optional reflection and reloads | Enjoyment and confidence each accept only 1–5 when set, are restored if saved, and leave rubric levels unchanged. A skipped value has an explicit label |
| AC-27 | The player has zero or one completed report, then finishes a second run | They open comparison before and after the second completion | The initial state explains how to enable comparison. With two complete reports, the view shows roles, endings, rubric evidence, and reflections side by side, including repeat runs, with no ranking or aptitude claim |
| AC-28 | Browser storage is unavailable during a save | The player submits accepted work | The current session remains playable and the app warns that progress may not survive a reload |

## Accessibility and release

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-29 | A player uses only a keyboard | They navigate from career selection through each role, including assigning wireframe slots and placing floor-plan zones, and open a report | All required controls work without a drag gesture, focus is visible and logical, dialogs return focus appropriately, and the player can leave each component |
| AC-30 | A player uses assistive technology or a reduced-motion preference | They submit invalid work, unlock a task, and open a report | Controls have accessible names, relevant errors and progress changes are announced or receive appropriate focus, essential information uses more than color alone, and nonessential motion respects the preference |
| AC-31 | The app is opened at 320 CSS pixels and on a desktop viewport | The player navigates the workplace, edits a task, and opens comparison | Required controls, focus indicators, and report content remain usable. The page reflows without page-wide horizontal scrolling. Tables that need two dimensions provide their own usable scroll region |
| AC-32 | The release candidate is built from the documented setup | A reviewer opens the production build in a fresh browser and follows the walkthrough | Assets load, all careers start and finish, an alternate outcome is reachable, a reload resumes progress, restart and comparison work, and the demo needs no paid service |
| AC-33 | The agreed mobile release profile and a cold-load production build are available | The reviewer measures time from navigation until career selection is usable | The measured time meets the 3-second target and the profile and result are recorded |

## UI/UX Designer

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-34 | The design brief and observations are open | The player submits the two observed usability problems and their impact | The artifact retains the selected screen elements and observation links, and the rubric evaluates the color-only status and hard-to-find support action |
| AC-35 | The wireframe task is unlocked | The player arranges a readable status, tracking action, and support entry | The preview reflects their order. A missing required component is identified before the task can advance |
| AC-36 | The client feedback event is active | One run makes support primary and the other places it by the status as a secondary action | Each preview and handoff shows the corresponding hierarchy and retains the stated follow-up test |

## Digital Marketer

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-37 | The campaign budget is 600 credits | The player submits the two eligible 300-credit packages, then exercises an over-budget or incompatible selection on another run | The valid allocation is retained with zero remaining. Invalid allocations preserve the draft and show which rule was breached |
| AC-38 | Two pilot packages spent 120 credits each and gained 12 and 8 signups respectively | The player submits both costs per signup and a recommendation | The report evaluates the submitted costs against 10 and 15 credits per signup and checks whether the recommendation cites observed evidence |
| AC-39 | Finance reduces the budget to 300 credits | One run selects a full package and another selects two half packages | The handoffs show one audience at 300 credits or two at 150 each and retain the proposed launch measurement |

## Architect

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-40 | The client brief and concept grid are open | The player places the three required zones using coordinates and orientation | A feasible plan is saved. An overlapping, out-of-bounds, circulation-blocking, or inaccessible placement gets a specific correction |
| AC-41 | The two comparison templates are available | The player compares their reception access and waiting-to-desk routes | Both layouts and the comparison are retained. The rubric checks west reception at four moves and north reception at five, plus the effect on the waiting route |
| AC-42 | The waiting-space request arrives | One run expands the zone to 3×2 and another retains 2×2 with appointment pickup | The first handoff shows a feasible six-cell waiting zone. The second shows four waiting cells and the operational assumption |
