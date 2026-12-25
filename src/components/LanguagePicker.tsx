import { useLanguage } from "@/lib/i18n";
import { LANGUAGES } from "@/lib/languages";

export function LanguagePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useLanguage();
  return (
    <label className="rounded-3xl bg-card p-4 shadow-soft">
      <span className="mb-2 block font-semibold">
        🌐 {t("language")}
        {t("language") !== "Language" && " · Language"}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-14 w-full rounded-2xl border-2 border-indigo-ink bg-card px-4 text-xl"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}
