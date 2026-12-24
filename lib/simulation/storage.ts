import { openDB, type DBSchema } from "idb";
import {
  envelopeSchema,
  reflectionSchema,
  reportSchema,
  type Envelope,
  type Reflection,
  type Report,
} from "./engine";

interface DayOneDB extends DBSchema {
  active: { key: string; value: unknown };
  reports: { key: string; value: unknown; indexes: { slot: string } };
}

async function openStorage() {
  let rejectBlocked: (reason: Error) => void = () => {};
  const blocked = new Promise<never>((_, reject) => {
    rejectBlocked = reject;
  });
  let abandoned = false;
  const opening = openDB<DayOneDB>("dayone", 1, {
    upgrade(database) {
      database.createObjectStore("active");
      database.createObjectStore("reports").createIndex("slot", "slot");
    },
    blocked() {
      abandoned = true;
      rejectBlocked(new Error("Another tab blocked the storage upgrade."));
    },
  });
  return Promise.race([
    opening.then((database) => {
      if (abandoned) database.close();
      return database;
    }),
    blocked,
  ]);
}

export async function loadHistory() {
  const db = await openStorage();
  try {
    const tx = db.transaction(["active", "reports"]);
    const [slots, records] = await Promise.all([
      tx.objectStore("active").getAllKeys(),
      tx.objectStore("reports").getAll(),
    ]);
    await tx.done;
    const reports = records
      .flatMap((record) => {
        const parsed = reportSchema.safeParse(record);
        return parsed.success ? [parsed.data] : [];
      })
      .sort(
        (a, b) =>
          b.completedAt.localeCompare(a.completedAt) ||
          b.runId.localeCompare(a.runId),
      );
    return { slots, reports, unreadable: records.length - reports.length };
  } finally {
    db.close();
  }
}

export async function saveReflection(report: Report, ratings: Reflection) {
  const values = reflectionSchema.parse(ratings);
  const db = await openStorage();
  try {
    const tx = db.transaction("reports", "readwrite");
    const current = reportSchema.parse(await tx.store.get(report.runId));
    if (current.reflection.revision !== report.reflection.revision) {
      await tx.done;
      return { report: current, conflict: true };
    }
    const next = {
      ...current,
      reflection: { ...values, revision: current.reflection.revision + 1 },
    };
    await tx.store.put(next, next.runId);
    await tx.done;
    return { report: next, conflict: false };
  } finally {
    db.close();
  }
}

export async function connectWorkspace(slot: string) {
  const db = await openStorage();
  return {
    close: () => db.close(),
    async load() {
      const tx = db.transaction(["active", "reports"]);
      const [saved, reports] = await Promise.all([
        tx.objectStore("active").get(slot),
        tx.objectStore("reports").index("slot").getAll(slot),
      ]);
      await tx.done;
      return { saved, reports };
    },
    async save(expected: unknown, next: Envelope, report?: Report) {
      const tx = db.transaction(["active", "reports"], "readwrite");
      const active = tx.objectStore("active");
      const current = await active.get(slot);
      // Compare the original record as well as the revision so a corrupt slot can be reset safely.
      if (!sameRecord(current, expected)) {
        await tx.done;
        return false;
      }
      if (report) {
        await tx.objectStore("reports").add(report, report.runId);
        await active.delete(slot);
      } else {
        await active.put(next, slot);
      }
      await tx.done;
      return true;
    },
  };
}

// Normal saves contain only JSON-compatible data. Invalid records compare as a
// unit so replay failures can be reset without discarding other slots.
function sameRecord(left: unknown, right: unknown): boolean {
  try {
    return JSON.stringify(left) === JSON.stringify(right);
  } catch {
    // A confirmed restart may replace a malformed record, but never a new run.
    return (
      left !== undefined &&
      right !== undefined &&
      !envelopeSchema.safeParse(left).success &&
      !envelopeSchema.safeParse(right).success
    );
  }
}

export type WorkspaceRepository = Awaited<ReturnType<typeof connectWorkspace>>;
