"use client";

import { useState } from "react";
import { CatMascot } from "@/components/CatMascot";
import { LiveCall } from "@/components/LiveCall";
import { DEFAULT_LANGUAGE, LANGUAGES } from "@/lib/languages";
import { useCallCheck } from "@/lib/useCallCheck";
import { useChunkRecorder } from "@/lib/useChunkRecorder";
import { useStoredValue } from "@/lib/useStoredValue";

export function Home() {
  const [language, setLanguage] = useStoredValue("bhanak.language", DEFAULT_LANGUAGE);
  const [live, setLive] = useState(false);
  const [micError, setMicError] = useState("");
  const { text, risk, error, addPart, reset } = useCallCheck();
  const { listening, start, stop } = useChunkRecorder(addPart);

  async function begin() {
    reset();
    setMicError("");
    try {
      await start();
      setLive(true);
    } catch {
      setMicError("Microphone की अनुमति दें, फिर दोबारा दबाएँ।");
    }
  }

  if (live) {
    return (
      <LiveCall
        listening={listening}
        text={text}
        risk={risk}
        error={error}
        onStop={stop}
        onBack={() => setLive(false)}
      />
    );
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

      <button
        type="button"
        onClick={begin}
        className="min-h-20 w-full rounded-full bg-coral font-display text-2xl font-bold shadow-soft active:bg-coral-dark"
      >
        सुनना शुरू करें
      </button>

      {micError && (
        <p role="alert" className="rounded-2xl bg-card p-4 font-semibold shadow-soft">
          {micError}
        </p>
      )}

      <p className="mt-auto rounded-2xl border-2 border-indigo-ink/20 p-4">
        साधारण phone call को <strong>speaker</strong> पर रखें और भनक को दूसरे phone पर चलाएँ। Internet
        call के लिए यही phone चल सकता है। Text बनाने के लिए आवाज़ Sarvam को जाती है; भनक उसे save नहीं करती।
      </p>
    </main>
  );
}
