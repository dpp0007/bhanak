// Does the scam check work in other languages? Translates the 20 test calls with
// Sarvam Translate (kept in test-calls-languages/) and runs Sarvam Prism on them.
// Usage: npm run test:languages   (needs SARVAM_API_KEY in .env.local)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { SarvamAIClient } from "sarvamai";
import { ALERT_AT, PRISM_MODEL, SCAM_QUESTION } from "../src/lib/scamQuestion.ts";

const apiSubscriptionKey = process.env.SARVAM_API_KEY;
if (!apiSubscriptionKey) throw new Error("Set SARVAM_API_KEY in .env.local first.");
const client = new SarvamAIClient({ apiSubscriptionKey });

const LANGUAGES = {
  "en-IN": "English",
  "bn-IN": "Bengali",
  "gu-IN": "Gujarati",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "mr-IN": "Marathi",
  "od-IN": "Odia",
  "pa-IN": "Punjabi",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
} as const;

const calls = (["scam", "normal"] as const).flatMap((kind) => {
  const dir = new URL(`../test-calls/${kind}/`, import.meta.url);
  return readdirSync(dir)
    .sort()
    .map((name) => ({ id: `${kind}/${name}`, kind, text: readFileSync(new URL(name, dir), "utf8").trim() }));
});

console.log("| language | scam calls with alert | normal calls with alert | alerts wrong on |");
console.log("|---|---|---|---|");

for (const [code, language] of Object.entries(LANGUAGES)) {
  const file = new URL(`../test-calls-languages/${code}.json`, import.meta.url);
  const saved: Record<string, string> = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  let caught = 0;
  let falseAlarms = 0;
  const wrong: string[] = [];

  for (const call of calls) {
    saved[call.id] ??= (
      await client.text.translate(
        {
          input: call.text,
          source_language_code: "hi-IN",
          target_language_code: code as keyof typeof LANGUAGES,
          model: "sarvam-translate:v1",
        },
        { maxRetries: 5 },
      )
    ).translated_text;

    const response = await client.decisions.create(
      { model: PRISM_MODEL, state: saved[call.id], questions: { scam: SCAM_QUESTION } },
      { timeoutInSeconds: 20, maxRetries: 5 },
    );
    const answer = response.answers.scam;
    if (answer?.type !== "noul") throw new Error(`Unexpected answer for ${call.id}`);
    const alert = answer.noul >= ALERT_AT;
    if (alert && call.kind === "scam") caught += 1;
    if (alert && call.kind === "normal") falseAlarms += 1;
    if (alert !== (call.kind === "scam")) wrong.push(`${call.id.replace(".txt", "")} (${answer.noul.toFixed(2)})`);
  }

  writeFileSync(file, `${JSON.stringify(saved, null, 2)}\n`);
  console.log(`| ${language} | ${caught} / 10 | ${falseAlarms} / 10 | ${wrong.join(", ") || "none"} |`);
}
