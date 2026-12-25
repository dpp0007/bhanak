import { SarvamAIError } from "sarvamai";
import { PRISM_MODEL, SCAM_QUESTION } from "@/lib/scamQuestion";
import { sarvam } from "@/lib/server/sarvam";

// About 60 seconds of speech is much shorter than this.
const MAX_CHARS = 4000;

/** Recent call text in, scam probability (0 to 1) from Sarvam Prism out. */
export async function POST(request: Request) {
  const client = sarvam();
  if (!client) {
    return Response.json({ error: "SARVAM_API_KEY is not set in .env.local" }, { status: 500 });
  }

  const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) {
    return Response.json({ error: "Send the call text in the 'text' field." }, { status: 400 });
  }

  try {
    const result = await client.decisions.create(
      {
        model: PRISM_MODEL,
        state: text.slice(-MAX_CHARS),
        questions: { scam: SCAM_QUESTION },
      },
      { timeoutInSeconds: 10, maxRetries: 1 },
    );
    const answer = result.answers.scam;
    if (answer?.type !== "noul") throw new Error("Unexpected answer type");
    return Response.json({ risk: answer.noul });
  } catch (error) {
    const status = error instanceof SarvamAIError ? error.statusCode : undefined;
    console.error("Prism request failed", status ?? "no status");
    return Response.json(
      { error: "Scam check failed.", upstreamStatus: status ?? null },
      { status: 502 },
    );
  }
}
