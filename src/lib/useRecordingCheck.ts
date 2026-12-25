import { useCallback, useRef, useState } from "react";
import { toWavParts } from "@/lib/audio";

type State = {
  /** A new number for each recording. */
  run: number;
  status: "idle" | "working" | "done" | "badFile" | "error";
  done: number;
  total: number;
  text: string;
  peakRisk: number | null;
};

const IDLE: State = { run: 0, status: "idle", done: 0, total: 0, text: "", peakRisk: null };

/** The same check as a live call, on a recording. */
export function useRecordingCheck() {
  const [state, setState] = useState<State>(IDLE);
  const runRef = useRef(0);

  const reset = useCallback(() => {
    runRef.current += 1;
    setState({ ...IDLE, run: runRef.current });
  }, []);

  const check = useCallback(async (file: Blob) => {
    const run = ++runRef.current;
    const update = (patch: Partial<State>) => {
      if (run === runRef.current) setState((old) => ({ ...old, ...patch }));
    };
    setState({ ...IDLE, run, status: "working" });

    let parts: Blob[];
    try {
      parts = await toWavParts(file);
    } catch {
      return update({ status: "badFile" });
    }
    update({ total: parts.length });

    const texts: string[] = [];
    let peak: number | null = null;
    try {
      for (const [index, part] of parts.entries()) {
        if (run !== runRef.current) return;
        const form = new FormData();
        form.append("file", part, "part.wav");
        const res = await fetch("/api/transcribe", { method: "POST", body: form });
        if (!res.ok) throw new Error(`transcribe ${res.status}`);
        const { transcript } = (await res.json()) as { transcript: string };

        if (transcript.trim()) {
          texts.push(transcript);
          // Three parts: about 75 seconds, close to the live window.
          const riskRes = await fetch("/api/risk", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ text: texts.slice(-3).join(" ") }),
          });
          if (!riskRes.ok) throw new Error(`risk ${riskRes.status}`);
          const { risk } = (await riskRes.json()) as { risk: number };
          peak = Math.max(peak ?? 0, risk);
        }
        update({ done: index + 1, text: texts.join(" "), peakRisk: peak });
      }
      update({ status: "done" });
    } catch {
      update({ status: "error" });
    }
  }, []);

  return { ...state, check, reset };
}
