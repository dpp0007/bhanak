import { useState } from "react";
import { AfterCall } from "@/components/AfterCall";
import { CatMascot } from "@/components/CatMascot";
import { useLanguage } from "@/lib/i18n";
import { CAUTION_AT } from "@/lib/scamQuestion";
import { useAnalysis } from "@/lib/useAnalysis";
import { useRecordingCheck } from "@/lib/useRecordingCheck";

// Made with Bulbul by scripts/make-samples.ts. No real call or person.
const SAMPLES = [
  { file: "/samples/scam-hindi.mp3", key: "sampleHindi" },
  { file: "/samples/scam-gujarati.mp3", key: "sampleGujarati" },
  { file: "/samples/normal-english.mp3", key: "sampleNormal" },
] as const;

export function RecordingCheck({ familyNumber, onBack }: { familyNumber: string; onBack: () => void }) {
  const { t, language } = useLanguage();
  const { run, status, done, total, text, peakRisk, check, reset } = useRecordingCheck();
  const { analysis, pending } = useAnalysis(
    run,
    text,
    language,
    (peakRisk ?? 0) >= CAUTION_AT,
    status === "done",
  );
  const [sample, setSample] = useState<string | null>(null);

  if (status === "done") {
    return (
      <AfterCall
        peakRisk={peakRisk}
        analysis={analysis}
        pending={pending}
        text={text}
        familyNumber={familyNumber}
        onBack={reset}
      />
    );
  }

  async function trySample(url: string) {
    setSample(url);
    const res = await fetch(url);
    await check(await res.blob());
  }

  const working = status === "working";

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-5 py-6">
      <h1 className="font-display text-3xl font-extrabold">{t("checkRecording")}</h1>
      <CatMascot className="mx-auto w-32" />

      {working ? (
        <section className="rounded-3xl bg-card p-5 text-center shadow-soft">
          <p role="status" className="text-xl font-semibold">
            {total ? t("progress", { done: Math.min(done + 1, total), total }) : t("checking")}
          </p>
          {/* Let the user hear the sample while it is checked. */}
          {sample && <audio src={sample} controls autoPlay className="mt-3 w-full" />}
        </section>
      ) : (
        <>
          <p>{t("uploadHelp")}</p>
          {(status === "badFile" || status === "error") && (
            <p role="alert" className="rounded-2xl bg-card p-4 font-semibold shadow-soft">
              {t(status === "badFile" ? "badFile" : "checkError")}
            </p>
          )}
          <label className="flex min-h-20 cursor-pointer items-center justify-center rounded-full bg-coral px-4 text-center font-display text-2xl font-bold shadow-soft focus-within:outline-4">
            {t("chooseFile")}
            <input
              type="file"
              accept="audio/*,video/mp4,.m4a,.amr"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setSample(null);
                void check(file);
              }}
            />
          </label>

          <section className="rounded-3xl bg-card p-4 shadow-soft">
            <h2 className="mb-2 font-semibold">{t("trySample")}</h2>
            {SAMPLES.map((s) => (
              <button
                key={s.file}
                type="button"
                onClick={() => void trySample(s.file)}
                className="mb-2 min-h-14 w-full rounded-full border-2 border-indigo-ink px-4 font-semibold"
              >
                ▶ {t(s.key)}
              </button>
            ))}
          </section>
        </>
      )}

      <button
        type="button"
        onClick={() => {
          reset();
          onBack();
        }}
        className="mt-auto min-h-14 underline"
      >
        {t("back")}
      </button>
    </main>
  );
}
