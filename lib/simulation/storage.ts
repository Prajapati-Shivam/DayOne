import { openDB, type DBSchema } from "idb";
import { envelopeSchema, type Envelope, type Report } from "./engine";

interface DayOneDB extends DBSchema {
  active: { key: string; value: unknown };
  reports: { key: string; value: unknown; indexes: { slot: string } };
}

export async function connectWorkspace(slot: string) {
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
  const db = await Promise.race([
    opening.then((database) => {
      if (abandoned) database.close();
      return database;
    }),
    blocked,
  ]);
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
