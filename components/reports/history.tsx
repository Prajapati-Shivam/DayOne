"use client";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import Link from "next/link";
import { ArrowRight, Check, Code2, Compass, FileText } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wordmark } from "@/components/wordmark";
import { careers, isWorkspaceSlot } from "@/lib/simulation/catalog";
import { HistoryStatus, useHistory, type History } from "./use-history";
import type { Report } from "@/lib/simulation/engine";
import { formatRating, ReportView } from "./report-view";

function reportLabel(report: Report) {
  const date = new Date(report.completedAt).toLocaleString();
  return `${report.role} · ${report.title} · ${date}`;
}

function ReportPicker({
  label,
  reports,
  exclude,
  value,
  onChange,
}: {
  label: string;
  reports: Report[];
  exclude?: string;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label className="grid min-w-0 gap-2 font-medium">
      {label}
      <NativeSelect
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {reports.map(
          (report, index) =>
            report.runId !== exclude && (
              <NativeSelectOption key={report.runId} value={report.runId}>
                {index + 1}. {reportLabel(report)}
              </NativeSelectOption>
            ),
        )}
      </NativeSelect>
    </label>
  );
}

function ComparisonSetup({ history }: { history: History }) {
  const [saved] = history.reports;
  const active = history.slots.filter(
    (slot) => typeof slot === "string" && isWorkspaceSlot(slot),
  );
  const otherWorkdays = active.filter(
    (slot) => saved || slot !== "developer-demo",
  );
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Card className="gap-4 p-6 sm:p-8">
          <div className="flex items-center gap-3 text-sm font-semibold text-emerald-900">
            <span className="grid size-11 place-items-center rounded-xl bg-emerald-100">
              {saved ? (
                <Check aria-hidden="true" />
              ) : (
                <Code2 aria-hidden="true" />
              )}
            </span>
            First report
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {saved ? saved.role : "Guided Developer demo"}
          </h2>
          <p className="leading-relaxed text-muted-foreground">
            {saved ? (
              <>
                {saved.title}
                <span className="mt-2 block text-sm">
                  Completed {new Date(saved.completedAt).toLocaleDateString()} ·
                  Enjoyment {formatRating(saved.reflection.enjoyment)} ·
                  Confidence {formatRating(saved.reflection.confidence)}
                </span>
              </>
            ) : (
              "Follow hints as you fix a shipping rule, test checkout, and decide how to release the change."
            )}
          </p>
          <Button asChild className="mt-auto self-start">
            {saved ? (
              <Link
                href={`/report/${saved.runId}`}
                aria-label={`Open report for ${reportLabel(saved)}`}
              >
                Open report <ArrowRight size={17} aria-hidden="true" />
              </Link>
            ) : (
              <Link href="/work/developer-demo">
                {active.includes("developer-demo")
                  ? "Resume guided Developer demo"
                  : "Start guided demo"}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            )}
          </Button>
        </Card>
        <Card className="gap-4 p-6 sm:p-8">
          <div className="flex items-center gap-3 text-sm font-semibold text-emerald-900">
            <span className="grid size-11 place-items-center rounded-xl bg-lime-100">
              <Compass aria-hidden="true" />
            </span>
            Second report
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {saved ? "Choose your next workday" : "Explore a profession"}
          </h2>
          <p className="leading-relaxed text-muted-foreground">
            Try another career or repeat a workday with different choices. Each
            takes about 15 minutes.
          </p>
          <Button
            asChild
            variant={saved ? "default" : "outline"}
            className="mt-auto self-start"
          >
            <Link href="/#professions">
              Explore careers <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </Button>
        </Card>
      </div>
      {otherWorkdays.length > 0 && (
        <section className="mt-7">
          <h2 className="mb-3 text-lg font-semibold">Workdays in progress</h2>
          <div className="flex flex-wrap gap-3">
            {otherWorkdays.map((slot) => (
              <Button key={slot} asChild variant="outline">
                <Link href={`/work/${slot}`}>
                  Resume{" "}
                  {slot === "developer-demo"
                    ? "guided Developer demo"
                    : careers[slot].scenario.role}
                </Link>
              </Button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function CareerHistory({ history }: { history: History }) {
  const active = history.slots.filter(
    (slot) => typeof slot === "string" && isWorkspaceSlot(slot),
  );
  const reports = history.reports;
  const roles = new Set([
    ...reports.map((report) => report.role),
    ...active.map(
      (slot) =>
        careers[slot === "developer-demo" ? "developer" : slot].scenario.role,
    ),
  ]);
  return (
    <section className="mb-7 grid min-w-0 gap-3" aria-label="Career history">
      <h2 className="text-xl font-semibold tracking-tight">
        Explored professions · {roles.size}
      </h2>
      {active.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {active.map((slot) => (
            <Button asChild variant="outline" key={slot}>
              <Link href={`/work/${slot}`}>
                Resume{" "}
                {slot === "developer-demo"
                  ? "guided Developer demo"
                  : careers[slot].scenario.role}
              </Link>
            </Button>
          ))}
        </div>
      )}
      <div className="divide-y divide-border rounded-xl border border-border bg-white">
        {reports.map((report) => (
          <Link
            key={report.runId}
            href={`/report/${report.runId}`}
            className="grid gap-2 px-4 py-3 text-sm hover:bg-emerald-50 focus-visible:outline-2 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center"
          >
            <span className="font-semibold">
              {report.role}
              {report.slot === "developer-demo" ? " · Guided" : ""}
            </span>
            <span>
              {report.title}
              <span className="block text-xs text-muted-foreground">
                Completed {new Date(report.completedAt).toLocaleString()}
              </span>
            </span>
            <span className="text-muted-foreground">
              Enjoyment {formatRating(report.reflection.enjoyment)} · Confidence{" "}
              {formatRating(report.reflection.confidence)}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              View report <ArrowRight size={16} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HistoryPage({ runId }: { runId?: string }) {
  const { history, unavailable, setHistory } = useHistory();
  const [left, setLeft] = useState<string>();
  const [right, setRight] = useState<string>();
  const reports = history?.reports ?? [];
  const selected = reports.find((report) => report.runId === runId);
  const first = reports.find((report) => report.runId === left) ?? reports[0];
  const remaining = reports.filter((report) => report.runId !== first?.runId);
  const second =
    remaining.find((report) => report.runId === right) ?? remaining[0];
  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <nav
        className="mb-8 flex flex-wrap items-center justify-between gap-4 text-sm font-semibold text-emerald-900"
        aria-label="Report navigation"
      >
        <Wordmark />
        <div className="flex gap-5 underline-offset-4">
          <Link className="hover:underline" href="/#professions">
            Careers
          </Link>
          {runId && (
            <Link className="hover:underline" href="/compare">
              Compare reports
            </Link>
          )}
        </div>
      </nav>
      {runId ? (
        <h1 className="mb-6 text-4xl font-semibold tracking-tight">
          Workday report
        </h1>
      ) : (
        <header className="mb-6 flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-primary p-6 text-primary-foreground sm:p-9">
          <div className="max-w-xl">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              Compare reports
            </h1>
            <p className="mt-3 leading-relaxed text-emerald-50">
              See how your decisions, feedback, and reflections differ across
              two workdays.
            </p>
          </div>
          {history && reports.length < 2 && (
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-5 py-4">
              <FileText className="text-lime-200" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  {reports.length} of 2 reports ready
                </p>
                <div
                  className="mt-2 grid grid-cols-2 gap-1.5"
                  aria-hidden="true"
                >
                  <span
                    className={
                      reports.length
                        ? "h-1.5 rounded-full bg-lime-200"
                        : "h-1.5 rounded-full bg-white/30"
                    }
                  />
                  <span className="h-1.5 rounded-full bg-white/30" />
                </div>
              </div>
            </div>
          )}
        </header>
      )}
      <HistoryStatus history={history} unavailable={unavailable} />
      {history &&
        runId &&
        (selected ? (
          <div className="max-w-3xl rounded-lg border border-stone-200 bg-white p-5">
            <p className="mb-4 font-semibold">
              {selected.role} ·{" "}
              {new Date(selected.completedAt).toLocaleString()}
            </p>
            <ReportView
              key={selected.runId}
              report={selected}
              onUpdate={(updated) =>
                setHistory(
                  (current) =>
                    current && {
                      ...current,
                      reports: current.reports.map((item) =>
                        item.runId === updated.runId ? updated : item,
                      ),
                    },
                )
              }
            />
          </div>
        ) : (
          <p>
            This report is unavailable in this browser.{" "}
            <Link className="underline" href="/compare">
              View saved reports
            </Link>
          </p>
        ))}
      {history && !runId && (
        <>
          {reports.length < 2 && (
            <p className="mb-5 font-medium">
              {reports.length === 0
                ? "Complete two workdays to compare your reports."
                : "Complete one more workday to compare your reports."}
            </p>
          )}
          {first && second && (
            <>
              <CareerHistory history={history} />
              <h2 className="mb-3 text-xl font-semibold tracking-tight">
                Compare two attempts
              </h2>
              <div className="mb-6 grid gap-4 rounded-xl border border-border bg-white p-4 sm:grid-cols-2">
                <ReportPicker
                  label="First report"
                  reports={reports}
                  value={first.runId}
                  onChange={setLeft}
                />
                <ReportPicker
                  label="Second report"
                  reports={reports}
                  exclude={first.runId}
                  value={second.runId}
                  onChange={setRight}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[first, second].map((report) => (
                  <Card
                    role="article"
                    key={report.runId}
                    className="min-w-0 gap-0 p-5"
                  >
                    <h2 className="mb-2 text-xl font-semibold">
                      {report.role}
                    </h2>
                    <p className="mb-4 text-sm text-stone-600">
                      {new Date(report.completedAt).toLocaleString()}
                    </p>
                    <ReportView report={report} />
                    <Link
                      href={`/report/${report.runId}`}
                      aria-label={`Open report for ${reportLabel(report)}`}
                      className="mt-4 inline-block font-semibold text-emerald-900 underline"
                    >
                      Open report
                    </Link>
                  </Card>
                ))}
              </div>
            </>
          )}
          {reports.length < 2 && <ComparisonSetup history={history} />}
        </>
      )}
    </main>
  );
}
