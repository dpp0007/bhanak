"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AfterCall } from "@/components/AfterCall";
import { AlertScreen } from "@/components/AlertScreen";
import { CatMascot } from "@/components/CatMascot";
import { LanguagePicker } from "@/components/LanguagePicker";
import { LiveCall } from "@/components/LiveCall";
import { RecordingCheck } from "@/components/RecordingCheck";
import { Settings } from "@/components/Settings";
import { useLanguage } from "@/lib/i18n";
import { isLanguageCode } from "@/lib/languages";
import { ALERT_AT, CAUTION_AT } from "@/lib/scamQuestion";
import { useAnalysis } from "@/lib/useAnalysis";
import { useCallCheck } from "@/lib/useCallCheck";
import { useChunkRecorder } from "@/lib/useChunkRecorder";
import { useStoredValue } from "@/lib/useStoredValue";
import { useWarningVoice } from "@/lib/useWarningVoice";

export function Home() {
  const { t, language, picked, setLanguage } = useLanguage();
  const [familyNumber, setFamilyNumber] = useStoredValue("bhanak.family", "");
  const [view, setView] = useState<"home" | "live" | "settings" | "recording">("home");
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [voiceFailed, setVoiceFailed] = useState(false);
  const [micError, setMicError] = useState(false);
  const { text, risk, peakRisk, call, error, addPart, reset, muteFor, heardLanguage } = useCallCheck();
  const { unlock, speak, silence } = useWarningVoice();
  const { listening, start, stop } = useChunkRecorder(addPart);

  // Red flags: during a doubtful call, and for every call after it ends.
  const { analysis, pending } = useAnalysis(
    call,
    text,
    language,
    (peakRisk ?? 0) >= CAUTION_AT,
    view === "live" && (!listening || (peakRisk ?? 0) >= CAUTION_AT),
  );

  // One alert for each call. It stays until the user closes it, even if the
  // score drops later.
  const [alertRisk, setAlertRisk] = useState<number | null>(null);
  if (alertRisk === null && risk !== null && risk >= ALERT_AT) setAlertRisk(risk);
  const alertOpen = alertRisk !== null && !alertDismissed;

  const pickedRef = useRef(picked);
  useEffect(() => {
    pickedRef.current = picked;
    document.documentElement.lang = language;
  }, [picked, language]);

  // Speak in the language that the user picked. If the user picked none, use the
  // language of the call.
  const warn = useCallback(() => {
    const heard = heardLanguage();
    navigator.vibrate?.([600, 200, 600, 200, 900]);
    muteFor(15000);
    speak(pickedRef.current ?? (isLanguageCode(heard) ? heard : "hi-IN")).then(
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
    unlock(language);
    reset();
    setMicError(false);
    setAlertRisk(null);
    setAlertDismissed(false);
    setVoiceFailed(false);
    try {
      await start();
      setView("live");
    } catch {
      setMicError(true);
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
        onBack={() => setView("home")}
      />
    );
  }

  if (view === "recording") {
    return <RecordingCheck familyNumber={familyNumber} onBack={() => setView("home")} />;
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-5 py-5">
      <header className="text-center">
        <h1 className="font-display text-5xl font-extrabold">
          भनक <span className="text-2xl text-indigo-soft">Bhanak</span>
        </h1>
        <p className="text-xl text-indigo-soft">{t("tagline")}</p>
      </header>

      <LanguagePicker value={language} onChange={setLanguage} />

      <CatMascot className="mx-auto w-36" />

      <button
        type="button"
        onClick={begin}
        className="min-h-20 w-full rounded-full bg-coral px-4 font-display text-2xl font-bold shadow-soft active:bg-coral-dark"
      >
        {t("start")}
      </button>

      {micError && (
        <p role="alert" className="rounded-2xl bg-card p-4 font-semibold shadow-soft">
          {t("micError")}
        </p>
      )}

      <button
        type="button"
        onClick={() => setView("recording")}
        className="min-h-14 rounded-full border-2 border-indigo-ink bg-card px-4 font-semibold"
      >
        {t("checkRecording")}
      </button>
      <button
        type="button"
        onClick={() => setView("settings")}
        className="min-h-14 rounded-full border-2 border-indigo-ink bg-card px-4 font-semibold"
      >
        {t(familyNumber ? "changeFamily" : "addFamily")}
      </button>

      <p className="mt-auto rounded-2xl border-2 border-indigo-ink/20 p-4">{t("speakerNote")}</p>
    </main>
  );
}
