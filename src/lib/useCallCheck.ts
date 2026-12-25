import { useCallback, useRef, useState } from "react";

// 12 parts of 5 seconds: about the last 60 seconds of the call.
const WINDOW_PARTS = 12;

/** Turns audio parts into call text, then asks for a new risk score. */
export function useCallCheck() {
  const [parts, setParts] = useState<string[]>([]);
  const [risk, setRisk] = useState<number | null>(null);
  const [error, setError] = useState("");

  const partsRef = useRef<string[]>([]);
  // Replies from an old call, or older than the score on screen, are ignored.
  const callRef = useRef(0);
  const askedRef = useRef(0);
  const shownRef = useRef(0);

  const reset = useCallback(() => {
    callRef.current += 1;
    partsRef.current = [];
    shownRef.current = askedRef.current;
    setParts([]);
    setRisk(null);
    setError("");
  }, []);

  const addPart = useCallback(async (part: Blob, index: number) => {
    const call = callRef.current;
    try {
      const form = new FormData();
      form.append("file", part, part.type.includes("mp4") ? "part.mp4" : "part.webm");
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      if (!res.ok) throw new Error(`transcribe ${res.status}`);
      const { transcript } = (await res.json()) as { transcript: string };
      if (call !== callRef.current) return;
      setError("");
      if (!transcript.trim()) return;

      partsRef.current[index] = transcript;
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
    } catch {
      if (call === callRef.current) {
        setError("अभी जाँच नहीं हो पा रही। Internet जाँचें।");
      }
    }
  }, []);

  return { text: parts.filter(Boolean).join(" "), risk, error, addPart, reset };
}
