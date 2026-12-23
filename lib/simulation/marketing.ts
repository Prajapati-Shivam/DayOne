import { z } from "zod";
import type { Adapter } from "./engine";
import { evidence, workday } from "./workday";

export const packages = {
  senders: {
    label: "Local first-time senders",
    channel: "Search",
    spend: 120,
    signups: 12,
  },
  merchants: {
    label: "Small merchants",
    channel: "Newsletter",
    spend: 120,
    signups: 8,
  },
};
export const recommendations = {
  senders: packages.senders.label,
  merchants: packages.merchants.label,
};
export const pilotReasons = {
  cost: "Lower cost per signup and higher signup volume",
  merchants: "Higher cost per signup with fewer signups",
  assumption: "Expected demand without using pilot data",
};
export const measures = {
  efficiency: "Measure cost per signup for the chosen audience",
  compare: "Compare cost per signup and signup volume across audiences",
  reach: "Track impressions only",
};
const credits = z.enum(["0", "150", "300"]).transform(Number);
const allocation = {
  senders: credits,
  merchants: credits,
  sendersChannel: z.enum(["search", "newsletter"]),
  merchantsChannel: z.enum(["search", "newsletter"]),
};
const budgetSchema = z.strictObject(allocation);
const outlay = (senders: number, merchants: number) => [
  ...(senders
    ? [
        `${packages.senders.label} via ${packages.senders.channel}: ${senders} credits`,
      ]
    : []),
  ...(merchants
    ? [
        `${packages.merchants.label} via ${packages.merchants.channel}: ${merchants} credits`,
      ]
    : []),
];
function eligible(plan: z.infer<typeof budgetSchema>) {
  return (
    (!plan.senders || plan.sendersChannel === "search") &&
    (!plan.merchants || plan.merchantsChannel === "newsletter")
  );
}
const initial: Adapter = (input) => {
  const parsed = budgetSchema.safeParse(input);
  if (!parsed.success)
    return "Choose a channel and a supported package size for each allocation.";
  const plan = parsed.data;
  const total = plan.senders + plan.merchants;
  if (!total || total > 600)
    return "Select a package within the 600-credit budget.";
  if (!eligible(plan))
    return "Local senders must use Search and small merchants must use Newsletter.";
  return {
    values: [
      ...outlay(plan.senders, plan.merchants),
      `${600 - total} credits remaining`,
    ],
    checks: [
      evidence(true, "Both audience allocations use eligible channels.", ""),
      evidence(true, "The selected packages fit the budget.", ""),
    ],
  };
};
const cost = z
  .string()
  .trim()
  .regex(/^\d+(?:\.\d+)?$/)
  .transform(Number)
  .pipe(z.number().min(0).max(600));
const pilotSchema = z.strictObject({
  sendersCost: cost,
  merchantsCost: cost,
  recommendation: z.enum(["senders", "merchants"]),
  reason: z.enum(["cost", "merchants", "assumption"]),
});
const pilot: Adapter = (input) => {
  const parsed = pilotSchema.safeParse(input);
  if (!parsed.success)
    return "Enter both costs per signup and choose a recommendation and rationale.";
  const { sendersCost, merchantsCost, recommendation, reason } = parsed.data;
  const expectedSenders = packages.senders.spend / packages.senders.signups;
  const expectedMerchants =
    packages.merchants.spend / packages.merchants.signups;
  return {
    values: [
      `Senders: ${sendersCost} credits per signup (pilot: ${expectedSenders})`,
      `Merchants: ${merchantsCost} credits per signup (pilot: ${expectedMerchants})`,
      `Recommendation: ${recommendations[recommendation]}`,
      pilotReasons[reason],
    ],
    checks: [
      evidence(
        sendersCost === expectedSenders && merchantsCost === expectedMerchants,
        "Both costs match pilot spend divided by signups.",
        "Divide the 120-credit spend by each audience’s signup count.",
      ),
      evidence(
        recommendation === "senders" && reason === "cost",
        "Your recommendation links to both cost efficiency and observed volume.",
        "Compare the cost and signup volume before recommending a package.",
      ),
    ],
  };
};
const launchSchema = z.strictObject({
  ...allocation,
  choice: z.enum(["focused", "split"]),
  measure: z.enum(["efficiency", "compare", "reach"]),
});
const launch: Adapter = (input) => {
  const parsed = launchSchema.safeParse(input);
  if (!parsed.success)
    return "Choose a launch response, allocation, and next measurement.";
  const plan = parsed.data;
  if (!eligible(plan))
    return "Use the eligible audience and channel combinations.";
  const split = plan.senders === 150 && plan.merchants === 150;
  if (
    plan.senders + plan.merchants !== 300 ||
    split !== (plan.choice === "split")
  )
    return "Fund one full 300-credit package for a focused launch or two 150-credit packages for a split launch.";
  return {
    choice: plan.choice,
    values: [...outlay(plan.senders, plan.merchants), measures[plan.measure]],
    checks: [
      evidence(
        true,
        "Your revised allocation fits the reduced budget and chosen launch scope.",
        "",
      ),
      evidence(
        plan.measure === (split ? "compare" : "efficiency"),
        "The measurement fits the launch plan.",
        "Choose an acquisition measure suited to the audience allocation.",
      ),
    ],
  };
};
export const marketing = workday(
  {
    id: "campaign-launch",
    role: "Digital Marketer",
    brief: {
      title: "First-time customer campaign",
      text: "Build a launch plan to acquire first-time customers within 600 fictional campaign credits.",
    },
    tasks: [
      {
        id: "budget",
        title: "Allocate the campaign budget",
        text: "Choose eligible audience and channel combinations and allocate full or half packages.",
        time: "10:00",
        tool: "marketingBudget",
        criterion: "Plan an eligible launch",
      },
      {
        id: "pilot",
        title: "Analyze the pilot results",
        text: "Calculate cost per signup and recommend a launch package using the pilot evidence.",
        time: "13:00",
        tool: "marketingPilot",
        criterion: "Analyze pilot performance",
      },
    ],
    event: {
      id: "finance",
      title: "Launch budget reduced",
      text: "Allocate 300 credits and decide what to measure.",
      time: "14:30",
      tool: "marketingDecision",
      criterion: "Adapt to the budget cut",
      message:
        "Finance reduced the launch budget from 600 to 300 credits. Focus on one audience or fund two smaller packages.",
      endings: [
        {
          id: "focused",
          label: "Focus on one audience",
          title: "Focused launch approved",
          text: "One audience receives the full launch budget. The accepted decision records the audience and the measurement plan.",
        },
        {
          id: "split",
          label: "Split across two audiences",
          title: "Split launch approved",
          text: "Both audiences receive a smaller launch. The handoff schedules a comparison with less volume per audience.",
        },
      ],
    },
  },
  {
    marketingBudget: initial,
    marketingPilot: pilot,
    marketingDecision: launch,
  },
);
