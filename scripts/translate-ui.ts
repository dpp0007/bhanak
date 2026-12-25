// Makes the screen texts for the other languages from en.json with Sarvam Translate.
// Usage: npm run translate   (needs SARVAM_API_KEY in .env.local)
// Docs: https://docs.sarvam.ai/api-reference/text/translate-text
import { readFileSync, writeFileSync } from "node:fs";
import { SarvamAIClient } from "sarvamai";

const apiSubscriptionKey = process.env.SARVAM_API_KEY;
if (!apiSubscriptionKey) throw new Error("Set SARVAM_API_KEY in .env.local first.");
const client = new SarvamAIClient({ apiSubscriptionKey });

const source: Record<string, string> = JSON.parse(
  readFileSync(new URL("../src/lib/i18n/en.json", import.meta.url), "utf8"),
);

// The model renames words like {percent}, so send a number in their place.
const NUMBERS = ["7701", "7702"];

async function translate(text: string, target: "bn-IN") {
  const names = text.match(/\{\w+\}/g) ?? [];
  const input = names.reduce((s, name, i) => s.replace(name, NUMBERS[i]), text);
  const { translated_text } = await client.text.translate(
    {
      input,
      source_language_code: "en-IN",
      target_language_code: target,
      model: "sarvam-translate:v1",
      numerals_format: "international",
    },
    { maxRetries: 5 },
  );
  return names.reduce((s, name, i) => {
    if (!s.includes(NUMBERS[i])) throw new Error(`Lost ${name} in ${target}: ${s}`);
    return s.replace(NUMBERS[i], name);
  }, translated_text.replace(/ \|$/, "।"));
}

for (const code of ["bn", "gu", "kn", "ml", "mr", "od", "pa", "ta", "te"]) {
  const out: Record<string, string> = {};
  for (const [key, text] of Object.entries(source)) {
    out[key] = await translate(text, `${code}-IN` as "bn-IN");
  }
  writeFileSync(
    new URL(`../src/lib/i18n/${code}.json`, import.meta.url),
    `${JSON.stringify(out, null, 2)}\n`,
  );
  console.log(code, "done");
}
