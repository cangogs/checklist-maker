import { NextRequest } from "next/server";
import { generateChecklist } from "@/lib/openai";

const rateLimitMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 10;

  const timestamps = rateLimitMap.get(ip) || [];
  const recent = timestamps.filter((t) => now - t < windowMs);
  rateLimitMap.set(ip, recent);

  if (recent.length >= maxRequests) {
    return true;
  }

  recent.push(now);
  return false;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";

  if (isRateLimited(ip)) {
    return Response.json(
      { error: "Too many requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const { prompt } = body;

    if (!prompt || typeof prompt !== "string") {
      return Response.json(
        { error: "Prompt is required." },
        { status: 400 }
      );
    }

    if (prompt.length < 3 || prompt.length > 500) {
      return Response.json(
        { error: "Prompt must be between 3 and 500 characters." },
        { status: 400 }
      );
    }

    const checklist = await generateChecklist(prompt);
    return Response.json(checklist);
  } catch {
    return Response.json(
      { error: "Failed to generate checklist. Please try again." },
      { status: 500 }
    );
  }
}
