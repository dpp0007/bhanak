// Runs the app's scam check on every sample transcript and prints the results.
// Usage: npm run test:calls   (needs SARVAM_API_KEY in .env.local)
import { readdirSync, readFileSync } from "node:fs";
import { SarvamAIClient } from "sarvamai";
import { analyzeCall } from "../src/lib/server/analyze.ts";
import { ALERT_AT, CAUTION_AT, PRISM_MODEL, SCAM_QUESTION } from "../src/lib/scamQuestion.ts";

const apiSubscriptionKey = process.env.SARVAM_API_KEY;
if (!apiSubscriptionKey) {
  console.error("Set SARVAM_API_KEY in .env.local first.");
  process.exit(1);
}
const client = new SarvamAIClient({ apiSubscriptionKey });

let correct = 0;
let total = 0;
console.log(`Alert threshold: ${ALERT_AT}\n`);
console.log("| file | expected | risk | alert | result | 105B type | quotes |");
console.log("|---|---|---|---|---|---|---|");

for (const expected of ["scam", "normal"]) {
  const dir = new URL(`../test-calls/${expected}/`, import.meta.url);
  for (const name of readdirSync(dir).sort()) {
    const transcript = readFileSync(new URL(name, dir), "utf8").trim();
    const response = await client.decisions.create(
      {
        model: PRISM_MODEL,
        state: transcript,
        questions: { scam: SCAM_QUESTION },
      },
      { timeoutInSeconds: 20, maxRetries: 3 },
    );
    const answer = response.answers.scam;
    if (answer?.type !== "noul") throw new Error(`Unexpected answer for ${name}`);
    const analysis = await analyzeCall(client, transcript, "hi-IN", answer.noul >= CAUTION_AT).catch(
      (error: unknown) => {
        console.error(`Sarvam 105B failed for ${name}:`, String(error).slice(0, 300));
        return { scamType: "failed", flags: [] };
      },
    );
    const alert = answer.noul >= ALERT_AT;
    const ok = alert === (expected === "scam");
    total += 1;
    if (ok) correct += 1;
    console.log(
      `| ${name} | ${expected} | ${answer.noul.toFixed(2)} | ${alert ? "yes" : "no"} | ${ok ? "ok" : "WRONG"} | ${analysis.scamType} | ${analysis.flags.length} |`,
    );
  }
}

console.log(`\nCorrect: ${correct} of ${total}`);
