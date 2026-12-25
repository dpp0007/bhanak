import { useState } from "react";
import { LanguagePicker } from "@/components/LanguagePicker";
import { normalizePhone } from "@/lib/whatsapp";

type Props = {
  familyNumber: string;
  onSaveNumber: (value: string) => void;
  language: string;
  onLanguage: (value: string) => void;
  onBack: () => void;
};

export function Settings({ familyNumber, onSaveNumber, language, onLanguage, onBack }: Props) {
  const [number, setNumber] = useState(familyNumber);
  const invalid = number.trim() !== "" && !normalizePhone(number);

  return (
    <form
      className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (invalid) return;
        onSaveNumber(number.trim());
        onBack();
      }}
    >
      <h1 className="font-display text-4xl font-extrabold">Settings</h1>

      <label className="rounded-3xl bg-card p-4 shadow-soft">
        <span className="mb-2 block font-semibold">परिवार का WhatsApp number</span>
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="98765 43210"
          aria-invalid={invalid}
          className="h-14 w-full rounded-2xl border-2 border-indigo-ink px-4 text-xl"
        />
        {invalid && (
          <span role="alert" className="mt-2 block font-semibold text-danger">
            10 अंकों का number लिखें।
          </span>
        )}
      </label>

      <LanguagePicker value={language} onChange={onLanguage} />

      <p className="text-indigo-soft">यह number सिर्फ़ इसी phone के browser में रहता है।</p>

      <button
        type="submit"
        className="mt-auto min-h-20 rounded-full bg-coral font-display text-2xl font-bold shadow-soft active:bg-coral-dark"
      >
        Save करें
      </button>
    </form>
  );
}
