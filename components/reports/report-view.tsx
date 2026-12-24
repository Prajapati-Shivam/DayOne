"use client";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import type { Report } from "@/lib/simulation/engine";
import { saveReflection } from "@/lib/simulation/storage";

function formatRating(value: number | null) {
  return value === null ? "Skipped" : `${value}/5`;
}

function ReflectionForm({
  report,
  onUpdate,
  memoryOnly,
}: {
  report: Report;
  onUpdate: (report: Report) => void;
  memoryOnly: boolean;
}) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const read = (name: string) =>
      data.get(name) === "" ? null : Number(data.get(name));
    const ratings = {
      enjoyment: read("enjoyment"),
      confidence: read("confidence"),
    };
    setBusy(true);
    setStatus("");
    try {
      if (memoryOnly) {
        onUpdate({
          ...report,
          reflection: { ...ratings, revision: report.reflection.revision + 1 },
        });
        setStatus("Ratings kept in this tab until you leave or reload.");
      } else {
        const result = await saveReflection(report, ratings);
        onUpdate(result.report);
        setStatus(
          result.conflict
            ? "Another tab changed these ratings. The latest values are shown."
            : "Reflection saved.",
        );
      }
    } catch {
      setStatus(
        "Could not save your ratings. Check browser storage and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="rounded-lg bg-emerald-50 p-4">
      <fieldset
        key={report.reflection.revision}
        disabled={busy}
        className="grid min-w-0 gap-3"
      >
        <legend className="mb-2 font-semibold">Your reflection</legend>
        <p className="text-sm">
          Optional. Rate each from 1 (low) to 5 (high). Your answers stay
          separate from the rubric.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["enjoyment", "confidence"] as const).map((name) => (
            <label key={name} className="grid gap-1 text-sm font-medium">
              {name === "enjoyment" ? "Enjoyment" : "Confidence"}
              <NativeSelect
                name={name}
                defaultValue={report.reflection[name] ?? ""}
              >
                <NativeSelectOption value="">Skipped</NativeSelectOption>
                {[1, 2, 3, 4, 5].map((value) => (
                  <NativeSelectOption key={value} value={value}>
                    {value}/5
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
          ))}
        </div>
        <Button type="submit" className="justify-self-start">
          Save reflection
        </Button>
      </fieldset>
      <p role="status" className="mt-2 text-sm">
        {status}
      </p>
    </form>
  );
}

export function ReportView({
  report,
  onUpdate,
  memoryOnly = false,
}: {
  report: Report;
  onUpdate?: (report: Report) => void;
  memoryOnly?: boolean;
}) {
  return (
    <section className="grid gap-4">
      <h2 className="text-2xl font-semibold">{report.title}</h2>
      <p>{report.summary}</p>
      {onUpdate ? (
        <ReflectionForm
          report={report}
          onUpdate={onUpdate}
          memoryOnly={memoryOnly}
        />
      ) : (
        <div className="grid gap-1 text-sm">
          <p>Enjoyment: {formatRating(report.reflection.enjoyment)}</p>
          <p>Confidence: {formatRating(report.reflection.confidence)}</p>
        </div>
      )}
      <p className="text-sm text-stone-600">
        Each criterion has two checks worth one point each. This describes your
        work in this simulation.
      </p>
      {report.artifacts.map((artifact) => (
        <article
          key={artifact.criterion}
          className="rounded-md border border-stone-200 p-4"
        >
          <h3 className="font-semibold">
            {artifact.criterion} ·{" "}
            {artifact.checks.filter((item) => item.passed).length}/2
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {artifact.values.map((value, index) => (
              <li key={index}>{value}</li>
            ))}
          </ul>
          <ul className="mt-3 space-y-1 text-sm">
            {artifact.checks.map((item) => (
              <li key={item.explanation}>
                <strong>{item.passed ? "Met" : "Try next time"}:</strong>{" "}
                {item.explanation}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
