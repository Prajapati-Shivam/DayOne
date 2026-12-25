"use client";

import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  Clock3,
  Inbox,
  LockKeyhole,
  Scale,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { careers, type WorkspaceSlot } from "@/lib/simulation/catalog";
import { selectedRepair } from "@/lib/simulation/developer";
import {
  buildReport,
  createRun,
  eventMessage,
  replay,
  reportSchema,
  transition,
  type Command,
  type Payload,
  type Report,
  type Run,
  type Scenario,
} from "@/lib/simulation/engine";
import {
  connectWorkspace,
  type WorkspaceRepository,
} from "@/lib/simulation/storage";
import { ReportView } from "../reports/report-view";
import { DeveloperTool } from "./developer-tools";
import { AnalystTool, MarketingTool, ProductTool } from "./planning-tools";
import { ArchitectTool, DesignerTool } from "./design-tools";

const roleTools = {
  architect: ArchitectTool,
  designer: DesignerTool,
  analyst: AnalystTool,
  marketing: MarketingTool,
  product: ProductTool,
};

type Session = {
  saved: unknown;
  run: Run | null;
  reports: Report[];
  corrupt: boolean;
};

function hydrate(
  scenario: Scenario,
  slot: string,
  loaded: { saved: unknown; reports: unknown[] },
): Session {
  const reports = loaded.reports
    .flatMap((value) => {
      const parsed = reportSchema.safeParse(value);
      return parsed.success && parsed.data.slot === slot ? [parsed.data] : [];
    })
    .sort(
      (a, b) =>
        b.completedAt.localeCompare(a.completedAt) ||
        b.runId.localeCompare(a.runId),
    );
  if (loaded.saved === undefined)
    return { ...loaded, reports, run: null, corrupt: false };
  try {
    const run = replay(scenario, loaded.saved);
    if (run.envelope.slot !== slot || run.node.kind === "end")
      throw new Error("Invalid active slot.");
    return { ...loaded, reports, run, corrupt: false };
  } catch {
    return { ...loaded, reports, run: null, corrupt: true };
  }
}

export function Workspace({ slot }: { slot: WorkspaceSlot }) {
  const demo = slot === "developer-demo";
  const role = demo ? "developer" : slot;
  const { scenario, references, summary, profession, skills, tools, minutes } =
    careers[role];
  const RoleTool = role === "developer" ? null : roleTools[role];
  const [session, setSession] = useState<Session | null>(null);
  const [memoryOnly, setMemoryOnly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState<string>();
  const [showTimeline, setShowTimeline] = useState(false);
  const repository = useRef<WorkspaceRepository | null>(null);
  const saving = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) alert.current?.focus();
  }, [error]);
  const run = session?.run;
  const activeNode = run?.node;
  const hasSession = session !== null;
  const report =
    session?.reports.find((item) => item.runId === selectedReport) ??
    (!run ? session?.reports[0] : undefined);

  useEffect(() => {
    let closed = false;
    let connection: WorkspaceRepository | undefined;
    async function load() {
      try {
        connection = await connectWorkspace(slot);
        if (closed) {
          connection.close();
          return;
        }
        const loaded = await connection.load();
        if (closed) return;
        repository.current = connection;
        setSession(hydrate(scenario, slot, loaded));
      } catch {
        connection?.close();
        if (!closed) {
          setMemoryOnly(true);
          setSession(
            hydrate(scenario, slot, { saved: undefined, reports: [] }),
          );
        }
      }
    }
    void load();
    return () => {
      closed = true;
      repository.current = null;
      connection?.close();
    };
  }, [scenario, slot]);

  useEffect(() => {
    if (hasSession) heading.current?.focus();
  }, [hasSession, activeNode?.id, selectedReport, run?.envelope.runId]);

  async function save(next: Run, completed?: Report) {
    if (!session || saving.current) return;
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      const connected = repository.current;
      if (
        connected &&
        !memoryOnly &&
        !(await connected.save(session.saved, next.envelope, completed))
      ) {
        setSession(hydrate(scenario, slot, await connected.load()));
        setSelectedReport(undefined);
        setError(
          "Another tab changed this workday. The latest saved state is shown.",
        );
        return;
      }
    } catch {
      repository.current?.close();
      repository.current = null;
      setMemoryOnly(true);
    } finally {
      saving.current = false;
      setBusy(false);
    }
    if (completed) {
      setSession({
        saved: undefined,
        run: null,
        corrupt: false,
        reports: [completed, ...session.reports],
      });
      setSelectedReport(completed.runId);
    } else {
      setSession({
        ...session,
        saved: next.envelope,
        run: next,
        corrupt: false,
      });
      setSelectedReport(undefined);
    }
  }

  function start(replace: boolean) {
    if (
      replace &&
      !window.confirm(
        "Replace this workday? Completed reports will stay available.",
      )
    )
      return;
    const seed = demo ? 0 : crypto.getRandomValues(new Uint32Array(1))[0];
    void save(
      createRun(scenario, {
        runId: crypto.randomUUID(),
        slot,
        startedAt: new Date().toISOString(),
        seed,
      }),
    );
  }

  function submit(type: Command["type"], payload: Payload = {}) {
    if (!run || saving.current) return;
    const result = transition(scenario, run, {
      runId: run.envelope.runId,
      nodeId: run.node.id,
      expectedRevision: run.envelope.revision,
      type,
      payload,
    });
    if (result.status === "rejected") {
      setError(result.message);
      return;
    }
    if (result.status === "duplicate") return;
    const completed =
      result.run.node.kind === "end"
        ? buildReport(scenario, result.run, new Date().toISOString())
        : undefined;
    void save(result.run, completed);
  }

  const actionLog = run?.envelope.actions ?? [];
  const visited = actionLog.map((action) => action.nodeId);
  const timeline = scenario.nodes.filter(
    (node) =>
      node.kind !== "end" &&
      (node.kind !== "handoff" ||
        (report
          ? node.outcome === report.outcome
          : node.id === activeNode?.id)),
  );
  const handoffPending = !timeline.some((node) => node.kind === "handoff");
  const repair = selectedRepair(
    actionLog.find((action) => action.nodeId === "review")?.payload,
  );
  const variant = run && eventMessage(run);
  const previous = new Map(
    actionLog.map((action) => [action.nodeId, action.payload]),
  );
  const submitWork = (payload: Payload) =>
    submit(activeNode?.kind === "event" ? "decide" : "submit", payload);
  // Both branches finish with exactly one handoff.
  const totalSteps =
    timeline.filter((node) => node.kind !== "handoff").length + 1;
  const completedSteps = report ? totalSteps : actionLog.length;

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <Link
          href="/#professions"
          className="inline-flex items-center gap-2 font-semibold text-emerald-900 hover:underline"
        >
          <ChevronLeft size={18} aria-hidden="true" />
          DayOne · Careers
        </Link>
        <span className="text-sm text-stone-600">
          Harbor Parcel{demo && " · Guided demo"}
        </span>
      </header>
      <h1 className="m-0 mb-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        {scenario.role}
      </h1>
      <p className="mb-5 text-sm text-stone-700">
        Progress and reports are stored in this browser.
      </p>
      {memoryOnly && (
        <p
          role="status"
          className="mb-5 rounded-md bg-amber-100 p-3 text-amber-950"
        >
          Storage is unavailable. Work in this tab may be lost on reload.
        </p>
      )}
      {!session && (
        <p
          role="status"
          className="rounded-xl border border-border bg-white p-6 font-medium"
        >
          Opening your workspace…
        </p>
      )}
      {session && (
        <div className="grid items-start gap-6 md:grid-cols-[17rem_minmax(0,1fr)]">
          <Card role="complementary" className="gap-5 p-4 md:p-5">
            <button
              type="button"
              className="flex min-h-11 items-center justify-between font-semibold text-emerald-900 md:hidden"
              aria-controls="workday-tools"
              aria-expanded={showTimeline}
              onClick={() => setShowTimeline(!showTimeline)}
            >
              Task board and timeline
              <ChevronDown
                size={18}
                aria-hidden="true"
                className={showTimeline ? "rotate-180" : ""}
              />
            </button>
            <div
              id="workday-tools"
              className={showTimeline ? "grid gap-5" : "hidden gap-5 md:grid"}
            >
              <section aria-labelledby="timeline-heading">
                <h2
                  id="timeline-heading"
                  className="sr-only font-semibold md:not-sr-only"
                >
                  Task board and timeline
                </h2>
                <ol className="mt-4 grid gap-2 text-sm">
                  {timeline.map((node) => {
                    if (node.kind === "end") return null;
                    const complete =
                      Boolean(report) || visited.includes(node.id);
                    const current = !complete && node.id === activeNode?.id;
                    const ready =
                      !run &&
                      !report &&
                      !session.corrupt &&
                      node.kind === "brief";
                    return (
                      <li
                        key={node.id}
                        className="grid grid-cols-[1.5rem_1fr] gap-3 rounded-lg p-2 aria-[current=step]:bg-emerald-50 aria-[current=step]:text-emerald-950"
                        aria-current={current ? "step" : undefined}
                      >
                        <span
                          className="grid size-6 place-items-center rounded-full bg-stone-100 text-stone-600"
                          aria-hidden="true"
                        >
                          {complete ? (
                            <Check size={16} className="text-emerald-800" />
                          ) : current || ready ? (
                            <Clock3 size={16} className="text-emerald-800" />
                          ) : (
                            <LockKeyhole size={14} />
                          )}
                        </span>
                        <div>
                          <span className="font-semibold">
                            {node.time} · {node.title}
                          </span>
                          <br />
                          <span className="text-xs leading-relaxed text-muted-foreground">
                            {complete
                              ? "Complete"
                              : ready
                                ? "Ready to start"
                                : current
                                  ? "Current step"
                                  : "Locked until the preceding step is complete"}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                  {handoffPending && (
                    <li className="grid grid-cols-[1.5rem_1fr] gap-3 p-2">
                      <span className="grid size-6 place-items-center rounded-full bg-stone-100 text-stone-600">
                        <LockKeyhole size={14} aria-hidden="true" />
                      </span>
                      <div>
                        <strong>Workday handoff</strong>
                        <p className="text-xs text-muted-foreground">
                          Follows your decision
                        </p>
                      </div>
                    </li>
                  )}
                </ol>
              </section>
              <details className="border-t border-stone-200 pt-3 text-sm">
                <summary className="cursor-pointer font-semibold">
                  Reference documents
                </summary>
                {references.map(({ title, text }) => (
                  <p key={title} className="mt-2">
                    <strong>{title}.</strong> {text}
                  </p>
                ))}
              </details>
              {(run || session.corrupt) && (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => start(true)}
                >
                  Restart workday
                </Button>
              )}
              {session.reports.length > 0 && (
                <section
                  aria-labelledby="history-heading"
                  className="border-t border-stone-200 pt-3"
                >
                  <h2 id="history-heading" className="font-semibold">
                    Completed reports
                  </h2>
                  <ul className="mt-2 grid gap-2 text-sm">
                    {session.reports.map((item) => (
                      <li key={item.runId}>
                        <button
                          className="text-left text-emerald-900 underline underline-offset-4"
                          onClick={() => setSelectedReport(item.runId)}
                        >
                          {item.title} ·{" "}
                          {new Date(item.completedAt).toLocaleString()}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </Card>
          <Card className="min-w-0 gap-0 p-5 sm:p-7" aria-busy={busy}>
            <h2
              ref={heading}
              tabIndex={-1}
              className="mb-4 text-2xl font-semibold tracking-tight focus-visible:outline-emerald-700"
            >
              {report
                ? "Workday report"
                : activeNode && activeNode.kind !== "end"
                  ? activeNode.title
                  : "Your first assignment"}
            </h2>
            {(run || report) && (
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p role="status" className="text-sm text-muted-foreground">
                  {completedSteps} of {totalSteps} steps complete
                </p>
                <progress
                  aria-label="Workday progress"
                  className="h-2 w-28 overflow-hidden rounded-full accent-emerald-700"
                  max={totalSteps}
                  value={completedSteps}
                />
              </div>
            )}
            {error && (
              <p
                ref={alert}
                tabIndex={-1}
                role="alert"
                className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-950"
              >
                {error}
              </p>
            )}
            {report ? (
              <>
                <ReportView
                  key={report.runId}
                  report={report}
                  memoryOnly={memoryOnly}
                  onUpdate={(updated) =>
                    setSession(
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
                <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5">
                  {!memoryOnly && (
                    <Button asChild>
                      <Link href="/compare">
                        <Scale size={17} aria-hidden="true" /> Compare reports
                      </Link>
                    </Button>
                  )}
                  {run ? (
                    <Button
                      variant="outline"
                      onClick={() => setSelectedReport(undefined)}
                    >
                      Return to current workday
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      disabled={busy || session.corrupt}
                      onClick={() => start(false)}
                    >
                      Start another workday
                    </Button>
                  )}
                </div>
              </>
            ) : activeNode && activeNode.kind !== "end" ? (
              <>
                <section
                  aria-label="Inbox"
                  className="mb-5 rounded-lg border border-emerald-100 bg-emerald-50 p-4 text-sm leading-relaxed"
                >
                  <strong className="flex items-center gap-2 text-emerald-900">
                    <Inbox size={18} aria-hidden="true" /> Inbox ·{" "}
                    {activeNode.time}
                  </strong>
                  <p className="mt-1">{variant ?? activeNode.text}</p>
                </section>
                {demo && (
                  <p className="mb-5 rounded-md border border-emerald-200 p-3 text-sm">
                    {activeNode.kind === "brief" &&
                      "Open the assignment to review the incorrect cutoff."}
                    {activeNode.id === "review" &&
                      "Flag the eligibility comparison and use subtotalCents >= 5000."}
                    {activeNode.id === "message" &&
                      "Use the shipping rule and assert paid, free, free in order."}
                    {activeNode.kind === "event" &&
                      "Choose a limited rollout, roll back on boundary-order errors, and assign Release Operations."}
                    {activeNode.kind === "handoff" &&
                      "Acknowledge the handoff to see the evidence behind your result."}
                  </p>
                )}
                {activeNode.kind === "brief" && (
                  <Button disabled={busy} onClick={() => submit("open")}>
                    Open assignment
                  </Button>
                )}
                {(activeNode.kind === "task" || activeNode.kind === "event") &&
                  (RoleTool ? (
                    <RoleTool
                      key={activeNode.id}
                      tool={activeNode.tool}
                      previous={previous}
                      disabled={busy}
                      onSubmit={submitWork}
                    />
                  ) : (
                    <DeveloperTool
                      key={activeNode.id}
                      tool={activeNode.tool}
                      repair={repair}
                      disabled={busy}
                      onSubmit={submitWork}
                    />
                  ))}
                {activeNode.kind === "handoff" && (
                  <>
                    {run?.artifacts.at(-1) && (
                      <ul
                        aria-label="Accepted decision"
                        className="mb-4 list-disc space-y-1 pl-5 text-sm"
                      >
                        {run.artifacts.at(-1)?.values.map((value) => (
                          <li key={value}>{value}</li>
                        ))}
                      </ul>
                    )}
                    <Button
                      disabled={busy}
                      onClick={() => submit("acknowledge")}
                    >
                      Acknowledge handoff
                    </Button>
                  </>
                )}
                {run && run.artifacts.length > 0 && (
                  <details className="mt-6 border-t border-stone-200 pt-4 text-sm">
                    <summary className="cursor-pointer font-semibold">
                      Submitted work
                    </summary>
                    {run.artifacts.map((artifact) => (
                      <div key={artifact.criterion} className="mt-3">
                        <strong>{artifact.criterion}</strong>
                        <ul className="list-disc pl-5">
                          {artifact.values.map((value, index) => (
                            <li key={index}>{value}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </details>
                )}
              </>
            ) : session.corrupt ? (
              <p>
                This saved workday is unreadable or uses a different version.
                Restart it from the task board to continue.
              </p>
            ) : (
              <>
                <div className="mb-5 grid gap-5">
                  <p className="text-lg leading-relaxed">{profession}</p>
                  <section className="rounded-xl bg-emerald-50 p-5">
                    <h3 className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                      Today at Harbor Parcel{" "}
                      <span className="inline-flex items-center gap-2 text-sm">
                        <Clock3 size={16} aria-hidden="true" />
                        About {minutes} minutes
                      </span>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed">{summary}</p>
                  </section>
                  <div>
                    <h3 className="mb-2 font-semibold">
                      Skills you’ll practice
                    </h3>
                    <ul className="flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <li
                          className="rounded-full border border-border px-3 py-1 text-sm"
                          key={skill}
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold">Your tools</h3>
                    <p className="mt-1 text-sm">{tools}</p>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Start with the inbox. Check the task board for reference
                    documents, then submit each task to unlock the next step.{" "}
                    {demo && "Follow the hints in each assignment."}
                  </p>
                </div>
                <Button disabled={busy} onClick={() => start(false)}>
                  Start workday
                </Button>
              </>
            )}
          </Card>
        </div>
      )}
    </main>
  );
}
