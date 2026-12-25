import type { Translate } from "@/lib/i18n";
import { CAUTION_AT } from "@/lib/scamQuestion";

/** Digits with country code, as wa.me needs. A 10-digit number is Indian. */
export function normalizePhone(input: string) {
  let digits = input.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) digits = `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : "";
}

/** Without a saved number, WhatsApp asks the user to choose a contact. */
export function familyLink(number: string, riskPercent: number, t: Translate) {
  // No call text in the message: it can hold private details.
  const message =
    riskPercent >= CAUTION_AT * 100
      ? t("familyScam", { percent: riskPercent })
      : t("familySafe");
  return `https://wa.me/${normalizePhone(number)}?text=${encodeURIComponent(message)}`;
}
