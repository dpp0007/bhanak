// The scam signs that Bhanak names, each with its screen text key.
// "other" is for scams outside this list.
export const FLAG_KEYS = {
  digital_arrest: "flagDigitalArrest",
  kyc: "flagKyc",
  courier: "flagCourier",
  otp: "flagOtp",
  lottery: "flagLottery",
  loan: "flagLoan",
  investment: "flagInvestment",
  family_emergency: "flagFamily",
  other: "flagOther",
} as const;

export type FlagType = keyof typeof FLAG_KEYS;
export const FLAG_TYPES = Object.keys(FLAG_KEYS) as FlagType[];

export type Analysis = {
  scamType: FlagType | "none";
  summary: string;
  flags: { type: FlagType; quote: string; meaning?: string }[];
};
