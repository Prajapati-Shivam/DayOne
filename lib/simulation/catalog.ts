import { analyst } from "./analyst";
import { architect } from "./architect";
import { designer } from "./designer";
import { developer } from "./developer";
import type { Scenario } from "./engine";
import { marketing } from "./marketing";
import { product } from "./product";

type Career = {
  scenario: Scenario;
  summary: string;
  minutes: number;
  references: readonly { title: string; text: string }[];
};

export const careers = {
  designer: {
    scenario: designer,
    summary:
      "Diagnose tracking problems, assemble a mobile wireframe, and respond to client feedback.",
    minutes: 15,
    references: [
      {
        title: "Tracking brief",
        text: "Show the shipment state in words and make help easy to find.",
      },
      {
        title: "Usability review",
        text: "Connect each observation to the control that caused difficulty and the customer's goal.",
      },
    ],
  },
  architect: {
    scenario: architect,
    summary:
      "Lay out a parcel kiosk, compare access routes, and address a request for more waiting space.",
    minutes: 15,
    references: [
      {
        title: "Concept grid",
        text: "The entrance is at row 1, column 1. Keep the first row and column clear. Waiting and reception each need a shared edge with this strip.",
      },
      {
        title: "Zone sizes",
        text: "Waiting is 2×2. Reception and storage are 2×1. Horizontal means the longer edge runs across columns.",
      },
    ],
  },
  developer: {
    scenario: developer,
    summary:
      "Review a shipping bug, test a checkout change, and respond to a release decision.",
    minutes: 15,
    references: [
      {
        title: "Shipping policy",
        text: "Free shipping applies at 5000 cents and above.",
      },
      {
        title: "Release checklist",
        text: "Record the safeguard and the owner of partner verification.",
      },
    ],
  },
  product: {
    scenario: product,
    summary:
      "Prioritize a six-point backlog, brief stakeholders, and adjust the release when Support flags a new issue.",
    minutes: 15,
    references: [
      {
        title: "Support evidence",
        text: "Invalid addresses account for recurring failed deliveries. Customers also ask when parcels will arrive.",
      },
      {
        title: "Planning rules",
        text: "The team has six points. Address validation requires normalization.",
      },
    ],
  },
  analyst: {
    scenario: analyst,
    summary:
      "Clean delivery records, compare late rates across two regions, and decide how to share a corrected finding.",
    minutes: 15,
    references: [
      {
        title: "Data dictionary",
        text: "Each delivery ID should appear once. Normalize region labels by trimming spaces. A known outcome is late or on time.",
      },
      {
        title: "Operations request",
        text: "Compare late deliveries divided by known outcomes for the two regions, using the same synthetic day.",
      },
    ],
  },
  marketing: {
    scenario: marketing,
    summary:
      "Allocate a launch budget, compare pilot signups, and redraw the campaign after a budget cut.",
    minutes: 15,
    references: [
      {
        title: "Channel eligibility",
        text: "Local first-time senders use Search. Small merchants use Newsletter.",
      },
      {
        title: "Campaign budget",
        text: "A full package costs 300 credits and a half package costs 150. Cost per signup is spend divided by observed signups.",
      },
    ],
  },
} satisfies Record<string, Career>;

export type CareerId = keyof typeof careers;
export type WorkspaceSlot = CareerId | "developer-demo";

export function isWorkspaceSlot(slot: string): slot is WorkspaceSlot {
  return slot === "developer-demo" || Object.hasOwn(careers, slot);
}
