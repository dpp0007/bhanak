import { SarvamAIError } from "sarvamai";
import { sarvam } from "@/lib/server/sarvam";

// A 5-second part is much smaller than this.
const MAX_BYTES = 2 * 1024 * 1024;

/**
 * One short audio part in, text out. Saaras REST accepts up to 30 seconds.
 * Docs: https://docs.sarvam.ai/api-reference/speech-to-text/transcribe
 * The audio stays in memory. Do not write it to disk or to logs.
 */
export async function POST(request: Request) {
  const client = sarvam();
  if (!client) {
    return Response.json({ error: "SARVAM_API_KEY is not set in .env.local" }, { status: 500 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Send an audio file in the 'file' field." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "Audio part is too large." }, { status: 413 });
  }

  try {
    const result = await client.speechToText.transcribe(
      {
        // Browsers send "audio/webm;codecs=opus" and the API rejects that type.
        // The SDK keeps a Blob's own type, so make a new Blob with the base type.
        file: {
          data: new Blob([file], { type: file.type.split(";")[0] }),
          filename: file.name,
        },
        model: "saaras:v4",
        mode: "codemix",
        language_code: "unknown",
      },
      { timeoutInSeconds: 20, maxRetries: 1 },
    );
    return Response.json({
      transcript: result.transcript,
      languageCode: result.language_code ?? null,
    });
  } catch (error) {
    const status = error instanceof SarvamAIError ? error.statusCode : undefined;
    console.error("Saaras request failed", status ?? "no status");
    return Response.json(
      { error: "Speech to text failed.", upstreamStatus: status ?? null },
      { status: 502 },
    );
  }
}
