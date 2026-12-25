// Makes the sample calls in public/samples with Bulbul. They are invented.
// Usage: npm run samples   (needs SARVAM_API_KEY in .env.local)
import { writeFileSync } from "node:fs";
import { SarvamAIClient } from "sarvamai";

const apiSubscriptionKey = process.env.SARVAM_API_KEY;
if (!apiSubscriptionKey) throw new Error("Set SARVAM_API_KEY in .env.local first.");
const client = new SarvamAIClient({ apiSubscriptionKey });

const SAMPLES = [
  {
    name: "scam-hindi",
    language: "hi-IN",
    text: "मैं CBI से बोल रहा हूँ। आपके Aadhaar से money laundering हुई है। आप अभी digital arrest में हैं। किसी को बताया तो जेल होगी। जाँच के लिए अपने पैसे इस account में तुरंत भेजिए।",
  },
  {
    name: "scam-gujarati",
    language: "gu-IN",
    text: "હું બેંકમાંથી બોલું છું. તમારું KYC બંધ થઈ ગયું છે, આજે રાત્રે ખાતું બંધ થઈ જશે. હમણાં જ તમારો કાર્ડ નંબર અને OTP મને કહો.",
  },
  {
    name: "normal-english",
    language: "en-IN",
    text: "Hello, I am calling from Sharma clinic. Your appointment is tomorrow at eleven in the morning. Please bring your old reports. If you want another time, just tell us.",
  },
] as const;

for (const sample of SAMPLES) {
  const result = await client.textToSpeech.convert({
    text: sample.text,
    language_code: sample.language,
    model: "bulbul:v4-flash",
    output_audio_codec: "mp3",
    speech_sample_rate: 16000,
  });
  writeFileSync(
    new URL(`../public/samples/${sample.name}.mp3`, import.meta.url),
    Buffer.from(result.audios.join(""), "base64"),
  );
  console.log(sample.name, "done");
}
