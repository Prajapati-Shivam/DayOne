"use client";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useState, type FormEvent } from "react";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Report } from "@/lib/simulation/engine";
import { saveReflection } from "@/lib/simulation/storage";

export function formatRating(value: number | null) {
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

function ReviewSummary({ report }: { report: Report }) {
  const strengths = report.artifacts.flatMap((activity) =>
    activity.checks.filter((check) => check.passed),
  );
  const practice = report.artifacts.filter((activity) =>
    activity.checks.some((check) => !check.passed),
  );
  return (
    <div className="grid gap-3 text-sm">
      <div className="rounded-xl border border-border p-4">
        <h3 className="mb-3 font-semibold">Completed activities</h3>
        <ol className="grid gap-3">
          {report.artifacts.map((activity) => (
            <li
              key={activity.criterion}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <span>{activity.criterion}</span>
              <span className="flex items-center gap-1">
                {activity.checks.map((check, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    className={`h-2 w-6 rounded-full ${check.passed ? "bg-emerald-700" : "bg-stone-200"}`}
                  />
                ))}
                <span className="ml-1 tabular-nums">
                  {activity.checks.filter((check) => check.passed).length} of 2
                  met
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="grid gap-3 @lg:grid-cols-2">
        <section className="rounded-xl bg-emerald-50 p-4">
          <h3 className="font-semibold text-emerald-950">
            Strengths demonstrated
          </h3>
          {strengths.length ? (
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {strengths.map((item) => (
                <li key={item.explanation}>{item.explanation}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">
              No checks met yet. Start with the first suggestion below.
            </p>
          )}
        </section>
        <section className="rounded-xl bg-amber-50 p-4">
          <h3 className="font-semibold text-amber-950">
            Areas for improvement
          </h3>
          {practice.length ? (
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {practice.map((item) => (
                <li key={item.criterion}>{item.criterion}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">All checks were met in this workday.</p>
          )}
        </section>
      </div>
      <p className="rounded-xl bg-stone-100 p-4 leading-relaxed">
        <strong>Practice next</strong>{" "}
        {practice.length
          ? `Retry “${practice[0].criterion}”. Use the missed checks below to revise your submission, then compare the two reports.`
          : "Replay the event with the other decision. Compare the handoffs and explain which trade-off you would choose."}
      </p>
    </div>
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
    <section className="@container grid min-w-0 gap-4 wrap-anywhere">
      <div className="rounded-xl bg-primary p-5 text-primary-foreground">
        <h2 className="text-2xl font-semibold tracking-tight">
          {report.title}
        </h2>
        <p className="mt-2 leading-relaxed text-emerald-50">{report.summary}</p>
      </div>
      <ReviewSummary report={report} />
      {onUpdate ? (
        <ReflectionForm
          report={report}
          onUpdate={onUpdate}
          memoryOnly={memoryOnly}
        />
      ) : (
        <div className="flex flex-wrap gap-2 text-sm font-medium">
          <p className="rounded-lg bg-emerald-50 px-3 py-2">
            Enjoyment: {formatRating(report.reflection.enjoyment)}
          </p>
          <p className="rounded-lg bg-emerald-50 px-3 py-2">
            Confidence: {formatRating(report.reflection.confidence)}
          </p>
        </div>
      )}
      <h3 className="text-lg font-semibold">Decision-by-decision feedback</h3>
      <p className="text-sm text-stone-600">
        Each criterion has two checks worth one point each. This describes your
        work in this simulation. Career suitability is outside the scope of this
        report.
      </p>
      {report.artifacts.map((artifact) => (
        <article
          key={artifact.criterion}
          className="rounded-xl border border-border p-4"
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
          <ul className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
            {artifact.checks.map((item) => (
              <li key={item.explanation} className="flex items-start gap-2">
                {item.passed ? (
                  <CheckCircle2
                    className="mt-0.5 shrink-0 text-emerald-700"
                    size={16}
                    aria-hidden="true"
                  />
                ) : (
                  <CircleDashed
                    className="mt-0.5 shrink-0 text-amber-800"
                    size={16}
                    aria-hidden="true"
                  />
                )}
                <span>
                  <strong>{item.passed ? "Met" : "Try next time"}:</strong>{" "}
                  {item.explanation}
                </span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
