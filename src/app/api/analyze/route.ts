import { NextRequest } from "next/server";
import { runCritiquePipeline } from "@/lib/critic";
import { ipFromRequest, rateLimit } from "@/lib/ratelimit";
import type { AnalyzeRequest, AnalyzeResponse } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB after base64 decode-ish

export async function POST(req: NextRequest) {
  const ip = ipFromRequest(req);
  const rl = rateLimit(ip);
  if (!rl.ok) {
    return Response.json(
      { ok: false, error: `Slow down. Try again in ${rl.retryAfter}s.` } satisfies AnalyzeResponse,
      { status: 429, headers: { "Retry-After": String(rl.retryAfter ?? 60) } },
    );
  }

  let body: AnalyzeRequest;
  try {
    body = (await req.json()) as AnalyzeRequest;
  } catch {
    return Response.json(
      { ok: false, error: "Invalid JSON body." } satisfies AnalyzeResponse,
      { status: 400 },
    );
  }

  if (!body.imageDataUrl || typeof body.imageDataUrl !== "string") {
    return Response.json(
      { ok: false, error: "imageDataUrl required." } satisfies AnalyzeResponse,
      { status: 400 },
    );
  }
  if (!body.imageDataUrl.startsWith("data:image/")) {
    return Response.json(
      { ok: false, error: "Image must be a data: URL (image/*)." } satisfies AnalyzeResponse,
      { status: 400 },
    );
  }
  if (body.imageDataUrl.length > MAX_IMAGE_BYTES * 1.4) {
    return Response.json(
      { ok: false, error: "Image too large (8MB max)." } satisfies AnalyzeResponse,
      { status: 413 },
    );
  }

  try {
    const critique = await runCritiquePipeline({
      imageDataUrl: body.imageDataUrl,
      persona: body.persona ?? "pathetique",
    });
    return Response.json({ ok: true, critique } satisfies AnalyzeResponse);
  } catch (err) {
    console.error("[analyze] pipeline error", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json(
      { ok: false, error: message } satisfies AnalyzeResponse,
      { status: 500 },
    );
  }
}
