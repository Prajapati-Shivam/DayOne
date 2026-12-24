"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HistoryStatus, useHistory } from "./reports/history";

type Card = { slot: string; role: string; summary: string; minutes: number };

export function CareerHub({ cards }: { cards: Card[] }) {
  const { history, unavailable } = useHistory();
  return (
    <section
      aria-labelledby="career-workdays"
      className="mx-auto grid max-w-5xl gap-4 px-5 py-8 sm:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="career-workdays" className="text-2xl font-semibold">
          Available workdays
        </h2>
        <Button asChild variant="outline">
          <Link href="/compare">
            Compare reports{history && ` (${history.reports.length})`}
          </Link>
        </Button>
      </div>
      <HistoryStatus history={history} unavailable={unavailable} />
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map(({ slot, role, summary, minutes }) => {
          const active = history?.slots.includes(slot);
          const latest = history?.reports.find(
            (report) => report.slot === slot,
          );
          const label = slot === "developer" ? "Developer" : role;
          return (
            <article
              key={slot}
              className="grid min-w-0 gap-3 rounded-lg border border-stone-200 bg-white p-5"
            >
              <h3 className="text-lg font-semibold">{role}</h3>
              <p className="text-sm text-stone-700">
                {summary} About {minutes} minutes.
              </p>
              <div className="flex flex-wrap gap-3 self-end">
                <Button asChild>
                  <Link href={`/work/${slot}`}>
                    {active
                      ? `Resume ${label} workday`
                      : `Open ${label} workspace`}
                  </Link>
                </Button>
                {slot === "developer" && (
                  <Button asChild variant="outline">
                    <Link href="/work/developer-demo">
                      {history?.slots.includes("developer-demo")
                        ? "Resume guided Developer demo"
                        : "Open guided Developer demo"}
                    </Link>
                  </Button>
                )}
              </div>
              {latest && (
                <Link
                  className="text-sm font-semibold text-emerald-900 underline underline-offset-4"
                  href={`/report/${latest.runId}`}
                >
                  Latest {label} report
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
