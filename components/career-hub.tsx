"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChartColumn,
  Clock3,
  Code2,
  DraftingCompass,
  Layers,
  Megaphone,
  PenTool,
  Scale,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { careers } from "@/lib/simulation/catalog";
import { HistoryStatus, useHistory } from "./reports/use-history";

const roleStyles = {
  designer: { icon: PenTool, color: "bg-violet-100 text-violet-800" },
  architect: { icon: DraftingCompass, color: "bg-orange-100 text-orange-900" },
  developer: { icon: Code2, color: "bg-blue-100 text-blue-800" },
  product: { icon: Layers, color: "bg-emerald-100 text-emerald-800" },
  analyst: { icon: ChartColumn, color: "bg-cyan-100 text-cyan-900" },
  marketing: { icon: Megaphone, color: "bg-rose-100 text-rose-800" },
};

type Workday = {
  slot: keyof typeof careers;
  role: string;
  summary: string;
  minutes: number;
};

export function CareerHub({ cards }: { cards: Workday[] }) {
  const { history, unavailable } = useHistory();
  return (
    <section
      id="professions"
      aria-labelledby="career-workdays"
      className="mx-auto grid max-w-7xl gap-6 px-5 py-12 sm:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="career-workdays"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Available workdays
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/work/developer-demo">
              {history?.slots.includes("developer-demo")
                ? "Resume guided Developer demo"
                : "Open guided Developer demo"}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/compare">
              <Scale size={17} aria-hidden="true" />
              Compare reports{history && ` (${history.reports.length})`}
            </Link>
          </Button>
        </div>
      </div>
      <HistoryStatus history={history} unavailable={unavailable} />
      <section
        aria-label="Professions available in the full experience"
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {cards.map(({ slot, role, summary, minutes }) => {
          const { icon: Icon, color } = roleStyles[slot];
          const active = history?.slots.includes(slot);
          const latest = history?.reports.find(
            (report) => report.slot === slot,
          );
          const label = slot === "developer" ? "Developer" : role;
          return (
            <Card
              key={slot}
              role="article"
              className="min-w-0 gap-5 hover:border-emerald-600/50 hover:shadow-md"
            >
              <CardHeader className="gap-3">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`grid size-11 place-items-center rounded-xl ${color}`}
                  >
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock3 size={16} aria-hidden="true" /> About {minutes}{" "}
                    minutes
                  </span>
                </div>
                <CardTitle className="text-xl tracking-tight">
                  <h3>{role}</h3>
                </CardTitle>
                <CardDescription className="leading-relaxed">
                  {summary}
                </CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto flex-col items-stretch gap-3">
                <Button asChild className="justify-between">
                  <Link href={`/work/${slot}`}>
                    {active
                      ? `Resume ${label} workday`
                      : `Open ${label} workspace`}
                    <ArrowRight
                      size={17}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>
                {latest && (
                  <Link
                    className="text-sm font-semibold text-emerald-900 underline underline-offset-4"
                    href={`/report/${latest.runId}`}
                  >
                    Latest {label} report
                  </Link>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </section>
    </section>
  );
}
