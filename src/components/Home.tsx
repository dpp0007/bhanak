"use client";

import { useCallback, useState } from "react";
import { CatMascot } from "@/components/CatMascot";
import { DEFAULT_LANGUAGE, LANGUAGES } from "@/lib/languages";
import { useChunkRecorder } from "@/lib/useChunkRecorder";
import { useStoredValue } from "@/lib/useStoredValue";

export function Home() {
  const [language, setLanguage] = useStoredValue("bhanak.language", DEFAULT_LANGUAGE);
  const [parts, setParts] = useState<string[]>([]);
  const [error, setError] = useState("");

  const sendPart = useCallback(async (part: Blob, index: number) => {
    const form = new FormData();
    form.append("file", part, part.type.includes("mp4") ? "part.mp4" : "part.webm");
    try {
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { transcript } = (await res.json()) as { transcript: string };
      setError("");
      // Replies can come back out of order, so place each one by its index.
      setParts((old) => {
        const next = [...old];
        next[index] = transcript;
        return next;
      });
    } catch {
      setError("आवाज़ को text में नहीं बदल सके। Internet जाँचें।");
    }
  }, []);

  const { listening, start, stop } = useChunkRecorder(sendPart);
  const text = parts.filter(Boolean).join(" ");

  async function toggle() {
    if (listening) return stop();
    setParts([]);
    setError("");
    try {
      await start();
    } catch {
      setError("Microphone की अनुमति दें, फिर दोबारा दबाएँ।");
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
      <header className="text-center">
        <h1 className="font-display text-5xl font-extrabold">भनक</h1>
        <p className="text-xl text-indigo-soft">Scam call की भनक, समय रहते</p>
      </header>

      <CatMascot className="mx-auto w-48" />

      <label className="rounded-3xl bg-card p-4 shadow-soft">
        <span className="mb-2 block font-semibold">भाषा · Language</span>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="h-14 w-full rounded-2xl border-2 border-indigo-ink bg-card px-4 text-xl"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </label>

      <div className="relative">
        {listening && (
          <span aria-hidden className="pulse-ring absolute inset-0 rounded-full bg-coral" />
        )}
        <button
          type="button"
          onClick={toggle}
          className="relative min-h-20 w-full rounded-full bg-coral font-display text-2xl font-bold shadow-soft active:bg-coral-dark"
        >
          {listening ? "रोकें · Stop" : "सुनना शुरू करें"}
        </button>
      </div>

      <div aria-live="polite">
        {error && <p className="mb-3 rounded-2xl bg-card p-4 font-semibold shadow-soft">{error}</p>}
        {(listening || text) && (
          <section className="rounded-3xl bg-card p-4 shadow-soft">
            <h2 className="mb-1 font-semibold text-indigo-soft">Call की बातें</h2>
            <p className="text-xl">{text || "सुन रही हूँ…"}</p>
          </section>
        )}
      </div>

      <p className="mt-auto rounded-2xl border-2 border-indigo-ink/20 p-4">
        साधारण phone call को <strong>speaker</strong> पर रखें और भनक को दूसरे phone पर चलाएँ। Internet
        call के लिए यही phone चल सकता है। Text बनाने के लिए आवाज़ Sarvam को जाती है; भनक उसे save नहीं करती।
      </p>
    </main>
  );
}
