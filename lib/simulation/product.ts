import { z } from "zod";
import type { Adapter, Payload } from "./engine";
import { evidence, workday } from "./workday";

export const backlog = {
  normalization: { label: "Address normalization", cost: 2 },
  validation: { label: "Address validation", cost: 3 },
  copy: { label: "Delivery status copy", cost: 1 },
  export: { label: "Operations export", cost: 3 },
  help: { label: "Delivery window help", cost: 2 },
};
export const capacity = 6;
const item = z.enum(["normalization", "validation", "copy", "export", "help"]);
export type BacklogItem = z.infer<typeof item>;
const initialPlan = z.strictObject({ items: z.string() });
export const totalPoints = (items: readonly BacklogItem[]) =>
  items.reduce((total, key) => total + backlog[key].cost, 0);
export function capacityStatus(items: readonly BacklogItem[]) {
  const remaining = capacity - totalPoints(items);
  const count = Math.abs(remaining);
  return `${count} ${count === 1 ? "point" : "points"} ${remaining < 0 ? "over capacity" : "remaining"}`;
}
export const showPlan = (items: readonly BacklogItem[]) =>
  items.map((key) => backlog[key].label).join(", ");
export function parsePlan(
  raw: string | undefined,
  revised: boolean,
): BacklogItem[] | string {
  const parsed = z.array(item).safeParse(raw ? raw.split(",") : []);
  if (!parsed.success || new Set(parsed.data).size !== parsed.data.length)
    return "Choose distinct backlog items.";
  const items = parsed.data;
  if (!items.length) return "Select at least one backlog item.";
  if (items.includes("help") !== revised)
    return revised
      ? "Add delivery window help to the revised plan."
      : "Delivery window help is available after the support escalation.";
  if (totalPoints(items) > capacity)
    return "The plan exceeds the six-point capacity.";
  if (items.includes("validation") && !items.includes("normalization"))
    return "Address validation requires address normalization.";
  return items;
}
export function acceptedPlan(
  actions: ReadonlyMap<string, Payload>,
): BacklogItem[] {
  const plan = parsePlan(actions.get("backlog")?.items, false);
  return typeof plan === "string" ? [] : plan;
}
export const releaseOutcomes = {
  failures: "Fewer failed deliveries",
  clarity: "Clearer delivery updates",
  reporting: "Less manual reporting",
};
export const releaseSignals = {
  failures: "Failed deliveries due to invalid addresses",
  clarity: "Delivery-status support requests",
  reporting: "Time spent compiling operations reports",
};
export const deferralReasons = {
  impact: "Lower impact this cycle",
  capacity: "Preserve team capacity",
  none: "No specific reason",
};
export const revisionReasons = {
  protect:
    "Protect delivery reliability and answer the new question through Support",
  help: "Prioritize delivery window confusion in this release",
  none: "No reason recorded",
};
export const followUps = {
  support: "Support sends a temporary reply and reviews demand",
  product: "Product tracks delivery-window questions after release",
  none: "No owner assigned",
};
const prepare: Adapter = (input) => {
  const parsed = initialPlan.safeParse(input);
  if (!parsed.success) return "Submit a valid backlog.";
  const plan = parsePlan(parsed.data.items, false);
  if (typeof plan === "string") return plan;
  return {
    values: [`This cycle: ${showPlan(plan)}`, capacityStatus(plan)],
    checks: [
      evidence(
        true,
        "The plan stays within capacity and satisfies dependencies.",
        "",
      ),
      evidence(
        plan.includes("validation"),
        "The plan addresses invalid addresses.",
        "Include address validation and its normalization dependency to address the stated goal.",
      ),
    ],
  };
};
const updateSchema = z.strictObject({
  outcome: z.enum(["failures", "clarity", "reporting"]),
  signal: z.enum(["failures", "clarity", "reporting"]),
  deferred: item,
  reason: z.enum(["impact", "capacity", "none"]),
});
const update: Adapter = (input, actions) => {
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success)
    return "Choose a release outcome, signal, deferred item, and rationale.";
  const { outcome, signal, deferred, reason } = parsed.data;
  const plan = acceptedPlan(actions);
  if (deferred === "help" || plan.includes(deferred))
    return "Choose an item outside the accepted release scope.";
  const plannedItems = {
    failures: "validation",
    clarity: "copy",
    reporting: "export",
  } as const;
  return {
    values: [
      `Scope: ${showPlan(plan)}`,
      releaseOutcomes[outcome],
      releaseSignals[signal],
      `Deferred ${backlog[deferred].label}: ${deferralReasons[reason]}`,
    ],
    checks: [
      evidence(
        signal === outcome && plan.includes(plannedItems[outcome]),
        "Your signal measures an outcome the release work can affect.",
        "Match the outcome to work in scope and choose its corresponding measure.",
      ),
      evidence(
        reason !== "none",
        "Your update explains the trade-off behind the deferral.",
        "Explain the decision in terms of customer impact or team capacity.",
      ),
    ],
  };
};
const decisionSchema = z.strictObject({
  choice: z.enum(["keep", "revise"]),
  items: z.string(),
  reason: z.enum(["protect", "help", "none"]),
  followUp: z.enum(["support", "product", "none"]),
});
const decide: Adapter = (input, actions) => {
  const parsed = decisionSchema.safeParse(input);
  if (!parsed.success) return "Choose a response, explanation, and follow-up.";
  const { choice, items, reason, followUp } = parsed.data;
  if (choice === "keep" && items)
    return "Clear the revised items when keeping the original plan.";
  const original = acceptedPlan(actions);
  const plan = choice === "revise" ? parsePlan(items, true) : original;
  if (typeof plan === "string") return plan;
  const displaced = original.filter((key) => !plan.includes(key));
  return {
    choice,
    values: [
      `Final scope: ${showPlan(plan)}`,
      `Displaced: ${showPlan(displaced) || "None"}`,
      capacityStatus(plan),
      displaced.includes("validation")
        ? "Invalid-address deliveries remain an open issue."
        : "Review remaining customer impact at the next planning meeting.",
      revisionReasons[reason],
      followUps[followUp],
    ],
    checks: [
      evidence(
        reason === (choice === "keep" ? "protect" : "help"),
        "Your explanation fits the chosen response.",
        "Name the benefit of your selected response to the support escalation.",
      ),
      evidence(
        followUp === (choice === "keep" ? "support" : "product"),
        "The follow-up is specific to the release decision.",
        "Choose an owner and action that fit the plan.",
      ),
    ],
  };
};
export const product = workday(
  {
    id: "product-release",
    role: "Product Manager",
    brief: {
      title: "The next Harbor Parcel release",
      text: "Support traced failed deliveries to invalid addresses. Prioritize a useful release within six team points.",
    },
    tasks: [
      {
        id: "backlog",
        title: "Prioritize the backlog",
        text: "Build a feasible release plan. Address validation depends on normalization.",
        time: "10:30",
        tool: "productBacklog",
        criterion: "Plan within constraints",
      },
      {
        id: "update",
        title: "Write the stakeholder update",
        text: "Use the accepted scope to name an outcome, success signal and deferred item.",
        time: "13:00",
        tool: "productUpdate",
        criterion: "Explain prioritization",
      },
    ],
    event: {
      id: "support",
      title: "Support escalation",
      text: "Protect the plan or revise it.",
      time: "14:30",
      tool: "productDecision",
      criterion: "Handle new information",
      message:
        "Customers keep asking about delivery windows. A help update would take two points.",
      endings: [
        {
          id: "keep",
          label: "Keep the original plan",
          title: "Original plan scheduled",
          text: "The initial scope remains scheduled. Support uses a temporary reply and brings the help update to the next review.",
        },
        {
          id: "revise",
          label: "Revise the plan",
          title: "Delivery help added",
          text: "The delivery window help update ships in this cycle. The accepted decision records changes to scope and capacity.",
        },
      ],
    },
  },
  { productBacklog: prepare, productUpdate: update, productDecision: decide },
);
