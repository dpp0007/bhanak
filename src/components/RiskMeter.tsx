import { riskLevel, type RiskLevel } from "@/lib/scamQuestion";

const VIEW: Record<RiskLevel, { words: string; text: string; bar: string }> = {
  safe: { words: "अभी ठीक लग रहा है", text: "text-safe", bar: "bg-safe" },
  suspicious: { words: "सावधान रहें", text: "text-warn", bar: "bg-warn" },
  scam: { words: "खतरा! धोखा हो सकता है", text: "text-danger", bar: "bg-danger" },
};

export function RiskMeter({ risk }: { risk: number | null }) {
  const view = risk === null ? null : VIEW[riskLevel(risk)];
  const percent = Math.round((risk ?? 0) * 100);
  return (
    <section className="rounded-3xl bg-card p-4 shadow-soft">
      <p aria-live="polite" className={`font-display text-2xl font-bold ${view?.text ?? ""}`}>
        {view?.words ?? "सुन रही हूँ…"}
      </p>
      <div
        role="meter"
        aria-label="खतरा"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-5 overflow-hidden rounded-full bg-indigo-ink/10"
      >
        <div
          className={`h-full rounded-full transition-all motion-reduce:transition-none ${view?.bar ?? ""}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {risk !== null && <p className="mt-1 text-indigo-soft">खतरा: {percent}%</p>}
    </section>
  );
}
