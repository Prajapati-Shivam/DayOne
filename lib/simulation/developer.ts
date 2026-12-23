import { z } from "zod";
import { parseScenario, type Adapter, type Payload } from "./engine";

export const orders = [4999, 5000, 5001] as const;
const cutoff = 5000;
export const repairs = {
  strictGreater: "subtotalCents > 5000",
  inclusive: "subtotalCents >= 5000",
  alwaysFree: "true",
};
export type Repair = keyof typeof repairs;
export function qualifies(repair: Repair, cents: number) {
  if (repair === "alwaysFree") return true;
  return repair === "inclusive" ? cents >= cutoff : cents > cutoff;
}
export const shippingLabel = (eligible: boolean) =>
  eligible ? "Free" : "Paid";
const shippingPolicy = (cents: number) => cents >= cutoff;
const check = (passed: boolean, yes: string, improve: string) => ({
  passed,
  explanation: passed ? yes : improve,
});

const reviewSchema = z.strictObject({
  line: z.enum(["comparison", "parameter"]),
  repair: z.enum(["strictGreater", "inclusive", "alwaysFree"]),
});
const review: Adapter = (input) => {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return "Select a line and a proposed repair.";
  const { line, repair } = parsed.data;
  return {
    values: [
      `Flagged line: ${line === "comparison" ? "Eligibility comparison" : "Function parameter"}`,
      repairs[repair],
      ...orders.map(
        (cents) => `${cents} cents: ${shippingLabel(qualifies(repair, cents))}`,
      ),
    ],
    checks: [
      check(
        line === "comparison",
        "You identified the eligibility comparison.",
        "Flag the comparison where the cutoff is applied.",
      ),
      check(
        orders.every(
          (cents) => qualifies(repair, cents) === shippingPolicy(cents),
        ),
        "The proposed repair passes all three orders.",
        "Include the cutoff without granting free shipping below it.",
      ),
    ],
  };
};

const assertion = z.enum(["free", "paid", "skip"]);
const messageSchema = z.strictObject({
  message: z.enum(["rule", "always"]),
  case4999: assertion,
  case5000: assertion,
  case5001: assertion,
});
const message: Adapter = (input, previous) => {
  const parsed = messageSchema.safeParse(input);
  if (!parsed.success)
    return "Select how to show the message and add regression assertions.";
  const { message, case4999, case5000, case5001 } = parsed.data;
  if (case5000 === "skip" || (case4999 === "skip" && case5001 === "skip"))
    return "Assert the 5000-cent cutoff and at least one neighboring order.";
  const expected = [case4999, case5000, case5001];
  const prior = reviewSchema.parse(previous.get("review"));
  return {
    values: [
      message === "rule"
        ? `Message follows the shipping rule: ${repairs[prior.repair]}`
        : "Message displays for every order",
      ...orders.flatMap((cents, index) =>
        expected[index] === "skip"
          ? []
          : [
              `${cents} cents: expected ${expected[index]}; policy ${shippingLabel(shippingPolicy(cents)).toLowerCase()}`,
            ],
      ),
    ],
    checks: [
      check(
        message === "rule",
        "The checkout message follows the accepted shipping rule.",
        "Make the message conditional on the shipping result.",
      ),
      check(
        orders.every(
          (cents, index) =>
            expected[index] === "skip" ||
            expected[index] ===
              shippingLabel(shippingPolicy(cents)).toLowerCase(),
        ),
        "Your assertions cover the cutoff and match policy.",
        "Compare the cutoff and neighboring assertions with the inclusive policy.",
      ),
    ],
  };
};

export const choices = {
  limit: "Limit rollout to first-party checkout",
  hold: "Hold in staging",
};
export const safeguards = {
  rollback: "Roll back on boundary-order errors",
  contract: "Verify the partner contract before release",
  none: "Continue without a follow-up check",
};
export const owners = {
  release: "Release operations",
  support: "Customer support",
};
const releaseSchema = z.strictObject({
  choice: z.enum(["limit", "hold"]),
  safeguard: z.enum(["rollback", "contract", "none"]),
  owner: z.enum(["release", "support"]),
});
const decision: Adapter = (input) => {
  const parsed = releaseSchema.safeParse(input);
  if (!parsed.success)
    return "Choose a release scope, safeguard, and follow-up owner.";
  const { choice, safeguard, owner } = parsed.data;
  return {
    choice,
    values: [choices[choice], safeguards[safeguard], owners[owner]],
    checks: [
      check(
        safeguard === (choice === "limit" ? "rollback" : "contract"),
        "The safeguard addresses your release decision.",
        "Choose a safeguard that directly addresses the selected release scope.",
      ),
      check(
        owner === "release",
        "Release operations owns partner verification.",
        "Assign partner verification to release operations.",
      ),
    ],
  };
};

export const developerDefinition = {
  schemaVersion: 1,
  contentVersion: 1,
  id: "shipping",
  role: "Software Developer",
  start: "brief",
  nodes: [
    {
      id: "brief",
      kind: "brief",
      title: "Shipping escalation",
      time: "09:00",
      text: "Support found an order at exactly $50 that still charged for shipping. Review checkout eligibility and prepare a small fix.",
      requires: [],
      next: "review",
    },
    {
      id: "review",
      kind: "task",
      title: "Review the shipping rule",
      time: "10:00",
      text: "Flag the line responsible and compare a proposed repair against the original.",
      requires: ["brief"],
      next: "message",
      tool: "codeReview",
      criterion: "Diagnose the boundary defect",
    },
    {
      id: "message",
      kind: "task",
      title: "Wire and test the checkout message",
      time: "12:30",
      text: "Choose a display rule and write regression assertions for the cutoff and a neighboring order.",
      requires: ["review"],
      next: "partner",
      tool: "checkoutMessage",
      criterion: "Complete and verify the checkout feature",
    },
    {
      id: "partner",
      kind: "event",
      title: "Partner traffic update",
      time: "14:00",
      text: "Decide how to handle the release after hearing from Release Operations.",
      variants: [
        "The checkout service also handles partner orders. Their shipping contract still needs verification.",
      ],
      requires: ["review", "message"],
      trigger: "message",
      tool: "releaseDecision",
      criterion: "Communicate rollout risk",
      choices: [
        { id: "limit", label: choices.limit, target: "limited" },
        { id: "hold", label: choices.hold, target: "staging" },
      ],
    },
    {
      id: "limited",
      kind: "handoff",
      title: "First-party rollout",
      time: "16:30",
      text: "Checkout receives the change today. Partner traffic stays on the previous rule while Release Operations checks the contract.",
      requires: ["partner"],
      outcome: "firstParty",
      next: "done",
    },
    {
      id: "staging",
      kind: "handoff",
      title: "Staging hold",
      time: "16:30",
      text: "No production orders change today. Support keeps the escalation open while Release Operations checks the partner contract.",
      requires: ["partner"],
      outcome: "verifyPartner",
      next: "done",
    },
    { id: "done", kind: "end", requires: ["partner"] },
  ],
};
export const developerTools = {
  codeReview: review,
  checkoutMessage: message,
  releaseDecision: decision,
};
export const developer = parseScenario(developerDefinition, developerTools);
export function selectedRepair(payload: Payload | undefined): Repair {
  const result = reviewSchema.safeParse(payload);
  return result.success ? result.data.repair : "strictGreater";
}
