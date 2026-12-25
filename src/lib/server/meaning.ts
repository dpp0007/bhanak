import type { SarvamAIClient } from "sarvamai";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import type { Analysis } from "@/lib/redFlags";

const plain = (text: string) => text.toLowerCase().replace(/[\p{P}\p{S}\s]+/gu, "");

// Saaras writes each language in its own script, so the script tells the source.
const SCRIPTS = [
  [/\p{Script=Devanagari}/u, "hi-IN"],
  [/\p{Script=Gujarati}/u, "gu-IN"],
  [/\p{Script=Bengali}/u, "bn-IN"],
  [/\p{Script=Gurmukhi}/u, "pa-IN"],
  [/\p{Script=Oriya}/u, "od-IN"],
  [/\p{Script=Tamil}/u, "ta-IN"],
  [/\p{Script=Telugu}/u, "te-IN"],
  [/\p{Script=Kannada}/u, "kn-IN"],
  [/\p{Script=Malayalam}/u, "ml-IN"],
] as const;

const scriptOf = (text: string) => SCRIPTS.find(([script]) => script.test(text))?.[0];

/**
 * Sarvam 105B sometimes writes the summary in the language of the call, not in
 * the user's language. The script shows this; then translate it.
 */
async function fixSummary(client: SarvamAIClient, summary: string, language: LanguageCode) {
  const wanted = scriptOf(LANGUAGES.find((l) => l.code === language)!.label);
  const written = scriptOf(summary);
  if (written === wanted) return summary;
  const source = SCRIPTS.find(([script]) => script === written)?.[1] ?? "en-IN";
  try {
    const { translated_text } = await client.text.translate(
      {
        input: summary.slice(0, 2000),
        source_language_code: source,
        target_language_code: language,
        model: "sarvam-translate:v1",
      },
      { timeoutInSeconds: 8, maxRetries: 1 },
    );
    return translated_text;
  } catch {
    return summary;
  }
}

function sourceOf(quote: string, target: LanguageCode): LanguageCode {
  const found = SCRIPTS.find(([script]) => script.test(quote));
  if (found) return found[1];
  // Latin script: English, or Hinglish when the reader wants English.
  return target === "en-IN" ? "hi-IN" : "en-IN";
}

/**
 * Adds the meaning of each quoted line in the user's language, with Sarvam
 * Translate. So a
 * Gujarati call is clear to a Hindi or English reader. The quote stays as heard.
 * Docs: https://docs.sarvam.ai/api-reference/text/translate-text
 */
export async function addMeanings(
  client: SarvamAIClient,
  analysis: Analysis,
  language: LanguageCode,
): Promise<Analysis> {
  const flags = await Promise.all(
    analysis.flags.map(async (flag) => {
      const source = sourceOf(flag.quote, language);
      if (source === language) return flag;
      try {
        const { translated_text } = await client.text.translate(
          {
            input: flag.quote.slice(0, 1000),
            source_language_code: source,
            target_language_code: language,
            // Mayura turned "your KYC has stopped" into "your KYC is done" in a test.
            model: "sarvam-translate:v1",
          },
          { timeoutInSeconds: 8, maxRetries: 1 },
        );
        const same = plain(translated_text) === plain(flag.quote);
        return same ? flag : { ...flag, meaning: translated_text };
      } catch {
        // The quote alone is still useful.
        return flag;
      }
    }),
  );
  return { ...analysis, flags, summary: await fixSummary(client, analysis.summary, language) };
}
