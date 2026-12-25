import { NextResponse, type NextRequest } from "next/server";

// A simple request limit, so that one visitor cannot use up the Sarvam credits.
// A live call needs about 36 requests in a minute for all routes together.
// The count lives in the memory of one server instance: it slows abuse, it does
// not stop a determined person.
const LIMIT = 90;
const WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

export function proxy(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  if (hits.size > 10_000) hits.clear();

  let entry = hits.get(ip);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
    hits.set(ip, entry);
  }
  entry.count += 1;

  if (entry.count > LIMIT) {
    return NextResponse.json({ error: "Too many requests. Wait a minute." }, { status: 429 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/api/:path*" };
