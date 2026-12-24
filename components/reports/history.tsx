"use client";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { loadHistory } from "@/lib/simulation/storage";
import type { Report } from "@/lib/simulation/engine";
import { ReportView } from "./report-view";

type History = Awaited<ReturnType<typeof loadHistory>>;

export function useHistory() {
  const [history, setHistory] = useState<History | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let current = 0;
    async function refresh() {
      const request = ++current;
      try {
        const result = await loadHistory();
        if (request === current) {
          setHistory(result);
          setUnavailable(false);
        }
      } catch {
        if (request === current) setUnavailable(true);
      }
    }
    void refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      current++;
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return { history, unavailable, setHistory };
}

function reportLabel(report: Report) {
  const date = new Date(report.completedAt).toLocaleString();
  return `${report.role} · ${report.title} · ${date}`;
}

export function HistoryStatus({
  history,
  unavailable,
}: {
  history: History | null;
  unavailable: boolean;
}) {
  if (unavailable)
    return (
      <p role="alert">
        Browser storage is unavailable. You can still play a workday in this
        tab.
      </p>
    );
  if (!history) return <p role="status">Checking saved work…</p>;
  if (history.unreadable)
    return (
      <p role="alert">
        Some reports could not be read. Your other reports are available.
      </p>
    );
  return null;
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
        className="mb-8 flex flex-wrap gap-5 text-sm font-semibold text-emerald-900 underline underline-offset-4"
        aria-label="Report navigation"
      >
        <Link href="/#professions">Careers</Link>
        {runId && <Link href="/compare">Compare reports</Link>}
      </nav>
      <h1 className="mb-6 text-4xl sm:text-6xl">
        {runId ? "Workday report" : "Compare reports"}
      </h1>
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
            <p className="mb-5">
              {reports.length === 0
                ? "Complete two workdays to compare your reports."
                : "Complete one more workday to compare your reports."}
            </p>
          )}
          {first && second && (
            <>
              <p className="mb-5 text-stone-700">
                Compare the work you submitted and how you felt in each
                simulation. Ratings are your own reflections.
              </p>
              <div className="mb-6 grid gap-4 sm:grid-cols-2">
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
                  <article
                    key={report.runId}
                    className="min-w-0 rounded-lg border border-stone-200 bg-white p-5"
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
                  </article>
                ))}
              </div>
            </>
          )}
          {reports.length === 1 && (
            <Button
              asChild
              className="h-auto max-w-full whitespace-normal py-3 text-left"
            >
              <Link href={`/report/${reports[0].runId}`}>
                {reportLabel(reports[0])}
              </Link>
            </Button>
          )}
          {reports.length < 2 && (
            <Link
              href="/#professions"
              className="mt-5 block font-semibold text-emerald-900 underline"
            >
              Explore careers
            </Link>
          )}
        </>
      )}
    </main>
  );
}
