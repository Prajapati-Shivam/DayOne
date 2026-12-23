import { z } from "zod";
import type { Adapter, Payload } from "./engine";
import { evidence, workday } from "./workday";

type Delivery = {
  id: string;
  region: string;
  outcome: "late" | "on time" | "pending";
};
const deliveries: Delivery[] = [
  { id: "E1", region: "East", outcome: "late" },
  { id: "E1", region: "East", outcome: "late" },
  { id: "E2", region: "East", outcome: "late" },
  { id: "E3", region: "East", outcome: "on time" },
  { id: "E4", region: "East", outcome: "on time" },
  { id: "E5", region: "East", outcome: "on time" },
  { id: "W1", region: "West", outcome: "late" },
  { id: "W2", region: "West", outcome: "on time" },
  { id: "W3", region: " West ", outcome: "on time" },
  { id: "W4", region: "West", outcome: "on time" },
  { id: "W5", region: "West", outcome: "on time" },
];
export function deliveryRows(
  deduplicate: boolean,
  trim: boolean,
  corrected = false,
) {
  const seen = new Set<string>();
  return deliveries.flatMap((row): Delivery[] => {
    if (deduplicate && seen.has(row.id)) return [];
    seen.add(row.id);
    return [
      {
        ...row,
        region: trim ? row.region.trim() : row.region,
        outcome: corrected && row.id === "E3" ? "pending" : row.outcome,
      },
    ];
  });
}
export function rates(rows: readonly Delivery[]) {
  const known = rows.filter((row) => row.outcome !== "pending").length;
  const late = rows.filter((row) => row.outcome === "late").length;
  return {
    known,
    late,
    rate: known ? Math.round((late * 1000) / known) / 10 : null,
  };
}
export function regionalRates(rows: readonly Delivery[]) {
  return ["East", "West"].map((region) => ({
    region,
    ...rates(rows.filter((row) => row.region === region)),
  }));
}
export function describeRate(result: ReturnType<typeof rates>) {
  return result.rate === null
    ? "Rate unavailable"
    : `${result.late}/${result.known} known outcomes (${result.rate}%)`;
}

const yesNo = z.enum(["yes", "no"]);
const numeric = (max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d+)?$/)
    .transform(Number)
    .pipe(z.number().min(0).max(max));
const count = numeric(11).pipe(z.number().int());
const stats = z.strictObject({
  deduplicate: yesNo,
  trim: yesNo,
  eastLate: count,
  eastKnown: count,
  eastRate: numeric(100),
  westLate: count,
  westKnown: count,
  westRate: numeric(100),
});
const clean: Adapter = (input) => {
  const parsed = stats.safeParse(input);
  if (!parsed.success)
    return "Enter whole delivery counts and percentages from 0 to 100 for both regions.";
  const {
    deduplicate,
    trim,
    eastLate,
    eastKnown,
    eastRate,
    westLate,
    westKnown,
    westRate,
  } = parsed.data;
  if (
    eastLate > eastKnown ||
    westLate > westKnown ||
    eastKnown === 0 ||
    westKnown === 0
  )
    return "Late counts must fit within a positive known-outcome count.";
  const [east, west] = regionalRates(deliveryRows(true, true));
  return {
    values: [
      deduplicate === "yes"
        ? "Deduplicated delivery IDs"
        : "Kept repeated delivery IDs",
      trim === "yes" ? "Trimmed region labels" : "Kept original region labels",
      `Submitted East: ${eastLate}/${eastKnown} (${eastRate}%); expected ${describeRate(east)}`,
      `Submitted West: ${westLate}/${westKnown} (${westRate}%); expected ${describeRate(west)}`,
    ],
    checks: [
      evidence(
        deduplicate === "yes" && trim === "yes",
        "Both data quality fixes are in place.",
        "Deduplicate delivery IDs and trim whitespace from region labels.",
      ),
      evidence(
        eastLate === east.late &&
          eastKnown === east.known &&
          eastRate === east.rate &&
          westLate === west.late &&
          westKnown === west.known &&
          westRate === west.rate,
        "The submitted counts and rates match the cleaned data.",
        "Divide late by known outcomes for each cleaned region.",
      ),
    ],
  };
};

export const findingLabels = {
  east: "East has a higher late rate",
  west: "West has a higher late rate",
  same: "The regions have the same late rate",
};
export const caveatLabels = {
  sample: "This covers one day with few deliveries",
  none: "Treat this as representative of every day",
};
const findingOptions = z.strictObject({
  metric: z.enum(["rate", "volume"]),
  finding: z.enum(["east", "west", "same"]),
  caveat: z.enum(["sample", "none"]),
});
export function analysisRows(payload: Payload | undefined) {
  return deliveryRows(payload?.deduplicate === "yes", payload?.trim === "yes");
}
const finding: Adapter = (input, previous) => {
  const parsed = findingOptions.safeParse(input);
  if (!parsed.success) return "Choose a metric, finding, and caveat.";
  const { metric, finding, caveat } = parsed.data;
  const numbers = regionalRates(analysisRows(previous.get("clean")));
  return {
    values: [
      metric === "rate"
        ? "Regional late-rate chart"
        : "Regional late-volume chart",
      ...numbers.map(
        (row) =>
          `${row.region}: ${metric === "rate" ? describeRate(row) : `${row.late} late deliveries`}`,
      ),
      findingLabels[finding],
      caveatLabels[caveat],
    ],
    checks: [
      evidence(
        metric === "rate" && finding === "east",
        "Your metric and comparison address the operations request.",
        "Use the percentage of known outcomes and state which region has the higher rate.",
      ),
      evidence(
        caveat === "sample",
        "Your caveat recognizes the small, single-day sample.",
        "Explain why one day of deliveries cannot represent every day.",
      ),
    ],
  };
};
export const publicationOptions = {
  provisional: "Publish a provisional brief",
  hold: "Hold publication",
};
export const verificationOptions = {
  refresh: "Flag the pending record and refresh when it resolves",
  verify: "Send operations a status update and publish after verification",
  none: "Take no follow-up action",
};
const qualityOptions = z.strictObject({
  choice: z.enum(["provisional", "hold"]),
  denominator: count,
  followUp: z.enum(["refresh", "verify", "none"]),
});
const quality: Adapter = (input) => {
  const parsed = qualityOptions.safeParse(input);
  if (!parsed.success)
    return "Choose a publication decision, enter the East denominator, and select a follow-up.";
  const { choice, denominator, followUp } = parsed.data;
  const [east, west] = regionalRates(deliveryRows(true, true, true));
  return {
    choice,
    values: [
      publicationOptions[choice],
      choice === "provisional"
        ? `Brief: East ${describeRate(east)}, West ${describeRate(west)}. One East outcome is pending; refresh when confirmed.`
        : "Status update: release the rates after Operations verifies the pending outcome.",
      `Reviewed East denominator: ${denominator} known outcomes`,
      verificationOptions[followUp],
    ],
    checks: [
      evidence(
        denominator === east.known,
        "Your denominator excludes the pending delivery.",
        "Count only the four East deliveries with known outcomes.",
      ),
      evidence(
        followUp === (choice === "provisional" ? "refresh" : "verify"),
        "The follow-up addresses the pending delivery.",
        "Choose a follow-up that matches the publication decision.",
      ),
    ],
  };
};
export const analyst = workday(
  {
    id: "regional-analysis",
    role: "Data Analyst",
    brief: {
      title: "Regional delivery review",
      text: "Operations wants to compare late-delivery rates for East and West. Work with the same synthetic delivery day for both regions.",
    },
    tasks: [
      {
        id: "clean",
        title: "Clean and summarize the delivery table",
        text: "Remove duplicate IDs, normalize region labels, then submit the counts and rates.",
        time: "10:00",
        tool: "analystClean",
        criterion: "Clean and compute the two rates",
      },
      {
        id: "finding",
        title: "Chart and share a finding",
        text: "Choose a metric, compare both regions and note a limitation.",
        time: "13:00",
        tool: "analystFinding",
        criterion: "Support the finding",
      },
    ],
    event: {
      id: "correction",
      title: "Courier record correction",
      text: "Review the revised known-outcome counts.",
      time: "14:30",
      tool: "analystDecision",
      criterion: "Address data quality",
      message:
        "The courier marked East delivery E3 pending. Review the revised denominator before sending a brief.",
      endings: [
        {
          id: "provisional",
          label: publicationOptions.provisional,
          title: "Provisional rates sent",
          text: "Operations received known-outcome rates with a pending-data note and a refresh action.",
        },
        {
          id: "hold",
          label: publicationOptions.hold,
          title: "Publication on hold",
          text: "Operations received a verification status update. Publish once the courier confirms the pending outcome.",
        },
      ],
    },
  },
  { analystClean: clean, analystFinding: finding, analystDecision: quality },
);
