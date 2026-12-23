# Scenario design

All roles take place at Harbor Parcel, a fictional neighborhood delivery service. Code, cases, people, messages, and data are synthetic. Simulated times are timeline labels. Players can pause and work at their own pace.

## Shared structure

The 09:00 inbox brief opens the first task. The first accepted work artifact unlocks the second task, and the second accepted artifact triggers one role-specific event. Submitting the event decision delivers a branch-specific reply and opens the 16:30 handoff. The player acknowledges the handoff to complete the day and open the report. Every event decision has two valid options with distinct consequences. A repeated submission cannot duplicate an event, rubric entry, or report.

Reject input that violates a task's required format or constraints with a specific correction, preserving the editable draft and current progress. A supported but weaker work choice can advance and receive feedback that explains the gap. The rubric publishes the criteria and uses three levels for each. Award 0 for missing or contradicted evidence, 1 for incomplete evidence, and 2 for evidence that meets the named condition. For criteria with two checks, one matched check earns 1 and both earn 2. Reports cite the matching artifacts and give a next step when a condition is missed. All core criteria are reachable on both branches. Enjoyment and confidence sit outside this rubric.

## Software Developer

| Simulated time | Work and consequence |
| --- | --- |
| 09:00 | Read the support escalation and rules in the inbox. The free-shipping cutoff is 5,000 cents, inclusive. Review a trusted snippet that currently uses `subtotalCents > 5000`. |
| 10:00 | In the code review tool, identify the faulty line and propose a replacement from supported expressions, including `subtotalCents >= 5000`. Review expected behavior side by side with the original for three supplied orders. |
| 12:30 | Complete a small checkout feature by wiring an eligibility message to the shipping rule with a supplied code change. Add regression cases for the exact cutoff and at least one neighboring value. The preview checks the proposed message behavior and validates the assertions against the business rule. |
| 14:00 | Release operations reports that the shipping service also receives partner orders with different rules. Choose a limited rollout to first-party checkout or keep the fix in staging until the partner contract is confirmed. |
| 16:30 | **Limited rollout:** First-party orders receive the fix today. The reply assigns partner traffic to a follow-up and asks for a rollback signal. **Staging hold:** No orders change today. The reply keeps the support escalation open and lists partner verification as the next release step. |

Reference documents include the shipping policy and release checklist. Example cases are 4,999 cents (paid), 5,000 cents (free), and 5,001 cents (free). Evaluate supported repairs against the fixed examples. The simulation does not need to run submitted code.

### Seeded demo path

1. Select the demo from the career hub and open the shipping escalation.
2. Flag the comparison and submit `subtotalCents >= 5000`. Check the before-and-after result for the exact cutoff.
3. Select the change that shows the free-shipping message only when the shipping rule returns eligible. Record all three regression cases using the policy outcomes above.
4. Choose the limited rollout. Set boundary-order errors as the rollback signal and assign partner verification to release operations.
5. Acknowledge the first-party release handoff. The report should cite each submitted artifact and award level 2 on all three criteria. Reflection ratings can be skipped.

| Rubric criterion | Evidence for level 2 |
| --- | --- |
| Diagnose the boundary defect | Identify the line changing eligibility and choose a repair consistent with all three cases |
| Complete and verify the checkout feature | Use the shipping rule to control the message and assert the correct cutoff outcome plus at least one correct neighboring outcome |
| Communicate rollout risk | Include a branch-relevant safeguard and a clear follow-up owner in the release decision |

## UI/UX Designer

| Simulated time | Work and consequence |
| --- | --- |
| 09:00 | Read the brief for a mobile parcel-tracking screen. Customers should be able to see shipment status and find a recovery action. The brief includes two synthetic usability observations. |
| 10:00 | Review the current screen. Flag where a color-only status and a support link hidden below generic help text caused confusion. Pair each finding with the relevant observation and user impact. |
| 13:00 | Assemble a wireframe using labeled slots and supplied components. Include a readable status, a tracking action, and a support entry. Preview the mobile order and submit a short rationale. |
| 14:30 | The client asks for more prominent support. Choose to promote the support entry beneath the status or make it the primary action. Preview the revised hierarchy and record which action becomes less prominent. |
| 16:30 | **Secondary support:** Tracking keeps the primary action and support appears beside the status information. **Primary support:** Help becomes the primary action and tracking moves to the secondary slot. The handoff names the question to verify in a follow-up usability test. |

| Rubric criterion | Evidence for level 2 |
| --- | --- |
| Diagnose usability problems | Identify both observed problems and tie them to the supplied observations |
| Translate the brief into a wireframe | Include readable status and retain both tracking and support actions in a coherent hierarchy |
| Respond to client feedback | Apply the chosen hierarchy and name a follow-up test that addresses its trade-off |

## Product Manager

| Simulated time | Work and consequence |
| --- | --- |
| 09:00 | Read the release brief. The goal is to reduce failed deliveries without exceeding six team points. Inspect the backlog, customer evidence, and dependency notes. |
| 10:30 | Allocate the six points in the backlog tool. View remaining capacity and any missing dependency as the plan changes. The player must select at least one item to submit. |
| 13:00 | Draft the release plan and stakeholder update from the selected backlog. Name what ships this cycle, select an outcome and success signal, and explain a deferred item. |
| 14:30 | Support reports a recurring delivery window confusion that could be addressed with a two-point help update. Choose to keep the original plan with an interim support response or revise the plan to include the help update while remaining within six points and preserving dependencies. |
| 16:30 | **Keep plan:** The original work remains scheduled. Support uses a temporary reply and the help update goes on the next review agenda. **Revise plan:** The help update ships in this cycle. Any displaced work and remaining customer impact are named. If capacity already existed, the handoff shows the added scope and reduced capacity buffer. |

| Backlog item | Cost | Dependency or benefit |
| --- | ---: | --- |
| Address normalization | 2 | Supports address validation |
| Address validation | 3 | Requires normalization. Directly addresses failed deliveries from invalid addresses. |
| Delivery status copy | 1 | Clarifies order status |
| Operations export | 3 | Reduces manual reporting |
| Delivery window help | 2 | Available after the support escalation |

A feasible initial plan uses normalization, validation, and status copy for six points. A feasible revision uses normalization, status copy, and delivery window help for five points, deferring validation. A player who revises must show the actual revised scope in the handoff. A plan that leaves enough room for help can add it without removing work.

| Rubric criterion | Evidence for level 2 |
| --- | --- |
| Plan within constraints | Submit a feasible initial plan and include work directly addressing the stated failed-delivery goal |
| Explain prioritization | Name a signal tied to the selected outcome and give a rationale linked to the impact or capacity of a genuinely deferred item |
| Handle new information | Explain why the branch fits the support escalation and record a branch-relevant owner or follow-up |

## Data Analyst

| Simulated time | Work and consequence |
| --- | --- |
| 09:00 | Read the operations request. Compare the late-delivery rate for East and West on the same synthetic day. The data dictionary defines late rate as late deliveries divided by known delivery outcomes. |
| 10:00 | Clean the table by removing a duplicate East late-delivery record and normalizing a West region label containing extra whitespace. Filter the cleaned table and submit both base rates and their counts. |
| 13:00 | Build a two-region visualization by choosing a preset view and metric. Present a short finding that compares the rates and identifies the limited time window or small samples as a caveat. |
| 14:30 | A courier flags an East record previously treated as on time. Its outcome is now pending. Choose to publish a provisional brief using the corrected known outcomes or hold publication for the late record and send a status update. Both options require reviewing the updated denominator. |
| 16:30 | **Provisional brief:** Operations sees the known-outcome rate and a pending-data note. The brief carries an explicit refresh action. **Hold publication:** No rate appears in the distribution. Operations receives the verification owner and the condition for releasing the report. |

| Region | Initial delivery records | Updated delivery records |
| --- | --- | --- |
| East | 2 late, 3 on time | 2 late, 2 on time, 1 pending |
| West | 1 late, 4 on time | 1 late, 4 on time |

The table shows counts after cleaning. East starts at 2/5 (40%) and changes to 2/4 (50% of known outcomes). West stays at 1/5 (20%). A two-bar chart with a shared percentage scale supports comparison and has a text equivalent. An empty filter shows an unavailable rate and a clear way to reset the filter.

| Rubric criterion | Evidence for level 2 |
| --- | --- |
| Clean and compute the two rates | Apply the two cleaning rules and submit the correct late count, known count, and rate for each initial region |
| Support the finding | Use a regional rate comparison and state the supported conclusion with a sample limitation |
| Address data quality | Identify the corrected East denominator and communicate a pending-data caveat or a verification plan appropriate to the chosen branch |

## Digital Marketer

| Simulated time | Work and consequence |
| --- | --- |
| 09:00 | Read a brief to acquire first-time parcel customers. Review eligibility, permitted audience and channel combinations, and the 600-credit limit. |
| 10:00 | Plan the launch by choosing audiences and allocating budget to campaign packages. Preview the selected combinations and remaining budget before submitting. |
| 13:00 | Review synthetic pilot results, calculate cost per signup, and recommend a package for the launch. Cite cost efficiency and observed signup volume. |
| 14:30 | Finance reduces the launch budget to 300 credits. Choose to focus the full budget on one eligible package or keep two audiences with one half-size package each. Update the allocation and explain how the next results would be evaluated. |
| 16:30 | **Focused launch:** One audience gets the full launch allocation and all results come from that audience. **Split launch:** Both audiences get a smaller launch and the handoff schedules a comparison with less volume per audience. |

| Eligible package | Full package cost | Pilot spend | Pilot signups | Cost per signup |
| --- | ---: | ---: | ---: | ---: |
| Local first-time senders via search | 300 credits | 120 credits | 12 | 10 credits |
| Small merchants via newsletter | 300 credits | 120 credits | 8 | 15 credits |

Each package also has a 150-credit half-size option. Pilot results are observations for the exercise. The handoff shows planned allocations and what to measure next.

| Rubric criterion | Evidence for level 2 |
| --- | --- |
| Plan an eligible launch | Use permitted audience and channel combinations and stay within the initial budget |
| Analyze pilot performance | Compute both costs per signup and ground the recommendation in the pilot results |
| Adapt to the budget cut | Submit a feasible revised allocation and identify a useful launch measurement or comparison |

## Architect

| Simulated time | Work and consequence |
| --- | --- |
| 09:00 | Read the client brief for a parcel pickup kiosk with a waiting area, reception desk, and storage. The concept uses a six-column by four-row grid. |
| 10:00 | Place supplied zones by choosing grid coordinates and orientations. Waiting uses a 2×2 block, reception and storage each use 2×1 blocks, and the first row and column are reserved for circulation. Waiting and reception need an edge next to the reserved area. |
| 13:00 | Compare the submitted plan with two supplied alternatives that exchange reception and storage positions. Identify which places reception nearer the entrance at row 1, column 1 and describe the effect on the waiting-to-desk route. |
| 14:30 | The client asks for more indoor waiting space. Choose to revise waiting to a 3×2 zone within the same footprint or retain the smaller zone and propose appointment pickup to limit simultaneous demand. |
| 16:30 | **Expand:** The concept gains two waiting cells, leaving fewer unassigned cells for later changes. **Retain:** The concept retains its original capacity and the handoff records the appointment assumption for client review. |

A feasible starter places waiting at rows 2–3, columns 2–3, reception at row 4, columns 2–3, and storage at row 2, columns 5–6. Waiting can expand through column 4 on rows 2–3. The alternatives keep waiting fixed and swap reception and storage between the west and north circulation strips. Count moves from the entrance along the reserved strip, plus the step into reception. West reception is four moves from the entrance and beside the waiting area. North reception is five moves away and separated from waiting by a grid column. All output is conceptual spatial practice.

| Rubric criterion | Evidence for level 2 |
| --- | --- |
| Translate the client brief | Include all required zones and honor the placement and circulation constraints |
| Evaluate alternatives | Compare reception access and describe a concrete change to the waiting-to-desk route |
| Respond to the capacity request | Deliver a valid expanded plan or an appointment proposal and explain the trade-off |
