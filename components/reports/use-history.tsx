"use client";
import { useEffect, useState } from "react";
import { loadHistory } from "@/lib/simulation/storage";
export type History = Awaited<ReturnType<typeof loadHistory>>;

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

export function HistoryStatus({
  history,
  unavailable,
}: {
  history: History | null;
  unavailable: boolean;
}) {
  if (unavailable)
    return (
      <p
        role="alert"
        className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-950"
      >
        Browser storage is unavailable. You can still play a workday in this
        tab.
      </p>
    );
  if (!history)
    return (
      <p role="status" className="rounded-lg bg-stone-100 p-4 text-sm">
        Checking saved work…
      </p>
    );
  if (history.unreadable)
    return (
      <p
        role="alert"
        className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-950"
      >
        Some reports could not be read. Your other reports are available.
      </p>
    );
  return null;
}
