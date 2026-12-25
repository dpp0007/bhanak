"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AfterCall } from "@/components/AfterCall";
import { AlertScreen } from "@/components/AlertScreen";
import { CatMascot } from "@/components/CatMascot";
import { LanguagePicker } from "@/components/LanguagePicker";
import { LiveCall } from "@/components/LiveCall";
import { Settings } from "@/components/Settings";
import { DEFAULT_LANGUAGE, isLanguageCode } from "@/lib/languages";
import { ALERT_AT, CAUTION_AT } from "@/lib/scamQuestion";
import { useAnalysis } from "@/lib/useAnalysis";
import { useCallCheck } from "@/lib/useCallCheck";
import { useChunkRecorder } from "@/lib/useChunkRecorder";
import { useStoredValue } from "@/lib/useStoredValue";
import { useWarningVoice } from "@/lib/useWarningVoice";

export function Home() {
  const [language, setLanguage] = useStoredValue("bhanak.language", DEFAULT_LANGUAGE);
  const [familyNumber, setFamilyNumber] = useStoredValue("bhanak.family", "");
  const [view, setView] = useState<"home" | "live" | "settings">("home");
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [voiceFailed, setVoiceFailed] = useState(false);
  const [micError, setMicError] = useState("");
  const { text, risk, peakRisk, call, error, addPart, reset, muteFor, heardLanguage } = useCallCheck();
  const { unlock, speak, silence } = useWarningVoice();
  const chosen = isLanguageCode(language) ? language : DEFAULT_LANGUAGE;
  const { listening, start, stop } = useChunkRecorder(addPart);

  // Red flags: during a doubtful call, and for every call after it ends.
  const { analysis, pending } = useAnalysis(
    call,
    text,
    chosen,
    (peakRisk ?? 0) >= CAUTION_AT,
    view === "live" && (!listening || (peakRisk ?? 0) >= CAUTION_AT),
  );

  // One alert for each call. It stays until the user closes it, even if the
  // score drops later.
  const [alertRisk, setAlertRisk] = useState<number | null>(null);
  if (alertRisk === null && risk !== null && risk >= ALERT_AT) setAlertRisk(risk);
  const alertOpen = alertRisk !== null && !alertDismissed;

  const chosenRef = useRef(chosen);
  useEffect(() => {
    chosenRef.current = chosen;
  }, [chosen]);

  // Speak in the language of the call, or else in the chosen language.
  const warn = useCallback(() => {
    const heard = heardLanguage();
    navigator.vibrate?.([600, 200, 600, 200, 900]);
    muteFor(15000);
    speak(isLanguageCode(heard) ? heard : chosenRef.current).then(
      (length) => {
        muteFor(length);
        setVoiceFailed(false);
      },
      () => {
        muteFor(0);
        setVoiceFailed(true);
      },
    );
  }, [heardLanguage, muteFor, speak]);

  useEffect(() => {
    if (alertRisk !== null) warn();
  }, [alertRisk, warn]);

  function closeAlert() {
    silence();
    navigator.vibrate?.(0);
    setAlertDismissed(true);
  }

  async function begin() {
    unlock(chosen);
    reset();
    setMicError("");
    setAlertRisk(null);
    setAlertDismissed(false);
    setVoiceFailed(false);
    try {
      await start();
      setView("live");
    } catch {
      setMicError("Microphone की अनुमति दें, फिर दोबारा दबाएँ।");
    }
  }

  if (view === "live" && !listening) {
    return (
      <AfterCall
        peakRisk={peakRisk}
        analysis={analysis}
        pending={pending}
        text={text}
        familyNumber={familyNumber}
        onBack={() => setView("home")}
      />
    );
  }

  if (view === "live") {
    return (
      <>
        <LiveCall
          flags={analysis?.flags ?? []}
          text={text}
          risk={risk}
          error={error}
          onStop={() => {
            silence();
            stop();
          }}
        />
        {alertOpen && (
          <AlertScreen
            familyNumber={familyNumber}
            riskPercent={Math.round(alertRisk * 100)}
            voiceFailed={voiceFailed}
            onSpeakAgain={warn}
            onClose={closeAlert}
          />
        )}
      </>
    );
  }

  if (view === "settings") {
    return (
      <Settings
        familyNumber={familyNumber}
        onSaveNumber={setFamilyNumber}
        language={chosen}
        onLanguage={setLanguage}
        onBack={() => setView("home")}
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

      <LanguagePicker value={chosen} onChange={setLanguage} />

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

      <button
        type="button"
        onClick={() => setView("settings")}
        className="min-h-14 rounded-full border-2 border-indigo-ink bg-card font-semibold"
      >
        {familyNumber ? "परिवार का number बदलें" : "परिवार का number जोड़ें"}
      </button>

      <p className="mt-auto rounded-2xl border-2 border-indigo-ink/20 p-4">
        साधारण phone call को <strong>speaker</strong> पर रखें और भनक को दूसरे phone पर चलाएँ। Internet
        call के लिए यही phone चल सकता है। Text बनाने के लिए आवाज़ Sarvam को जाती है; भनक उसे save नहीं करती।
      </p>
    </main>
  );
}
