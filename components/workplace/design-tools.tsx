"use client";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useState } from "react";
import {
  components,
  followUps,
  hierarchy,
  impacts,
  locations,
  observations,
  rationale,
  revisedOrder,
} from "@/lib/simulation/designer";
import {
  describePlan,
  layout,
  north,
  routes,
  tradeoffs,
  validateLayout,
  west,
  zoneLabels,
  zones,
} from "@/lib/simulation/architect";
import type { Payload } from "@/lib/simulation/engine";
import { SelectField, WorkForm, type ToolProps } from "./fields";

const slots = ["top", "middle", "bottom"] as const;
type Component = keyof typeof components;

function Wireframe({
  order,
  primary = order.find((key) => key !== "status" && key),
}: {
  order: readonly string[];
  primary?: string;
}) {
  return (
    <figure className="mx-auto w-full max-w-xs rounded-2xl border-2 border-stone-300 bg-stone-50 p-4">
      <figcaption className="mb-4 text-sm font-semibold">
        Mobile preview
      </figcaption>
      <ol className="grid gap-3">
        {order.map((key, index) => (
          <li
            key={index}
            className={
              key === "status"
                ? "rounded-lg bg-emerald-100 p-3 text-emerald-950"
                : key && key === primary
                  ? "rounded-md bg-emerald-900 p-3 text-center text-white"
                  : "rounded-md border border-stone-300 p-3 text-center text-emerald-950"
            }
          >
            {components[key as Component] ?? "Empty slot"}
            {key && key !== "status" && (
              <span className="block text-xs">
                {key === primary ? "Primary action" : "Secondary action"}
              </span>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function DesignerTool({
  tool,
  previous,
  disabled,
  onSubmit,
}: ToolProps) {
  const [order, setOrder] = useState(["", "", ""]);
  const [choice, setChoice] = useState<"tracking" | "support">("tracking");
  const original = previous.get("wireframe");
  return (
    <WorkForm
      disabled={disabled}
      onSubmit={onSubmit}
      action={
        tool === "designFeedback" ? "Submit revised design" : "Submit work"
      }
    >
      {tool === "designReview" && (
        <>
          <figure className="mx-auto w-full max-w-xs rounded-2xl border-2 border-stone-300 p-4 text-sm">
            <figcaption className="font-semibold">
              Current tracking screen
            </figcaption>
            <div className="my-4 flex items-center gap-2">
              <span
                className="size-3 rounded-full bg-green-600"
                aria-hidden="true"
              />{" "}
              <span className="sr-only">Green dot without status text</span>
              Estimated arrival today
            </div>
            <div className="rounded-md bg-emerald-900 p-3 text-center text-white">
              Track parcel
            </div>
            <p className="mt-4 font-semibold">Help articles</p>
            <p>Delivery windows · Tracking numbers · Address changes</p>
            <p className="mt-4 text-xs underline">Contact support</p>
          </figure>
          {(["color", "help"] as const).map((key, index) => (
            <fieldset key={key} className="grid min-w-0 gap-3">
              <legend className="mb-2 text-sm font-semibold">
                {observations[key]}
              </legend>
              <SelectField
                label={`Observation ${index + 1} screen element`}
                name={key}
                options={locations}
              />
              <SelectField
                label={`Observation ${index + 1} impact`}
                name={key + "Impact"}
                options={impacts}
              />
            </fieldset>
          ))}
        </>
      )}
      {tool === "designWireframe" && (
        <>
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <div className="grid min-w-0 content-start gap-3">
              {slots.map((slot, index) => (
                <label
                  key={slot}
                  className="grid min-w-0 gap-2 text-sm font-medium"
                >
                  {["Top", "Middle", "Bottom"][index]} slot
                  <NativeSelect
                    name={slot}
                    value={order[index]}
                    onChange={(event) =>
                      setOrder(
                        order.map((value, i) =>
                          i === index ? event.target.value : value,
                        ),
                      )
                    }
                  >
                    <NativeSelectOption value="">Empty slot</NativeSelectOption>
                    {Object.entries(components).map(([key, label]) => (
                      <NativeSelectOption key={key} value={key}>
                        {label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </label>
              ))}
            </div>
            <Wireframe order={order} />
          </div>
          <SelectField
            label="Ordering rationale"
            name="reason"
            options={rationale}
          />
        </>
      )}
      {tool === "designFeedback" && (
        <>
          <label className="grid min-w-0 gap-2 text-sm font-medium">
            Action hierarchy
            <NativeSelect
              name="choice"
              value={choice}
              onChange={(event) =>
                setChoice(event.target.value as typeof choice)
              }
            >
              {Object.entries(hierarchy).map(([key, label]) => (
                <NativeSelectOption key={key} value={key}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-center font-semibold">Original</p>
              <Wireframe order={slots.map((key) => original?.[key] ?? "")} />
            </div>
            <div>
              <p className="mb-2 text-center font-semibold">Revised</p>
              <Wireframe order={revisedOrder} primary={choice} />
            </div>
          </div>
          <SelectField
            label="Secondary action"
            name="secondary"
            options={{
              tracking: components.tracking,
              support: components.support,
            }}
          />
          <SelectField
            label="Follow-up usability test"
            name="test"
            options={followUps}
          />
        </>
      )}
    </WorkForm>
  );
}

function FloorPlan({
  plan,
  expanded = false,
  title,
}: {
  plan: Payload;
  expanded?: boolean;
  title: string;
}) {
  const placed = layout(plan, expanded);
  const colors = {
    waiting: "bg-amber-100",
    reception: "bg-emerald-200",
    storage: "bg-sky-100",
  };
  return (
    <figure className="min-w-0 rounded-lg border border-stone-200 p-3">
      <figcaption className="mb-3 font-semibold">{title}</figcaption>
      <div className="grid grid-cols-6 gap-1 text-xs" aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => {
          const row = Math.floor(index / 6) + 1;
          const column = (index % 6) + 1;
          const matches = placed.filter((zone) =>
            zone.cells.some(
              (cell) => cell.row === row && cell.column === column,
            ),
          );
          const zone = matches[0]?.zone;
          const strip = row === 1 || column === 1;
          return (
            <span
              key={index}
              className={`grid aspect-square place-items-center rounded font-semibold ${matches.length > 1 || (strip && zone) ? "bg-red-200" : zone ? colors[zone] : strip ? "bg-stone-300" : "bg-stone-100"}`}
            >
              {matches.length > 1 || (strip && zone)
                ? "!"
                : zone
                  ? zoneLabels[zone][0]
                  : index === 0
                    ? "E"
                    : strip
                      ? "·"
                      : ""}
            </span>
          );
        })}
      </div>
      <p className="mt-2 text-xs">
        E entrance · W waiting · R reception · S storage · ! conflict
      </p>
      <ul className="mt-2 space-y-1 text-sm">
        {describePlan(plan, expanded).map((text, index) => (
          <li key={index}>
            {placed[index].row && placed[index].column
              ? text
              : `${zoneLabels[placed[index].zone]}: awaiting placement`}
          </li>
        ))}
      </ul>
    </figure>
  );
}

function PlanEditor({
  initial,
  expanded,
}: {
  initial: Payload;
  expanded: boolean;
}) {
  const [plan, setPlan] = useState(initial);
  const issue = validateLayout(plan, expanded);
  return (
    <>
      <div className="grid gap-3">
        {zones.map((zone) => (
          <fieldset
            key={zone}
            className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3"
          >
            <legend className="mb-2 font-semibold">
              {zoneLabels[zone]} ·{" "}
              {zone === "waiting" ? (expanded ? "3×2" : "2×2") : "2×1"}
            </legend>
            {(["Row", "Column", "Orientation"] as const).map((field) => {
              const name = zone + field;
              const options =
                field === "Orientation"
                  ? { horizontal: "Horizontal", vertical: "Vertical" }
                  : Object.fromEntries(
                      Array.from(
                        { length: field === "Row" ? 4 : 6 },
                        (_, i) => [String(i + 1), String(i + 1)],
                      ),
                    );
              return (
                <label key={field} className="grid min-w-0 gap-1 text-sm">
                  {zoneLabels[zone]} {field.toLowerCase()}
                  <NativeSelect
                    name={name}
                    value={plan[name] ?? ""}
                    onChange={(event) =>
                      setPlan({ ...plan, [name]: event.target.value })
                    }
                  >
                    <NativeSelectOption value="">Select</NativeSelectOption>
                    {Object.entries(options).map(([key, label]) => (
                      <NativeSelectOption key={key} value={key}>
                        {label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>
      <p role="status" className="text-sm">
        {typeof issue === "string"
          ? issue
          : "All zones fit and circulation is clear."}
      </p>
      <FloorPlan plan={plan} expanded={expanded} title="Kiosk preview" />
    </>
  );
}

export function ArchitectTool({
  tool,
  previous,
  disabled,
  onSubmit,
}: ToolProps) {
  const original = previous.get("plan") ?? {};
  const [choice, setChoice] = useState("retain");
  return (
    <WorkForm
      disabled={disabled}
      onSubmit={onSubmit}
      action={
        tool === "architectDecision"
          ? "Submit capacity response"
          : "Submit work"
      }
    >
      {tool === "architectPlan" && (
        <PlanEditor
          initial={{
            waitingOrientation: "horizontal",
            receptionOrientation: "horizontal",
            storageOrientation: "horizontal",
          }}
          expanded={false}
        />
      )}
      {tool === "architectCompare" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <FloorPlan plan={original} title="Your plan" />
            <FloorPlan plan={west} title="West reception" />
            <FloorPlan plan={north} title="North reception" />
          </div>
          <SelectField
            label="Nearer to the entrance"
            name="nearer"
            options={{ west: "West reception", north: "North reception" }}
          />
          <SelectField
            label="Waiting-to-desk route"
            name="route"
            options={routes}
          />
        </>
      )}
      {tool === "architectDecision" && (
        <>
          <label className="grid min-w-0 gap-2 text-sm font-medium">
            Capacity response
            <NativeSelect
              name="choice"
              value={choice}
              onChange={(event) => setChoice(event.target.value)}
            >
              <NativeSelectOption value="retain">
                Retain the layout
              </NativeSelectOption>
              <NativeSelectOption value="expand">
                Expand waiting
              </NativeSelectOption>
            </NativeSelect>
          </label>
          {choice === "expand" ? (
            <PlanEditor initial={original} expanded />
          ) : (
            <FloorPlan plan={original} title="Retained plan" />
          )}
          <SelectField
            label="Capacity trade-off"
            name="reason"
            options={tradeoffs}
          />
        </>
      )}
    </WorkForm>
  );
}
