import { CAUTION_AT } from "@/lib/scamQuestion";

/** Digits with country code, as wa.me needs. A 10-digit number is Indian. */
export function normalizePhone(input: string) {
  let digits = input.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) digits = `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : "";
}

/** Without a saved number, WhatsApp asks the user to choose a contact. */
export function familyLink(number: string, riskPercent: number) {
  // No call text in the message: it can hold private details.
  const message =
    riskPercent >= CAUTION_AT * 100
      ? `मुझे अभी एक शक वाला call आया है। भनक के अनुसार यह धोखा हो सकता है (खतरा ${riskPercent}%)। ` +
        "कृपया मुझे तुरंत phone करें।"
      : "मुझे अभी एक call आया था। कृपया समय मिलते ही मुझे phone करें।";
  return `https://wa.me/${normalizePhone(number)}?text=${encodeURIComponent(message)}`;
}
