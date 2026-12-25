import { useEffect, useRef, useState } from "react";
import type { Analysis } from "@/lib/redFlags";

type Done = { call: number; text: string; suspected: boolean; data: Analysis | null };

/**
 * Asks for red flags while `active`. Only one request runs at a time; when it
 * ends, newer text starts the next one. `call` separates one call from another.
 */
export function useAnalysis(
  call: number,
  text: string,
  language: string,
  suspected: boolean,
  active: boolean,
) {
  const [done, setDone] = useState<Done | null>(null);
  const [finished, setFinished] = useState(0);
  const busyRef = useRef(false);

  const current = done?.call === call ? done : null;
  const upToDate = current?.text === text && current.suspected === suspected;

  useEffect(() => {
    if (!active || !text || upToDate || busyRef.current) return;
    busyRef.current = true;
    fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, language, suspected }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`analyze ${res.status}`);
        const data = (await res.json()) as Analysis;
        setDone({ call, text, suspected, data });
      })
      // Keep the last good result. New text or a retry asks again.
      .catch(() =>
        setDone((old) => ({ call, text, suspected, data: old?.call === call ? old.data : null })),
      )
      .finally(() => {
        busyRef.current = false;
        setFinished((n) => n + 1);
      });
  }, [call, text, language, suspected, active, upToDate, finished]);

  return {
    analysis: current?.data ?? null,
    pending: active && Boolean(text) && !upToDate,
  };
}
