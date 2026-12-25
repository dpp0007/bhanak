import { RedFlags } from "@/components/RedFlags";
import { FLAG_LABELS, type Analysis } from "@/lib/redFlags";
import { riskLevel, type RiskLevel } from "@/lib/scamQuestion";
import { familyLink } from "@/lib/whatsapp";

const HEADLINE: Record<RiskLevel, { words: string; color: string }> = {
  safe: { words: "बड़ा खतरा नहीं दिखा", color: "text-safe" },
  suspicious: { words: "इस call पर शक है", color: "text-warn" },
  scam: { words: "यह धोखा हो सकता है", color: "text-danger" },
};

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
  const headline = peakRisk === null ? null : HEADLINE[riskLevel(peakRisk)];
  const percent = Math.round((peakRisk ?? 0) * 100);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-5 py-6">
      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <h1 className={`font-display text-3xl font-extrabold ${headline?.color ?? ""}`}>
          {headline?.words ?? (text ? "जाँच रही हूँ…" : "कोई बात सुनाई नहीं दी")}
        </h1>
        {peakRisk !== null && <p className="text-indigo-soft">सबसे ज़्यादा खतरा: {percent}%</p>}
        {analysis && analysis.scamType !== "none" && (
          <p className="mt-2 font-semibold">किस तरह का: {FLAG_LABELS[analysis.scamType]}</p>
        )}
        <p aria-live="polite" className="mt-2 text-xl">
          {analysis?.summary ?? (pending ? "सारांश बन रहा है…" : "")}
        </p>
        {!analysis && !pending && text && <p>सारांश नहीं बन सका।</p>}
      </section>

      {analysis && <RedFlags flags={analysis.flags} />}

      <section className="rounded-3xl bg-card p-5 shadow-soft">
        <h2 className="font-display text-2xl font-bold">अब क्या करें</h2>
        <p className="mt-1">पैसा चला गया है या OTP बता दिया है? देर न करें:</p>
        {/* Number and portal checked on cybercrime.gov.in, 25 December 2026. */}
        <a
          href="tel:1930"
          className="mt-3 flex min-h-14 items-center justify-center rounded-full border-2 border-indigo-ink font-bold"
        >
          1930 पर call करें (Cyber Crime Helpline)
        </a>
        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex min-h-14 items-center justify-center rounded-full border-2 border-indigo-ink font-bold"
        >
          cybercrime.gov.in पर शिकायत करें
        </a>
        <p className="mt-3">अपने bank को भी तुरंत बताएँ। शक हो तो वापस call न करें।</p>
      </section>

      <a
        href={familyLink(familyNumber, percent)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-20 items-center justify-center rounded-full bg-coral font-display text-2xl font-bold shadow-soft"
      >
        परिवार को बताएँ
      </a>
      <button type="button" onClick={onBack} className="min-h-14 underline">
        वापस जाएँ
      </button>
    </main>
  );
}
