import { parseScenario, type Adapter, type Evaluation } from "./engine";

type Task = {
  id: string;
  title: string;
  text: string;
  time: string;
  tool: string;
  criterion: string;
};
type Ending = { id: string; label: string; title: string; text: string };

export function workday(
  content: {
    id: string;
    role: string;
    brief: { title: string; text: string };
    tasks: [Task, Task];
    event: Task & { message: string; endings: [Ending, Ending] };
  },
  tools: Readonly<Record<string, Adapter>>,
) {
  const {
    id,
    role,
    brief,
    event,
    tasks: [first, second],
  } = content;
  return parseScenario(
    {
      schemaVersion: 1,
      contentVersion: 1,
      id,
      role,
      start: "brief",
      nodes: [
        {
          id: "brief",
          kind: "brief",
          time: "09:00",
          ...brief,
          requires: [],
          next: first.id,
        },
        { ...first, kind: "task", requires: ["brief"], next: second.id },
        { ...second, kind: "task", requires: [first.id], next: event.id },
        {
          id: event.id,
          title: event.title,
          text: event.text,
          time: event.time,
          tool: event.tool,
          criterion: event.criterion,
          kind: "event",
          trigger: second.id,
          requires: [first.id, second.id],
          variants: [event.message],
          choices: event.endings.map((ending) => ({
            id: ending.id,
            label: ending.label,
            target: `end-${ending.id}`,
          })),
        },
        ...event.endings.map(({ id, title, text }) => ({
          id: `end-${id}`,
          kind: "handoff",
          time: "16:30",
          title,
          text,
          requires: [event.id],
          next: "done",
          outcome: id,
        })),
        { id: "done", kind: "end", requires: [event.id] },
      ],
    },
    tools,
  );
}

export function evidence(
  passed: boolean,
  met: string,
  improve: string,
): Evaluation["checks"][number] {
  return { passed, explanation: passed ? met : improve };
}
