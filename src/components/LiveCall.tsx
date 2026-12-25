import { CatMascot } from "@/components/CatMascot";
import { RedFlags } from "@/components/RedFlags";
import { RiskMeter } from "@/components/RiskMeter";
import { useLanguage } from "@/lib/i18n";
import type { Analysis } from "@/lib/redFlags";
import { riskLevel } from "@/lib/scamQuestion";

type Props = {
  flags: Analysis["flags"];
  text: string;
  risk: number | null;
  error: boolean;
  onStop: () => void;
};

export function LiveCall({ flags, text, risk, error, onStop }: Props) {
  const { t } = useLanguage();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
      <div className="relative mx-auto w-40">
        <span aria-hidden className="pulse-ring absolute inset-2 rounded-full bg-coral/60" />
        <CatMascot mood={risk === null ? "safe" : riskLevel(risk)} className="relative w-full" />
      </div>

      <RiskMeter risk={risk} />

      {error && (
        <p role="alert" className="rounded-2xl bg-card p-4 font-semibold shadow-soft">
          {t("checkError")}
        </p>
      )}

      <RedFlags flags={flags} />

      <section className="rounded-3xl bg-card p-4 shadow-soft">
        <h2 className="mb-1 font-semibold text-indigo-soft">{t("callText")}</h2>
        <p className="max-h-52 overflow-y-auto text-xl">{text || "…"}</p>
      </section>

      <button
        type="button"
        onClick={onStop}
        className="sticky bottom-4 mt-auto min-h-20 w-full rounded-full bg-coral font-display text-2xl font-bold shadow-soft active:bg-coral-dark"
      >
        {t("stop")}
      </button>
    </main>
  );
}
