"use client";

import { useEffect, useRef } from "react";
import { CatMascot } from "@/components/CatMascot";
import { familyLink } from "@/lib/whatsapp";

type Props = {
  familyNumber: string;
  riskPercent: number;
  voiceFailed: boolean;
  onSpeakAgain: () => void;
  onClose: () => void;
};

export function AlertScreen({ familyNumber, riskPercent, voiceFailed, onSpeakAgain, onClose }: Props) {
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
          रुकिए! धोखा हो सकता है
        </h2>

        <ol className="rounded-3xl bg-card p-5 text-left text-xl font-semibold text-indigo-ink shadow-soft">
          <li>1. अभी phone काट दें।</li>
          <li>2. पैसा, OTP या PIN न दें।</li>
          <li>3. कोई app install न करें।</li>
          <li>4. परिवार से बात करें।</li>
        </ol>

        {voiceFailed && <p role="alert">आवाज़ नहीं चल सकी। ऊपर की बातें पढ़ें।</p>}

        <a
          href={familyLink(familyNumber, riskPercent)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex min-h-20 items-center justify-center rounded-full bg-cream font-display text-2xl font-bold text-indigo-ink shadow-soft"
        >
          परिवार को बताएँ
        </a>
        <button
          type="button"
          onClick={onSpeakAgain}
          className="min-h-14 rounded-full border-2 border-white font-semibold"
        >
          चेतावनी फिर सुनें
        </button>
        <button type="button" onClick={onClose} className="min-h-14 underline">
          बंद करें
        </button>
      </div>
    </dialog>
  );
}
