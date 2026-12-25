import { SarvamAIError } from "sarvamai";
import { DEFAULT_LANGUAGE, isLanguageCode } from "@/lib/languages";
import { analyzeCall } from "@/lib/server/analyze";
import { addMeanings } from "@/lib/server/meaning";
import { sarvam } from "@/lib/server/sarvam";

// Room for several minutes of speech.
const MAX_CHARS = 8000;

/** Call text in, scam type, short summary and quoted red-flag lines out. */
export async function POST(request: Request) {
  const client = sarvam();
  if (!client) {
    return Response.json({ error: "SARVAM_API_KEY is not set in .env.local" }, { status: 500 });
  }

  const body = (await request.json().catch(() => null)) as
    | { text?: unknown; language?: unknown; suspected?: unknown }
    | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) {
    return Response.json({ error: "Send the call text in the 'text' field." }, { status: 400 });
  }
  const language = isLanguageCode(body?.language) ? body.language : DEFAULT_LANGUAGE;

  try {
    const analysis = await analyzeCall(
      client,
      text.slice(-MAX_CHARS),
      language,
      body?.suspected === true,
    );
    return Response.json(await addMeanings(client, analysis, language));
  } catch (error) {
    const status = error instanceof SarvamAIError ? error.statusCode : undefined;
    console.error("Sarvam 105B request failed", status ?? "bad reply");
    return Response.json({ error: "Call analysis failed." }, { status: 502 });
  }
}
