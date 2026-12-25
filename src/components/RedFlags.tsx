import { useLanguage } from "@/lib/i18n";
import { FLAG_KEYS, type Analysis } from "@/lib/redFlags";

export function RedFlags({ flags }: { flags: Analysis["flags"] }) {
  const { t } = useLanguage();
  if (flags.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2" aria-label={t("redFlags")}>
      {flags.map((flag) => (
        <li key={flag.quote} className="rounded-3xl bg-card p-4 shadow-soft">
          <span className="rounded-full bg-indigo-ink px-3 py-1 font-semibold text-white">
            {t(FLAG_KEYS[flag.type])}
          </span>
          <q className="mt-2 block text-xl">{flag.quote}</q>
          {flag.meaning && <p className="mt-1 text-indigo-soft">= {flag.meaning}</p>}
        </li>
      ))}
    </ul>
  );
}
