"use client";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { GripVertical, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  place,
  primary = order.find((key) => key !== "status" && key),
}: {
  order: readonly string[];
  primary?: string;
  place?: (index: number, key?: string) => void;
}) {
  return (
    <figure className="mx-auto w-full max-w-xs rounded-2xl border-2 border-stone-300 bg-stone-50 p-4">
      <figcaption className="mb-4 text-sm font-semibold">
        Mobile preview
      </figcaption>
      <ol className="grid gap-3" aria-live={place ? "polite" : undefined}>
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
            {place ? (
              <button
                type="button"
                className="w-full min-h-11 rounded text-sm font-semibold focus-visible:outline-current"
                aria-label={`Place in ${slots[index]} slot: ${components[key as Component] ?? "empty"}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  place(
                    index,
                    event.dataTransfer.getData(
                      "application/x-dayone-component",
                    ),
                  );
                }}
                onClick={() => place(index)}
              >
                {components[key as Component] ?? `+ ${slots[index]} slot`}
              </button>
            ) : (
              (components[key as Component] ?? "Empty slot")
            )}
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
  const [selected, setSelected] = useState("status");
  function place(index: number, key = selected) {
    if (!Object.hasOwn(components, key)) return;
    setSelected(key);
    setOrder((current) =>
      current.map((value, i) =>
        i === index ? key : value === key ? current[index] : value,
      ),
    );
  }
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
          <div>
            <h3 className="font-semibold">Component library</h3>
            <p className="my-2 text-sm text-muted-foreground">
              Drag a component onto the phone or select it and tap a slot.
              Moving an existing component swaps slots.
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(components).map(([key, label]) => (
                <Button
                  key={key}
                  type="button"
                  draggable
                  aria-pressed={selected === key}
                  variant={selected === key ? "default" : "outline"}
                  className="cursor-grab"
                  onClick={() => setSelected(key)}
                  onDragStart={(event) => {
                    event.dataTransfer.setData(
                      "application/x-dayone-component",
                      key,
                    );
                    event.dataTransfer.effectAllowed = "move";
                  }}
                >
                  <GripVertical aria-hidden="true" size={16} />
                  {label}
                </Button>
              ))}
            </div>
          </div>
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
            <Wireframe order={order} place={place} />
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
  onPlace,
}: {
  onPlace?: (row: number, column: number) => void;
  plan: Payload;
  expanded?: boolean;
  title: string;
}) {
  const [cursor, setCursor] = useState(0);
  const placed = layout(plan, expanded);
  const colors = {
    waiting: "bg-amber-100",
    reception: "bg-emerald-200",
    storage: "bg-sky-100",
  };
  return (
    <figure className="min-w-0 rounded-lg border border-stone-200 p-3">
      <figcaption className="mb-3 font-semibold">{title}</figcaption>
      <div
        className="grid grid-cols-6 gap-1 text-xs"
        aria-hidden={onPlace ? undefined : true}
      >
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
          const conflict = matches.length > 1 || Boolean(strip && zone);
          const symbol = conflict
            ? "!"
            : zone
              ? zoneLabels[zone][0]
              : index === 0
                ? "E"
                : strip
                  ? "·"
                  : "";
          const style = `grid aspect-square place-items-center rounded-md font-semibold ${conflict ? "bg-red-200 text-red-950" : zone ? colors[zone] : strip ? "bg-stone-300" : "bg-stone-100"}`;
          const occupancy = matches
            .map((entry) => zoneLabels[entry.zone])
            .join(", ");
          if (!onPlace)
            return (
              <span key={index} className={style}>
                {symbol}
              </span>
            );
          return (
            <button
              key={index}
              type="button"
              aria-label={`Row ${row}, column ${column}, ${strip ? "circulation " : ""}${occupancy || "empty"}${conflict ? ", conflict" : ""}`}
              className={style + " hover:ring-2 hover:ring-emerald-700"}
              tabIndex={index === cursor ? 0 : -1}
              onFocus={() => setCursor(index)}
              onKeyDown={(event) => {
                const offsets: Record<string, number> = {
                  ArrowUp: -6,
                  ArrowDown: 6,
                  ArrowLeft: column === 1 ? 0 : -1,
                  ArrowRight: column === 6 ? 0 : 1,
                };
                const offset = offsets[event.key];
                if (offset === undefined) return;
                event.preventDefault();
                const cells =
                  event.currentTarget.parentElement?.querySelectorAll("button");
                cells?.[index + offset]?.focus();
              }}
              onClick={() => onPlace(row, column)}
            >
              {symbol || "+"}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs">
        E entrance · W waiting · R reception · S storage · ! conflict
        {onPlace && " · Arrow keys move, Enter places."}
      </p>
      <ul
        className="mt-2 space-y-1 text-sm"
        aria-live={onPlace ? "polite" : undefined}
      >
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
  const [active, setActive] = useState<(typeof zones)[number]>("waiting");
  const orientation = active + "Orientation";
  function placeZone(row: number, column: number) {
    setPlan({
      ...plan,
      [active + "Row"]: String(row),
      [active + "Column"]: String(column),
      [orientation]: plan[orientation] || "horizontal",
    });
  }
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {zones.map((zone) => (
          <Button
            type="button"
            key={zone}
            variant={active === zone ? "default" : "outline"}
            aria-pressed={active === zone}
            onClick={() => setActive(zone)}
          >
            {zoneLabels[zone]}
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setPlan({
              ...plan,
              [orientation]:
                plan[orientation] === "vertical" ? "horizontal" : "vertical",
            })
          }
        >
          <RotateCw size={16} aria-hidden="true" />
          Rotate {zoneLabels[active]}
        </Button>
      </div>
      <p className="text-sm">
        Select the top-left cell to place or move {zoneLabels[active]} (
        {plan[orientation] || "horizontal"}). Keep the dotted path clear.
      </p>
      <div className="mx-auto w-full max-w-md">
        <FloorPlan
          plan={plan}
          expanded={expanded}
          title="Kiosk preview"
          onPlace={placeZone}
        />
        <p
          role="status"
          className="mt-3 rounded-lg bg-stone-100 p-3 text-sm font-medium"
        >
          {typeof issue === "string"
            ? issue
            : "All zones fit and circulation is clear."}
        </p>
      </div>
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
