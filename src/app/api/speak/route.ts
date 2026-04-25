import { NextRequest } from "next/server";
import { synthesizeSpeech } from "@/lib/elevenlabs";
import { ipFromRequest, rateLimit } from "@/lib/ratelimit";
import type { SpeakRequest } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_TEXT = 2000;

export async function POST(req: NextRequest) {
  const ip = ipFromRequest(req);
  const rl = rateLimit(ip);
  if (!rl.ok) {
    return Response.json(
      { ok: false, error: `Slow down. ${rl.retryAfter}s.` },
      { status: 429 },
    );
  }

  if (!process.env.ELEVENLABS_API_KEY) {
    return Response.json(
      { ok: false, error: "TTS not configured (ELEVENLABS_API_KEY missing)." },
      { status: 503 },
    );
  }

  let body: SpeakRequest;
  try {
    body = (await req.json()) as SpeakRequest;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  if (!body.text || !body.voiceId) {
    return Response.json(
      { ok: false, error: "text + voiceId required." },
      { status: 400 },
    );
  }

  const text = body.text.slice(0, MAX_TEXT);

  try {
    const {
      audioBuffer,
      contentType,
      usedVoiceId,
      usedModelId,
      fellBackBecause,
    } = await synthesizeSpeech({
      text,
      voiceId: body.voiceId,
    });
    if (fellBackBecause) {
      console.warn("[speak] fell back:", fellBackBecause);
    }
    return new Response(audioBuffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
        "X-Used-Voice": usedVoiceId,
        "X-Used-Model": usedModelId,
        ...(fellBackBecause
          ? { "X-Fallback-Reason": fellBackBecause.slice(0, 200) }
          : {}),
      },
    });
  } catch (err) {
    console.error("[speak] error", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ ok: false, error: message }, { status: 502 });
  }
}
