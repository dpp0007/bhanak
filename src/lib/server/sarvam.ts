import { SarvamAIClient } from "sarvamai";

/** Server only. The API key must never go to the browser. */
export function sarvam() {
  const apiSubscriptionKey = process.env.SARVAM_API_KEY;
  if (!apiSubscriptionKey) return null;
  return new SarvamAIClient({ apiSubscriptionKey });
}
