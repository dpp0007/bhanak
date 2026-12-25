// The scam signs that Bhanak names. "other" is for scams outside this list.
export const FLAG_LABELS = {
  digital_arrest: "Digital arrest",
  kyc: "KYC",
  courier: "Courier / Parcel",
  otp: "OTP",
  lottery: "Lottery",
  loan: "Loan",
  investment: "Investment",
  family_emergency: "Family emergency",
  other: "और धोखा",
} as const;

export type FlagType = keyof typeof FLAG_LABELS;
export const FLAG_TYPES = Object.keys(FLAG_LABELS) as FlagType[];

export type Analysis = {
  scamType: FlagType | "none";
  summary: string;
  flags: { type: FlagType; quote: string }[];
};
