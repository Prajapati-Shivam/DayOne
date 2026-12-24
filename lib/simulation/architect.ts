import { z } from "zod";
import type { Adapter, Payload } from "./engine";
import { evidence, workday } from "./workday";

export const zones = ["waiting", "reception", "storage"] as const;
export type Zone = (typeof zones)[number];
export const zoneLabels = {
  waiting: "Waiting",
  reception: "Reception",
  storage: "Storage",
};
const row = z.enum(["1", "2", "3", "4"]);
const column = z.enum(["1", "2", "3", "4", "5", "6"]);
const orientation = z.enum(["horizontal", "vertical"]);
const fields = {
  waitingRow: row,
  waitingColumn: column,
  waitingOrientation: orientation,
  receptionRow: row,
  receptionColumn: column,
  receptionOrientation: orientation,
  storageRow: row,
  storageColumn: column,
  storageOrientation: orientation,
};
const planSchema = z.strictObject(fields);
export const west = {
  waitingRow: "2",
  waitingColumn: "2",
  waitingOrientation: "horizontal",
  receptionRow: "4",
  receptionColumn: "2",
  receptionOrientation: "horizontal",
  storageRow: "2",
  storageColumn: "5",
  storageOrientation: "horizontal",
};
export const north = {
  ...west,
  receptionRow: "2",
  receptionColumn: "5",
  storageRow: "4",
  storageColumn: "2",
};
export function layout(plan: Payload, expanded: boolean) {
  return zones.map((zone) => {
    const row = Number(plan[zone + "Row"]);
    const column = Number(plan[zone + "Column"]);
    const vertical = plan[zone + "Orientation"] === "vertical";
    const long = zone === "waiting" && expanded ? 3 : 2;
    const short = zone === "waiting" ? 2 : 1;
    const width = vertical ? short : long;
    const height = vertical ? long : short;
    const cells = Array.from({ length: width * height }, (_, index) => ({
      row: row + Math.floor(index / width),
      column: column + (index % width),
    }));
    return { zone, row, column, width, height, cells };
  });
}

export function validateLayout(input: Payload, expanded = false) {
  const parsed = planSchema.safeParse(input);
  if (!parsed.success)
    return "Choose a row, column and orientation for all three zones.";
  const placed = layout(parsed.data, expanded);
  const occupied = new Set<string>();
  for (const { zone, cells } of placed) {
    for (const cell of cells) {
      if (cell.row > 4 || cell.column > 6)
        return `${zoneLabels[zone]} extends outside the 6×4 grid.`;
      if (cell.row === 1 || cell.column === 1)
        return "Keep row 1 and column 1 clear for circulation.";
      const key = `${cell.row},${cell.column}`;
      if (occupied.has(key))
        return "Zones overlap. Move one zone to an unoccupied area.";
      occupied.add(key);
    }
    if (
      zone !== "storage" &&
      !cells.some((cell) => cell.row === 2 || cell.column === 2)
    ) {
      return `${zoneLabels[zone]} needs an edge along the circulation strip.`;
    }
  }
  return placed;
}

export function describePlan(plan: Payload, expanded = false) {
  return layout(plan, expanded).map(
    ({ zone, row, column, width, height }) =>
      `${zoneLabels[zone]}: row ${row}, column ${column}, ${width}×${height} cells`,
  );
}
export function receptionMoves(plan: Payload) {
  const reception = layout(plan, false).find(
    (zone) => zone.zone === "reception",
  )!;
  return Math.min(
    ...reception.cells
      .filter((cell) => cell.row === 2 || cell.column === 2)
      .map((cell) => cell.row + cell.column - 2),
  );
}
const place: Adapter = (input) => {
  const result = validateLayout(input);
  if (typeof result === "string") return result;
  return {
    values: describePlan(input),
    checks: [
      evidence(true, "All three zones fit without overlap.", ""),
      evidence(
        true,
        "The circulation strip stays clear and both public zones have edge access.",
        "",
      ),
    ],
  };
};
export const routes = {
  adjacent:
    "West reception touches waiting. North reception leaves a column between them.",
  separated:
    "North reception is beside waiting. West reception is farther away.",
};
const compare: Adapter = (input, previous) => {
  const parsed = z
    .strictObject({
      nearer: z.enum(["west", "north"]),
      route: z.enum(["adjacent", "separated"]),
    })
    .safeParse(input);
  if (!parsed.success)
    return "Choose the nearer layout and describe the route from waiting.";
  const { nearer, route } = parsed.data;
  const original = previous.get("plan")!;
  const westDistance = receptionMoves(west);
  const northDistance = receptionMoves(north);
  return {
    values: [
      `Your plan: ${receptionMoves(original)} moves to reception`,
      `West: ${westDistance} moves. North: ${northDistance} moves.`,
      `Nearer reception: ${nearer}`,
      routes[route],
    ],
    checks: [
      evidence(
        nearer === (westDistance < northDistance ? "west" : "north"),
        "You compared the entrance routes correctly.",
        "Count steps along the strip and include the final step into reception.",
      ),
      evidence(
        route === "adjacent",
        "You recognized how moving reception changes access from waiting.",
        "Look for a shared edge between waiting and reception.",
      ),
    ],
  };
};
export const tradeoffs = {
  space:
    "Use two spare cells for waiting and leave less room for future changes",
  appointments:
    "Keep four waiting cells and limit arrivals with appointment pickup",
  none: "Keep the same arrival schedule and capacity",
};
const respond: Adapter = (input, previous) => {
  const parsed = z
    .discriminatedUnion("choice", [
      z.strictObject({
        choice: z.literal("expand"),
        reason: z.enum(["space", "appointments", "none"]),
        ...fields,
      }),
      z.strictObject({
        choice: z.literal("retain"),
        reason: z.enum(["space", "appointments", "none"]),
      }),
    ])
    .safeParse(input);
  if (!parsed.success) return "Select a response and describe the trade-off.";
  const { choice, reason } = parsed.data;
  const expanded = choice === "expand";
  const plan = expanded ? input : previous.get("plan")!;
  if (expanded) {
    const result = validateLayout(
      Object.fromEntries(Object.keys(fields).map((key) => [key, input[key]])),
      true,
    );
    if (typeof result === "string") return result;
  } else if (reason !== "appointments")
    return "Include appointment pickup to retain the smaller waiting area.";
  return {
    choice,
    values: [
      ...describePlan(plan, expanded),
      expanded
        ? "6 waiting cells · 5 unassigned cells"
        : "4 waiting cells · 7 unassigned cells",
      tradeoffs[reason],
    ],
    checks: [
      evidence(
        true,
        expanded
          ? "The expanded zone fits within the footprint."
          : "The plan retains the original zones with appointment pickup.",
        "",
      ),
      evidence(
        reason === (expanded ? "space" : "appointments"),
        "You explained how the plan affects capacity.",
        "Explain how your change affects available space or scheduled arrivals.",
      ),
    ],
  };
};
export const architect = workday(
  {
    id: "pickup-kiosk",
    role: "Architect",
    brief: {
      title: "Parcel pickup kiosk",
      text: "Plan a 6×4 concept layout with waiting, reception and storage. The entrance is at row 1, column 1.",
    },
    tasks: [
      {
        id: "plan",
        title: "Place the kiosk zones",
        text: "Choose the top-left cell and orientation for each zone. Leave the first row and column clear.",
        time: "10:00",
        tool: "architectPlan",
        criterion: "Translate the client brief",
      },
      {
        id: "compare",
        title: "Compare reception routes",
        text: "Compare your plan with two alternatives. Count moves along circulation, including the last step into reception.",
        time: "13:00",
        tool: "architectCompare",
        criterion: "Evaluate alternatives",
      },
    ],
    event: {
      id: "capacity",
      title: "More room for waiting",
      text: "Revise the layout or propose appointment pickup.",
      time: "14:30",
      tool: "architectDecision",
      criterion: "Respond to the capacity request",
      message:
        "The client wants more indoor waiting space. Enlarge waiting to 3×2 within the footprint or keep 2×2 and manage arrivals with appointments.",
      endings: [
        {
          id: "expand",
          label: "Expand waiting",
          title: "Six waiting cells",
          text: "The larger waiting zone uses two more cells. The revised plan leaves less space for future changes.",
        },
        {
          id: "retain",
          label: "Retain the layout",
          title: "Appointment pickup proposed",
          text: "The original waiting area stays in place. The client will review appointment pickup to limit simultaneous arrivals.",
        },
      ],
    },
  },
  {
    architectPlan: place,
    architectCompare: compare,
    architectDecision: respond,
  },
);
