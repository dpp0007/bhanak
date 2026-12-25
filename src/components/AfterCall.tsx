import { RedFlags } from "@/components/RedFlags";
import { useLanguage } from "@/lib/i18n";
import { FLAG_KEYS, type Analysis } from "@/lib/redFlags";
import { riskLevel } from "@/lib/scamQuestion";
import { familyLink } from "@/lib/whatsapp";

const HEADLINE = {
  safe: { key: "cardSafe", color: "text-safe" },
  suspicious: { key: "cardSuspicious", color: "text-warn" },
  scam: { key: "cardScam", color: "text-danger" },
} as const;

type Props = {
  /** Highest score of the call, or null if nothing was checked. */
  peakRisk: number | null;
  analysis: Analysis | null;
  pending: boolean;
  text: string;
  familyNumber: string;
  onBack: () => void;
};

export function AfterCall({ peakRisk, analysis, pending, text, familyNumber, onBack }: Props) {
  const { t } = useLanguage();
  const headline = peakRisk === null ? null : HEADLINE[riskLevel(peakRisk)];
  const percent = Math.round((peakRisk ?? 0) * 100);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-5 py-6">
      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <h1 className={`font-display text-3xl font-extrabold ${headline?.color ?? ""}`}>
          {headline ? t(headline.key) : t(text ? "checking" : "nothingHeard")}
        </h1>
        {peakRisk !== null && <p className="text-indigo-soft">{t("peakRisk", { percent })}</p>}
        {analysis && analysis.scamType !== "none" && (
          <p className="mt-2 font-semibold">
            {t("scamKind")}: {t(FLAG_KEYS[analysis.scamType])}
          </p>
        )}
        <p aria-live="polite" className="mt-2 text-xl">
          {analysis?.summary ?? (pending ? t("summaryPending") : "")}
        </p>
        {!analysis && !pending && text && <p>{t("summaryFailed")}</p>}
      </section>

      {analysis && <RedFlags flags={analysis.flags} />}

      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="font-display text-2xl font-bold">{t("nextSteps")}</h2>
        <p className="mt-1">{t("moneyLost")}</p>
        {/* Number and portal checked on cybercrime.gov.in, 25 December 2026. */}
        <a
          href="tel:1930"
          className="mt-3 flex min-h-14 items-center justify-center rounded-full border-2 border-indigo-ink px-4 py-2 text-center font-bold"
        >
          {t("call1930")}
        </a>
        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex min-h-14 items-center justify-center rounded-full border-2 border-indigo-ink px-4 py-2 text-center font-bold"
        >
          {t("reportOnline")}
        </a>
        <p className="mt-3">{t("tellBank")}</p>
      </section>

      <a
        href={familyLink(familyNumber, percent, t)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-20 items-center justify-center rounded-full bg-coral font-display text-2xl font-bold shadow-soft"
      >
        {t("tellFamily")}
      </a>
      <button type="button" onClick={onBack} className="min-h-14 underline">
        {t("back")}
      </button>
    </main>
  );
}
