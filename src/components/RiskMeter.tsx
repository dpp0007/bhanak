import { useLanguage } from "@/lib/i18n";
import { riskLevel } from "@/lib/scamQuestion";

const VIEW = {
  safe: { key: "levelSafe", text: "text-safe", bar: "bg-safe" },
  suspicious: { key: "levelSuspicious", text: "text-warn", bar: "bg-warn" },
  scam: { key: "levelScam", text: "text-danger", bar: "bg-danger" },
} as const;

export function RiskMeter({ risk }: { risk: number | null }) {
  const { t } = useLanguage();
  const view = risk === null ? null : VIEW[riskLevel(risk)];
  const percent = Math.round((risk ?? 0) * 100);
  return (
    <section className="rounded-3xl bg-card p-4 shadow-soft">
      <p aria-live="polite" className={`font-display text-2xl font-bold ${view?.text ?? ""}`}>
        {view ? t(view.key) : t("listening")}
      </p>
      <div
        role="meter"
        aria-label={t("riskPercent", { percent })}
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
      {risk !== null && <p className="mt-1 text-indigo-soft">{t("riskPercent", { percent })}</p>}
    </section>
  );
}
