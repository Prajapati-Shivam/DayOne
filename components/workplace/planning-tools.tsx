"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  acceptedPlan,
  backlog,
  capacity,
  deferralReasons,
  followUps,
  releaseOutcomes,
  releaseSignals,
  revisionReasons,
  showPlan,
  totalPoints,
  type BacklogItem,
} from "@/lib/simulation/product";
import {
  analysisRows,
  caveatLabels,
  deliveryRows,
  describeRate,
  findingLabels,
  publicationOptions,
  rates,
  regionalRates,
  verificationOptions,
} from "@/lib/simulation/analyst";
import {
  measures,
  packages,
  pilotReasons,
  recommendations,
} from "@/lib/simulation/marketing";
import type { Payload } from "@/lib/simulation/engine";
import { SelectField } from "./developer-tools";

type ToolProps = {
  tool: string;
  previous: ReadonlyMap<string, Payload>;
  disabled: boolean;
  onSubmit: (payload: Payload) => void;
};

function WorkForm({
  children,
  disabled,
  onSubmit,
  action = "Submit work",
}: {
  children: ReactNode;
  disabled: boolean;
  onSubmit: ToolProps["onSubmit"];
  action?: string;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(
      Object.fromEntries(
        [...new FormData(event.currentTarget)].map(([key, value]) => [
          key,
          String(value),
        ]),
      ),
    );
  }
  return (
    <form onSubmit={submit}>
      <fieldset className="grid gap-5" disabled={disabled}>
        <legend className="sr-only">Submit work</legend>
        {children}
        <Button type="submit" className="justify-self-start">
          {action}
        </Button>
      </fieldset>
    </form>
  );
}

function NumberField({ label, name }: { label: string; name: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <input
        className="min-w-0 rounded-md border border-stone-400 p-2.5"
        name={name}
        type="number"
        step="any"
        required
      />
    </label>
  );
}

const initialItems = ["normalization", "validation", "copy", "export"] as const;
function PlanPicker({
  items,
  change,
  revised,
}: {
  items: BacklogItem[];
  change: (items: BacklogItem[]) => void;
  revised: boolean;
}) {
  const available: BacklogItem[] = revised
    ? [...initialItems, "help"]
    : [...initialItems];
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 font-semibold">Release scope</legend>
      <input type="hidden" name="items" value={items.join(",")} />
      {available.map((key) => (
        <label key={key} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={items.includes(key)}
            onChange={(event) =>
              change(
                event.target.checked
                  ? [...items, key]
                  : items.filter((item) => item !== key),
              )
            }
          />
          {backlog[key].label} · {backlog[key].cost}{" "}
          {backlog[key].cost === 1 ? "point" : "points"}
        </label>
      ))}
      <p role="status" className="mt-2 text-sm">
        {capacity - totalPoints(items)} points remaining.
        {items.includes("validation") &&
          !items.includes("normalization") &&
          " Address validation requires address normalization."}
      </p>
    </fieldset>
  );
}

export function ProductTool({ tool, previous, disabled, onSubmit }: ToolProps) {
  const original = acceptedPlan(previous);
  const [items, setItems] = useState<BacklogItem[]>(original);
  const [branch, setBranch] = useState("keep");
  return (
    <WorkForm
      disabled={disabled}
      onSubmit={onSubmit}
      action={
        tool === "productDecision" ? "Submit release response" : "Submit work"
      }
    >
      {tool === "productBacklog" && (
        <PlanPicker items={items} change={setItems} revised={false} />
      )}
      {tool === "productUpdate" && (
        <>
          <p className="text-sm">
            <strong>Accepted release scope:</strong> {showPlan(original)}
          </p>
          <SelectField
            label="Release outcome"
            name="outcome"
            options={releaseOutcomes}
          />
          <SelectField
            label="Success signal"
            name="signal"
            options={releaseSignals}
          />
          <SelectField
            label="Deferred item"
            name="deferred"
            options={Object.fromEntries(
              initialItems
                .filter((key) => !original.includes(key))
                .map((key) => [key, backlog[key].label]),
            )}
          />
          <SelectField
            label="Reason for deferring"
            name="reason"
            options={deferralReasons}
          />
        </>
      )}
      {tool === "productDecision" && (
        <>
          <label className="grid gap-2 text-sm font-medium">
            Release response
            <select
              className="rounded-md border border-stone-400 p-2.5"
              name="choice"
              value={branch}
              onChange={(event) => setBranch(event.target.value)}
            >
              <option value="keep">Keep the original plan</option>
              <option value="revise">Revise the plan</option>
            </select>
          </label>
          {branch === "revise" ? (
            <PlanPicker items={items} change={setItems} revised />
          ) : (
            <input type="hidden" name="items" value="" />
          )}
          {branch === "revise" && (
            <p className="text-sm">
              Displaced from the original plan:{" "}
              {showPlan(original.filter((item) => !items.includes(item))) ||
                "None"}
              .
            </p>
          )}
          <SelectField
            label="Reason for the response"
            name="reason"
            options={revisionReasons}
          />
          <SelectField label="Follow-up" name="followUp" options={followUps} />
        </>
      )}
    </WorkForm>
  );
}

function DeliveryTable() {
  const [deduplicate, setDeduplicate] = useState(false);
  const [trim, setTrim] = useState(false);
  const [filter, setFilter] = useState("");
  const rows = deliveryRows(deduplicate, trim);
  const visible = rows.filter((row) => !filter || row.region === filter);
  return (
    <>
      <fieldset className="grid gap-2 text-sm">
        <legend className="mb-2 font-semibold">Cleaning rules</legend>
        <input
          type="hidden"
          name="deduplicate"
          value={deduplicate ? "yes" : "no"}
        />
        <input type="hidden" name="trim" value={trim ? "yes" : "no"} />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={deduplicate}
            onChange={(event) => setDeduplicate(event.target.checked)}
          />{" "}
          Remove duplicate delivery IDs
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={trim}
            onChange={(event) => setTrim(event.target.checked)}
          />{" "}
          Trim region labels
        </label>
      </fieldset>
      <label className="grid gap-2 text-sm font-medium">
        Filter region
        <select
          className="rounded-md border border-stone-400 p-2.5"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="">All regions</option>
          <option>East</option>
          <option>West</option>
          <option>North</option>
        </select>
      </label>
      {filter && (
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={() => setFilter("")}
        >
          Reset filter
        </Button>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="mb-2 text-left font-semibold">
            Visible delivery records
          </caption>
          <thead>
            <tr>
              <th scope="col">Delivery</th>
              <th scope="col">Region</th>
              <th scope="col">Outcome</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row, index) => (
              <tr
                key={`${row.id}-${index}`}
                className="border-t border-stone-200"
              >
                <th scope="row" className="py-1.5 font-normal">
                  {row.id}
                </th>
                <td>
                  {row.region.trim() === row.region
                    ? row.region
                    : `“${row.region}” (extra spaces)`}
                </td>
                <td>{row.outcome}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div role="status" className="grid gap-1 text-sm">
        {visible.length ? (
          regionalRates(visible)
            .filter((row) => !filter || row.region === filter)
            .map((row) => (
              <p key={row.region}>
                {row.region}: {describeRate(row)}
              </p>
            ))
        ) : (
          <p>No matching deliveries. {describeRate(rates(visible))}.</p>
        )}
      </div>
    </>
  );
}

export function AnalystTool({ tool, previous, disabled, onSubmit }: ToolProps) {
  const [metric, setMetric] = useState("rate");
  const chart = regionalRates(analysisRows(previous.get("clean")));
  return (
    <WorkForm
      disabled={disabled}
      onSubmit={onSubmit}
      action={
        tool === "analystDecision"
          ? "Submit publication decision"
          : "Submit work"
      }
    >
      {tool === "analystClean" && (
        <>
          <DeliveryTable />
          {["East", "West"].map((region) => (
            <fieldset key={region} className="grid gap-3 sm:grid-cols-3">
              <legend className="mb-2 font-semibold">{region} answers</legend>
              <NumberField
                label={`${region} late deliveries`}
                name={`${region.toLowerCase()}Late`}
              />
              <NumberField
                label={`${region} known outcomes`}
                name={`${region.toLowerCase()}Known`}
              />
              <NumberField
                label={`${region} late rate (%)`}
                name={`${region.toLowerCase()}Rate`}
              />
            </fieldset>
          ))}
        </>
      )}
      {tool === "analystFinding" && (
        <>
          <label className="grid gap-2 text-sm font-medium">
            Chart metric
            <select
              className="rounded-md border border-stone-400 p-2.5"
              name="metric"
              value={metric}
              onChange={(event) => setMetric(event.target.value)}
            >
              <option value="rate">Late rate (%)</option>
              <option value="volume">Late delivery count</option>
            </select>
          </label>
          <figure
            aria-label={
              metric === "rate"
                ? "Regional late-rate comparison"
                : "Regional late-delivery count comparison"
            }
            className="grid gap-3 rounded-md border border-stone-200 p-4"
          >
            <figcaption>
              {metric === "rate"
                ? "Late rate on a 0–100% scale"
                : "Late deliveries on a 0–11 scale"}
            </figcaption>
            {chart.map((row) => (
              <div key={row.region}>
                <span className="text-sm">
                  {row.region}:{" "}
                  {metric === "rate"
                    ? describeRate(row)
                    : `${row.late} late deliveries`}
                </span>
                <div
                  aria-hidden="true"
                  className="mt-1 h-3 rounded bg-stone-100"
                >
                  <div
                    className="h-full rounded bg-emerald-700"
                    style={{
                      width: `${metric === "rate" ? (row.rate ?? 0) : (row.late / 11) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </figure>
          <SelectField label="Finding" name="finding" options={findingLabels} />
          <SelectField label="Caveat" name="caveat" options={caveatLabels} />
        </>
      )}
      {tool === "analystDecision" && (
        <>
          <div className="text-sm">
            {regionalRates(deliveryRows(true, true, true)).map((row) => (
              <p key={row.region}>
                {row.region}: {describeRate(row)}
              </p>
            ))}
          </div>
          <SelectField
            label="Publication decision"
            name="choice"
            options={publicationOptions}
          />
          <NumberField label="Updated East known outcomes" name="denominator" />
          <SelectField
            label="Publication follow-up"
            name="followUp"
            options={verificationOptions}
          />
        </>
      )}
    </WorkForm>
  );
}

function CampaignAllocation({ budget }: { budget: number }) {
  const [senders, setSenders] = useState("0");
  const [merchants, setMerchants] = useState("0");
  return (
    <>
      {(
        [
          ["senders", senders, setSenders, "search"],
          ["merchants", merchants, setMerchants, "newsletter"],
        ] as const
      ).map(([key, credits, setCredits, channel]) => (
        <fieldset key={key} className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 font-semibold">{packages[key].label}</legend>
          <SelectField
            label={`${packages[key].label} channel`}
            name={`${key}Channel`}
            options={{ search: "Search", newsletter: "Newsletter" }}
            initial={channel}
          />
          <label className="grid gap-1.5 text-sm font-medium">
            {packages[key].label} allocation
            <select
              className="rounded-md border border-stone-400 p-2.5"
              name={key}
              value={credits}
              onChange={(event) => setCredits(event.target.value)}
            >
              <option value="0">No package</option>
              <option value="150">Half package · 150 credits</option>
              <option value="300">Full package · 300 credits</option>
            </select>
          </label>
        </fieldset>
      ))}
      <p role="status" className="text-sm">
        {budget - Number(senders) - Number(merchants)} credits remaining.
      </p>
    </>
  );
}

export function MarketingTool({ tool, disabled, onSubmit }: ToolProps) {
  return (
    <WorkForm
      disabled={disabled}
      onSubmit={onSubmit}
      action={
        tool === "marketingDecision" ? "Submit launch decision" : "Submit work"
      }
    >
      {tool === "marketingBudget" && <CampaignAllocation budget={600} />}
      {tool === "marketingPilot" && (
        <>
          <table className="w-full text-left text-sm">
            <caption className="mb-2 text-left font-semibold">
              Pilot performance
            </caption>
            <thead>
              <tr>
                <th scope="col">Audience</th>
                <th scope="col">Spend</th>
                <th scope="col">Signups</th>
              </tr>
            </thead>
            <tbody>
              {Object.values(packages).map((row) => (
                <tr key={row.label} className="border-t border-stone-200">
                  <th scope="row" className="py-2 font-normal">
                    {row.label}
                  </th>
                  <td>{row.spend} credits</td>
                  <td>{row.signups}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <NumberField label="Senders cost per signup" name="sendersCost" />
          <NumberField label="Merchants cost per signup" name="merchantsCost" />
          <SelectField
            label="Recommended audience"
            name="recommendation"
            options={recommendations}
          />
          <SelectField
            label="Pilot rationale"
            name="reason"
            options={pilotReasons}
          />
        </>
      )}
      {tool === "marketingDecision" && (
        <>
          <SelectField
            label="Launch approach"
            name="choice"
            options={{
              focused: "Focus on one audience",
              split: "Split across two audiences",
            }}
          />
          <CampaignAllocation budget={300} />
          <SelectField
            label="Next measurement"
            name="measure"
            options={measures}
          />
        </>
      )}
    </WorkForm>
  );
}
