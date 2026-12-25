import { CatMascot } from "@/components/CatMascot";
import { RiskMeter } from "@/components/RiskMeter";
import { riskLevel } from "@/lib/scamQuestion";

type Props = {
  listening: boolean;
  text: string;
  risk: number | null;
  error: string;
  onStop: () => void;
  onBack: () => void;
};

export function LiveCall({ listening, text, risk, error, onStop, onBack }: Props) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
      <div className="relative mx-auto w-40">
        {listening && (
          <span aria-hidden className="pulse-ring absolute inset-2 rounded-full bg-coral/60" />
        )}
        <CatMascot mood={risk === null ? "safe" : riskLevel(risk)} className="relative w-full" />
      </div>

      <RiskMeter risk={risk} />

      {error && (
        <p role="alert" className="rounded-2xl bg-card p-4 font-semibold shadow-soft">
          {error}
        </p>
      )}

      <section className="rounded-3xl bg-card p-4 shadow-soft">
        <h2 className="mb-1 font-semibold text-indigo-soft">Call की बातें</h2>
        <p className="max-h-52 overflow-y-auto text-xl">{text || "…"}</p>
      </section>

      <button
        type="button"
        onClick={listening ? onStop : onBack}
        className="sticky bottom-4 mt-auto min-h-20 w-full rounded-full bg-coral font-display text-2xl font-bold shadow-soft active:bg-coral-dark"
      >
        {listening ? "रोकें · Stop" : "वापस जाएँ"}
      </button>
    </main>
  );
}
