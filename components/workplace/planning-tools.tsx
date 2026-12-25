"use client";

import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useState } from "react";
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
import { SelectField, WorkForm, type ToolProps } from "./fields";

function NumberField({ label, name }: { label: string; name: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <Input name={name} type="number" step="any" required />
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
      <div className="mb-2 rounded-xl bg-emerald-950 p-4 text-white">
        <p className="mb-2 font-medium">
          Sprint capacity · {totalPoints(items)} / {capacity} points
        </p>
        <div className="grid grid-cols-6 gap-1" aria-hidden="true">
          {Array.from({ length: capacity }, (_, i) => (
            <span
              key={i}
              className={`h-2 rounded ${totalPoints(items) > capacity ? "bg-orange-300" : i < totalPoints(items) ? "bg-lime-200" : "bg-white/25"}`}
            />
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {available.map((key) => (
          <label
            key={key}
            className="grid cursor-pointer grid-cols-[auto_1fr] items-start gap-2 rounded-xl border border-border p-4 text-sm has-checked:border-emerald-600 has-checked:bg-emerald-50"
          >
            <span className="col-span-2 text-xs font-semibold text-emerald-900">
              {items.includes(key)
                ? `In scope · Priority ${items.indexOf(key) + 1}`
                : "Backlog"}
            </span>
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-emerald-800"
              checked={items.includes(key)}
              onChange={(event) =>
                change(
                  event.target.checked
                    ? [...items, key]
                    : items.filter((item) => item !== key),
                )
              }
            />
            <span className="font-semibold">
              {backlog[key].label} · {backlog[key].cost}{" "}
              {backlog[key].cost === 1 ? "point" : "points"}
            </span>
            {key === "validation" && (
              <span className="col-span-2 text-xs">
                Depends on address normalization
              </span>
            )}
          </label>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Select in priority order. Deselect and add again to move an item to the
        end.
      </p>
      <p role="status" className="mt-2 text-sm font-semibold">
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
            <NativeSelect
              name="choice"
              value={branch}
              onChange={(event) => setBranch(event.target.value)}
            >
              <NativeSelectOption value="keep">
                Keep the original plan
              </NativeSelectOption>
              <NativeSelectOption value="revise">
                Revise the plan
              </NativeSelectOption>
            </NativeSelect>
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
  type Column = "id" | "region" | "outcome";
  const [sort, setSort] = useState<{ key: Column; ascending: boolean }>({
    key: "id",
    ascending: true,
  });
  const visible = rows
    .filter((row) => !filter || row.region === filter)
    .sort(
      (a, b) =>
        a[sort.key].localeCompare(b[sort.key]) * (sort.ascending ? 1 : -1),
    );
  const raw = deliveryRows(false, false);
  const trimmed = raw.filter((row) => row.region !== row.region.trim()).length;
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
        <NativeSelect
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <NativeSelectOption value="">All regions</NativeSelectOption>
          <NativeSelectOption>East</NativeSelectOption>
          <NativeSelectOption>West</NativeSelectOption>
          <NativeSelectOption>North</NativeSelectOption>
        </NativeSelect>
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
      <div
        role="status"
        className="grid grid-cols-3 gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-950"
      >
        <p>
          <strong className="block text-xl">{visible.length}</strong>Visible
          rows
        </p>
        <p>
          <strong className="block text-xl">{raw.length - rows.length}</strong>
          Duplicates removed
        </p>
        <p>
          <strong className="block text-xl">{trim ? trimmed : 0}</strong>Labels
          trimmed
        </p>
      </div>
      <div
        className="min-w-0 overflow-x-auto rounded-lg border border-border"
        tabIndex={0}
        role="region"
        aria-label="Delivery spreadsheet"
      >
        <table className="w-full text-left text-sm">
          <caption className="mb-2 text-left font-semibold">
            Visible delivery records
          </caption>
          <thead>
            <tr>
              {(["id", "region", "outcome"] as const).map((key) => (
                <th
                  className="bg-stone-100"
                  key={key}
                  scope="col"
                  aria-sort={
                    key !== sort.key
                      ? "none"
                      : sort.ascending
                        ? "ascending"
                        : "descending"
                  }
                >
                  <button
                    type="button"
                    className="min-h-11 px-2 font-semibold"
                    onClick={() =>
                      setSort({
                        key,
                        ascending: key !== sort.key || !sort.ascending,
                      })
                    }
                  >
                    {
                      { id: "Delivery", region: "Region", outcome: "Outcome" }[
                        key
                      ]
                    }{" "}
                    <span aria-hidden="true">
                      {sort.key !== key ? "↕" : sort.ascending ? "↑" : "↓"}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, index) => (
              <tr
                key={`${row.id}-${index}`}
                className="border-t border-stone-200 even:bg-stone-50 hover:bg-emerald-50 [&>*]:border-r [&>*]:border-border [&>*]:px-2"
              >
                <th scope="row" className="py-1.5 font-normal">
                  {row.id}
                </th>
                <td>
                  {row.region.trim() === row.region
                    ? row.region
                    : `“${row.region}” (extra spaces)`}
                </td>
                <td
                  className={
                    row.outcome === "late" ? "font-semibold text-amber-900" : ""
                  }
                >
                  {row.outcome}
                </td>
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
            <NativeSelect
              name="metric"
              value={metric}
              onChange={(event) => setMetric(event.target.value)}
            >
              <NativeSelectOption value="rate">
                Late rate (%)
              </NativeSelectOption>
              <NativeSelectOption value="volume">
                Late delivery count
              </NativeSelectOption>
            </NativeSelect>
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
  const spent = Number(senders) + Number(merchants);
  return (
    <>
      <div className="grid gap-3 rounded-xl bg-emerald-950 p-5 text-white">
        <h3 className="font-semibold">
          Campaign budget · {spent} / {budget} credits
        </h3>
        <div
          className="flex h-4 overflow-hidden rounded-full bg-white/20"
          aria-hidden="true"
        >
          <span
            className="bg-lime-200"
            style={{
              width: `${(100 * Number(senders)) / Math.max(budget, spent)}%`,
            }}
          />
          <span
            className="bg-sky-300"
            style={{
              width: `${(100 * Number(merchants)) / Math.max(budget, spent)}%`,
            }}
          />
        </div>
        <p className="flex flex-wrap gap-4 text-sm">
          <span className="text-lime-200">Senders · {senders}</span>
          <span className="text-sky-200">Merchants · {merchants}</span>
        </p>
        {spent > budget && (
          <p className="text-amber-200">
            Over budget by {spent - budget} credits
          </p>
        )}
      </div>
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
            <NativeSelect
              name={key}
              value={credits}
              onChange={(event) => setCredits(event.target.value)}
            >
              <NativeSelectOption value="0">No package</NativeSelectOption>
              <NativeSelectOption value="150">
                Half package · 150 credits
              </NativeSelectOption>
              <NativeSelectOption value="300">
                Full package · 300 credits
              </NativeSelectOption>
            </NativeSelect>
          </label>
          <input
            type="range"
            aria-label={`${packages[key].label} credits`}
            min={0}
            max={300}
            step={150}
            value={credits}
            onChange={(event) => setCredits(event.target.value)}
            className="h-8 w-full accent-emerald-800 sm:col-span-2"
          />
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
                  <td>
                    {row.signups}
                    <div
                      aria-hidden="true"
                      className="mt-1 h-2 rounded bg-stone-100"
                    >
                      <div
                        className="h-2 rounded bg-emerald-700"
                        style={{
                          width: `${(row.signups / Math.max(...Object.values(packages).map((item) => item.signups))) * 100}%`,
                        }}
                      />
                    </div>
                  </td>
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
