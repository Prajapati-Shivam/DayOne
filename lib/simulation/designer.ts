import { z } from "zod";
import type { Adapter } from "./engine";
import { evidence, workday } from "./workday";

export const observations = {
  color:
    "A customer could not tell whether the green dot meant delivered or in transit.",
  help: "A customer opened three help articles before finding a way to contact Support.",
};
export const locations = {
  status: "Unlabeled status dot",
  support: "Support link below help articles",
  date: "Estimated arrival date",
};
export const impacts = {
  unclear: "Cannot identify shipment state",
  delay: "Cannot find help quickly",
};
export const components = {
  status: "In transit · Arriving today",
  tracking: "Track parcel",
  support: "Contact support",
};
export const rationale = {
  status: "Show shipment status before asking customers to act",
  speed: "Put the first action above the status",
};
export const followUps = {
  tracking: "Can customers find help while tracking remains primary?",
  support: "Can customers still track a parcel when help is primary?",
};
export const hierarchy = {
  tracking: "Keep tracking primary",
  support: "Make support primary",
};
const location = z.enum(["status", "support", "date"]);
const impact = z.enum(["unclear", "delay"]);
const component = z.enum(["status", "tracking", "support"]);
const review: Adapter = (input) => {
  const parsed = z
    .strictObject({
      color: location,
      colorImpact: impact,
      help: location,
      helpImpact: impact,
    })
    .safeParse(input);
  if (!parsed.success || parsed.data.color === parsed.data.help)
    return "Connect each observation to a different screen element and select its impact.";
  const { color, colorImpact, help, helpImpact } = parsed.data;
  return {
    values: [
      `${observations.color} ${locations[color]} → ${impacts[colorImpact]}`,
      `${observations.help} ${locations[help]} → ${impacts[helpImpact]}`,
    ],
    checks: [
      evidence(
        color === "status" && colorImpact === "unclear",
        "You linked the color-only status to an unclear shipment state.",
        "Pair the unlabeled dot with the difficulty identifying shipment state.",
      ),
      evidence(
        help === "support" && helpImpact === "delay",
        "You identified the hidden support link and its impact.",
        "Link the buried support entry to the delay in getting help.",
      ),
    ],
  };
};
const wireframe: Adapter = (input) => {
  const parsed = z
    .strictObject({
      top: component,
      middle: component,
      bottom: component,
      reason: z.enum(["status", "speed"]),
    })
    .safeParse(input);
  if (!parsed.success)
    return "Choose a component for each slot and a rationale.";
  const { top, middle, bottom, reason } = parsed.data;
  const order = [top, middle, bottom];
  if (new Set(order).size !== 3)
    return "Use status, tracking, and support exactly once each.";
  return {
    values: [
      order.map((key) => components[key]).join(" → "),
      rationale[reason],
    ],
    checks: [
      evidence(
        top === "status",
        "The customer sees the shipment state before taking action.",
        "Put the readable status above the actions.",
      ),
      evidence(
        reason === (top === "status" ? "status" : "speed"),
        "Your rationale describes the selected order.",
        "Choose a rationale that matches the first slot.",
      ),
    ],
  };
};
export const revisedOrder = ["status", "support", "tracking"] as const;
const feedback: Adapter = (input) => {
  const parsed = z
    .strictObject({
      choice: z.enum(["tracking", "support"]),
      secondary: z.enum(["tracking", "support"]),
      test: z.enum(["tracking", "support"]),
    })
    .safeParse(input);
  if (!parsed.success)
    return "Choose the hierarchy, secondary action and follow-up test.";
  const { choice, secondary, test } = parsed.data;
  return {
    choice,
    values: [
      revisedOrder.map((key) => components[key]).join(" → "),
      `Primary action: ${components[choice]}`,
      `Secondary action: ${components[secondary]}`,
      followUps[test],
    ],
    checks: [
      evidence(
        secondary !== choice,
        "You identified the secondary action in the revised design.",
        "Check which action is labeled secondary in the preview.",
      ),
      evidence(
        test === choice,
        "Your test checks the trade-off in this hierarchy.",
        "Test whether customers can still find the secondary action.",
      ),
    ],
  };
};
export const designer = workday(
  {
    id: "tracking-design",
    role: "UI/UX Designer",
    brief: {
      title: "Mobile tracking brief",
      text: "Help customers understand their shipment status and recover quickly when they need support.",
    },
    tasks: [
      {
        id: "review",
        title: "Review the tracking screen",
        text: "Match each observation to a screen element and its effect on the customer.",
        time: "10:00",
        tool: "designReview",
        criterion: "Diagnose usability problems",
      },
      {
        id: "wireframe",
        title: "Build a mobile wireframe",
        text: "Place each component once. The first action is primary. Explain your ordering.",
        time: "13:00",
        tool: "designWireframe",
        criterion: "Translate the brief into a wireframe",
      },
    ],
    event: {
      id: "client",
      title: "Client feedback",
      text: "Revise the action hierarchy.",
      time: "14:30",
      tool: "designFeedback",
      criterion: "Respond to client feedback",
      message:
        "The client wants support easier to find. Keep tracking primary with support directly below it, or make support the primary action.",
      endings: [
        {
          id: "tracking",
          label: hierarchy.tracking,
          title: "Tracking stays primary",
          text: "The revised screen keeps tracking prominent and places a clear support link in the status panel.",
        },
        {
          id: "support",
          label: hierarchy.support,
          title: "Support becomes primary",
          text: "Customers see Contact support first. Tracking moves to the secondary position.",
        },
      ],
    },
  },
  {
    designReview: review,
    designWireframe: wireframe,
    designFeedback: feedback,
  },
);
