"use client";

import { useEffect, useRef } from "react";
import { CatMascot } from "@/components/CatMascot";
import { useLanguage } from "@/lib/i18n";
import { familyLink } from "@/lib/whatsapp";

type Props = {
  familyNumber: string;
  riskPercent: number;
  voiceFailed: boolean;
  onSpeakAgain: () => void;
  onClose: () => void;
};

export function AlertScreen({ familyNumber, riskPercent, voiceFailed, onSpeakAgain, onClose }: Props) {
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);

  // A modal dialog keeps the focus inside and hides the page behind it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="alert-title"
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-danger text-white"
    >
      <div className="mx-auto flex min-h-full max-w-md flex-col gap-4 px-5 py-6 text-center">
        <div className="mx-auto rounded-full bg-cream p-3">
          <CatMascot mood="scam" className="w-28" />
        </div>
        <h2 id="alert-title" className="font-display text-4xl font-extrabold">
          {t("alertTitle")}
        </h2>

        <ol className="list-inside list-decimal rounded-3xl bg-card p-5 text-left text-xl font-semibold text-indigo-ink shadow-soft">
          <li>{t("step1")}</li>
          <li>{t("step2")}</li>
          <li>{t("step3")}</li>
          <li>{t("step4")}</li>
        </ol>

        {voiceFailed && <p role="alert">{t("voiceFailed")}</p>}

        <a
          href={familyLink(familyNumber, riskPercent, t)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex min-h-20 items-center justify-center rounded-full bg-cream font-display text-2xl font-bold text-indigo-ink shadow-soft"
        >
          {t("tellFamily")}
        </a>
        <button
          type="button"
          onClick={onSpeakAgain}
          className="min-h-14 rounded-full border-2 border-white font-semibold"
        >
          {t("hearAgain")}
        </button>
        <button type="button" onClick={onClose} className="min-h-14 underline">
          {t("close")}
        </button>
      </div>
    </dialog>
  );
}
