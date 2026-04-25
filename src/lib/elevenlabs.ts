import "server-only";

const ENDPOINT = "https://api.elevenlabs.io/v1/text-to-speech";

// Antoni — confirmed working on the user's free-tier account. Used as a
// fallback whenever a persona's preferred voice 4xx-errors (voice not in
// account, model not on the tier, etc.).
const FALLBACK_VOICE_ID = "ErXwobaYiN019PkySvjV";

// In rough order of "most accessible to least" — we try each model until one
// succeeds. multilingual_v2 is the most universally accessible tier, then
// monolingual_v1 (legacy but present on every account), and turbo last
// because it's the most commonly tier-restricted.
const MODELS_TO_TRY = [
  "eleven_multilingual_v2",
  "eleven_monolingual_v1",
  "eleven_turbo_v2_5",
];

type Attempt = { voiceId: string; modelId: string };

async function tryOnce(
  apiKey: string,
  text: string,
  attempt: Attempt,
): Promise<{ ok: true; audio: ArrayBuffer } | { ok: false; status: number; body: string }> {
  const res = await fetch(`${ENDPOINT}/${attempt.voiceId}`, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text,
      model_id: attempt.modelId,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.5,
      },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    return { ok: false, status: res.status, body: body.slice(0, 400) };
  }
  return { ok: true, audio: await res.arrayBuffer() };
}

export async function synthesizeSpeech(args: {
  text: string;
  voiceId: string;
}): Promise<{
  audioBuffer: ArrayBuffer;
  contentType: string;
  usedVoiceId: string;
  usedModelId: string;
  fellBackBecause?: string;
}> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error("ELEVENLABS_API_KEY is not set");

  // Build the attempt ladder: requested voice across all models, then
  // fallback voice across all models.
  const ladder: Attempt[] = [];
  for (const modelId of MODELS_TO_TRY) {
    ladder.push({ voiceId: args.voiceId, modelId });
  }
  if (args.voiceId !== FALLBACK_VOICE_ID) {
    for (const modelId of MODELS_TO_TRY) {
      ladder.push({ voiceId: FALLBACK_VOICE_ID, modelId });
    }
  }

  let firstFailure: { status: number; body: string; attempt: Attempt } | null =
    null;

  for (const attempt of ladder) {
    const result = await tryOnce(apiKey, args.text, attempt);
    if (result.ok) {
      const fellBack =
        attempt.voiceId !== args.voiceId ||
        attempt.modelId !== MODELS_TO_TRY[0];
      return {
        audioBuffer: result.audio,
        contentType: "audio/mpeg",
        usedVoiceId: attempt.voiceId,
        usedModelId: attempt.modelId,
        fellBackBecause:
          fellBack && firstFailure
            ? `requested voice/model failed (${firstFailure.status}): ${firstFailure.body.slice(0, 120)}`
            : undefined,
      };
    }
    if (!firstFailure) firstFailure = { ...result, attempt };
    // 401 / 403 mean key is bad — no point retrying.
    if (result.status === 401 || result.status === 403) break;
  }

  const f = firstFailure;
  throw new Error(
    f
      ? `ElevenLabs ${f.status} (voice=${f.attempt.voiceId}, model=${f.attempt.modelId}): ${f.body}`
      : "ElevenLabs failed for unknown reason",
  );
}
