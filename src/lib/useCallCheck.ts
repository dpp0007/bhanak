import { useCallback, useRef, useState } from "react";

const PART_MS = 5000;

// 12 parts of 5 seconds: about the last 60 seconds of the call.
const WINDOW_PARTS = 12;

/** Turns audio parts into call text, then asks for a new risk score. */
export function useCallCheck() {
  const [parts, setParts] = useState<string[]>([]);
  const [risk, setRisk] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [peakRisk, setPeakRisk] = useState<number | null>(null);
  const [call, setCall] = useState(0);

  const partsRef = useRef<string[]>([]);
  // Replies from an old call, or older than the score on screen, are ignored.
  const callRef = useRef(0);
  const askedRef = useRef(0);
  const shownRef = useRef(0);
  const mutedRef = useRef({ from: 0, until: 0 });
  const languageRef = useRef<string | null>(null);

  const reset = useCallback(() => {
    callRef.current += 1;
    partsRef.current = [];
    shownRef.current = askedRef.current;
    setParts([]);
    setRisk(null);
    setPeakRisk(null);
    setCall(callRef.current);
    setError("");
    mutedRef.current = { from: 0, until: 0 };
    languageRef.current = null;
  }, []);

  /** Ignores what the microphone hears while the app itself speaks. */
  const muteFor = useCallback((ms: number) => {
    mutedRef.current = { from: Date.now(), until: Date.now() + ms };
  }, []);

  const addPart = useCallback(async (part: Blob, index: number) => {
    const call = callRef.current;
    // The part just ended. Drop it if it overlaps the spoken warning, or the
    // app would check its own words.
    const end = Date.now();
    const { from, until } = mutedRef.current;
    if (end > from && end - PART_MS < until) return;
    try {
      const form = new FormData();
      form.append("file", part, part.type.includes("mp4") ? "part.mp4" : "part.webm");
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      if (!res.ok) throw new Error(`transcribe ${res.status}`);
      const { transcript, languageCode } = (await res.json()) as {
        transcript: string;
        languageCode: string | null;
      };
      if (call !== callRef.current) return;
      setError("");
      if (!transcript.trim()) return;

      partsRef.current[index] = transcript;
      languageRef.current = languageCode ?? languageRef.current;
      setParts([...partsRef.current]);

      const asked = ++askedRef.current;
      const text = partsRef.current.slice(-WINDOW_PARTS).filter(Boolean).join(" ");
      const check = await fetch("/api/risk", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!check.ok) throw new Error(`risk ${check.status}`);
      const score = (await check.json()) as { risk: number };
      if (call !== callRef.current || asked <= shownRef.current) return;
      shownRef.current = asked;
      setRisk(score.risk);
      setPeakRisk((old) => Math.max(old ?? 0, score.risk));
    } catch {
      if (call === callRef.current) {
        setError("अभी जाँच नहीं हो पा रही। Internet जाँचें।");
      }
    }
  }, []);

  /** Language of the latest part, as Saaras detected it. */
  const heardLanguage = useCallback(() => languageRef.current, []);

  return {
    text: parts.filter(Boolean).join(" "),
    risk,
    peakRisk,
    call,
    error,
    addPart,
    reset,
    muteFor,
    heardLanguage,
  };
}
