import { SarvamAIError } from "sarvamai";
import { isLanguageCode, type LanguageCode } from "@/lib/languages";
import { sarvam } from "@/lib/server/sarvam";
import { WARNINGS } from "@/lib/warnings";

// Only the fixed warnings are spoken, so keep each one after the first request.
const cache = new Map<LanguageCode, ArrayBuffer>();

/**
 * The spoken scam warning from Bulbul, as MP3. The caller chooses only the
 * language, never the text, so nobody can use this route to speak other things.
 * Docs: https://docs.sarvam.ai/api-reference/text-to-speech/convert
 */
export async function GET(request: Request) {
  const language = new URL(request.url).searchParams.get("language");
  if (!isLanguageCode(language)) {
    return Response.json({ error: "Unknown language." }, { status: 400 });
  }

  let audio = cache.get(language);
  if (!audio) {
    const client = sarvam();
    if (!client) {
      return Response.json({ error: "SARVAM_API_KEY is not set in .env.local" }, { status: 500 });
    }
    try {
      const result = await client.textToSpeech.convert(
        {
          text: WARNINGS[language],
          language_code: language,
          model: "bulbul:v4-flash",
          output_audio_codec: "mp3",
          pace: 0.95,
        },
        { timeoutInSeconds: 20, maxRetries: 1 },
      );
      audio = new Uint8Array(Buffer.from(result.audios.join(""), "base64")).buffer;
      cache.set(language, audio);
    } catch (error) {
      const status = error instanceof SarvamAIError ? error.statusCode : undefined;
      console.error("Bulbul request failed", status ?? "no status");
      return Response.json({ error: "Text to speech failed." }, { status: 502 });
    }
  }

  return new Response(audio, {
    headers: { "content-type": "audio/mpeg", "cache-control": "public, max-age=86400" },
  });
}
