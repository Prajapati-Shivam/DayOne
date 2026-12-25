# DayOne demo · 2–3 minutes

Use a fresh browser profile at the site root. Keep the [comparison screenshot](evidence/stage-07/comparison.png) and [evidence index](evidence/INDEX.md) open in separate tabs for the last minute. The guided run below uses only synthetic data.

## 0:00–0:30 · Choose a career

“A job description can tell you what a developer does. How do you know if you enjoy making the decisions? DayOne gives you a short working day at Harbor Parcel.”

Select **Find your first day**. Point to the Designer’s mobile wireframe, the Product Manager’s six-point plan and the Developer’s shipping rule. Open **Open guided Developer demo**, then **Start workday**. Show the inbox and expand **Reference documents** to find the shipping policy.

## 0:30–1:25 · Fix the cutoff

Select **Open assignment**. Point to the 5000¢ row. “The order qualifies at exactly 5000 cents. The original rule charges for shipping at that amount.”

Choose **Eligibility comparison** under **Line to flag** and `subtotalCents >= 5000` under **Proposed repair**. Show the change from Paid to Free at the boundary. Select **Submit work**. Keep the shipping rule and set expected shipping for 4999, 5000 and 5001 cents to **Paid**, **Free**, **Free**. Submit again.

## 1:25–2:05 · Make the release decision

At **Partner traffic update**, refresh the page to show the saved checkpoint. “Partner orders have a different contract. We can limit the release today or hold it in staging.”

Choose **Limit rollout to first-party checkout**, **Roll back on boundary-order errors**, and **Release operations**. Select **Submit release decision**, then **Acknowledge handoff**. Point out the first-party rollout and a check that cites the boundary test. Rate enjoyment and save the reflection.

## 2:05–2:45 · Compare and show how it was built

Open **Compare reports**. Explain that the first report is ready. Switch to the labeled screenshot of a separate two-run test to show the staging hold beside the rollout. “This lets me compare what I did and how I felt. I can repeat the same career or try another one.”

Open the evidence index. Show the [storage decision](adr/003-local-progress.md), the [contrast regression](evidence/stage-06/record.md) and the [release results](evidence/stage-08/record.md). “The six workdays share one progression engine. A browser transaction saves each finished report. The release tests exercised both endings for every profession.”
