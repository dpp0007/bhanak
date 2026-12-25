"use client";

import { useLanguage } from "@/lib/i18n";

export type CatMood = "safe" | "suspicious" | "scam";

const LABEL = { safe: "catSafe", suspicious: "catSuspicious", scam: "catScam" } as const;

const EARS: Record<CatMood, { left: string; right: string }> = {
  safe: { left: "M52 92 L18 38 L92 62 Z", right: "M148 92 L182 38 L108 62 Z" },
  suspicious: { left: "M50 90 L40 6 L96 60 Z", right: "M150 90 L160 6 L104 60 Z" },
  scam: { left: "M50 90 L28 8 L96 60 Z", right: "M150 90 L172 8 L104 60 Z" },
};

/** A spiky outline around the head, used when the fur is puffed. */
const FUR = Array.from({ length: 48 }, (_, i) => {
  const angle = (i / 48) * Math.PI * 2;
  const r = i % 2 ? 72 : 90;
  const x = 100 + Math.cos(angle) * r;
  const y = 118 + Math.sin(angle) * r * 0.92;
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}).join(" ");

export function CatMascot({ mood = "safe", className }: { mood?: CatMood; className?: string }) {
  const { t } = useLanguage();
  const ears = EARS[mood];
  return (
    <svg viewBox="0 0 200 210" role="img" aria-label={t(LABEL[mood])} className={className}>
      {mood === "scam" && <polygon points={FUR} fill="#4a4380" />}
      <path d={ears.left} fill="#4a4380" stroke="#4a4380" strokeWidth="10" strokeLinejoin="round" />
      <path d={ears.right} fill="#4a4380" stroke="#4a4380" strokeWidth="10" strokeLinejoin="round" />
      <path d={ears.left} fill="#ff7a66" transform="translate(30 30) scale(0.58)" />
      <path d={ears.right} fill="#ff7a66" transform="translate(54 30) scale(0.58)" />
      <ellipse cx="100" cy="120" rx="72" ry="66" fill="#4a4380" />
      <ellipse cx="100" cy="146" rx="42" ry="32" fill="#fbf7ef" />

      {mood === "safe" ? (
        <g fill="none" stroke="#fbf7ef" strokeWidth="6" strokeLinecap="round">
          <path d="M60 108 q12 12 24 0" />
          <path d="M116 108 q12 12 24 0" />
        </g>
      ) : (
        <g>
          <circle cx="72" cy="108" r={mood === "scam" ? 17 : 14} fill="#fbf7ef" />
          <circle cx="128" cy="108" r={mood === "scam" ? 17 : 14} fill="#fbf7ef" />
          <circle cx="72" cy="108" r={mood === "scam" ? 5 : 8} fill="#211b52" />
          <circle cx="128" cy="108" r={mood === "scam" ? 5 : 8} fill="#211b52" />
        </g>
      )}

      <path d="M93 134 h14 l-7 8 Z" fill="#ff7a66" />
      {mood === "scam" ? (
        <ellipse cx="100" cy="158" rx="9" ry="11" fill="#211b52" />
      ) : (
        <path
          d="M86 150 q7 10 14 -3 q7 13 14 3"
          fill="none"
          stroke="#211b52"
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
      <g stroke="#fbf7ef" strokeWidth="3" strokeLinecap="round">
        <path d="M50 134 L14 128" />
        <path d="M50 146 L16 152" />
        <path d="M150 134 L186 128" />
        <path d="M150 146 L184 152" />
      </g>
    </svg>
  );
}
