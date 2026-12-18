/**
 * Resilient Gemini API caller with automatic fallback across models when
 * Google's primary model experiences temporary 503 (high demand) or 429 spikes.
 */

const DEFAULT_FALLBACK_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.0-flash",
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function callGeminiResilient(
  geminiKey: string,
  body: Record<string, unknown>,
  options?: { models?: string[] }
): Promise<{ res: Response; modelUsed: string }> {
  const models = options?.models || DEFAULT_FALLBACK_MODELS;
  let lastRes: Response | null = null;
  let lastModel = models[0];

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    lastModel = model;

    // Try each model up to 2 times for primary, 1 time for fallbacks
    const tries = i === 0 ? 2 : 1;
    for (let t = 0; t < tries; t++) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      if (res.ok) {
        return { res, modelUsed: model };
      }

      lastRes = res;
      const isOverloaded = res.status === 503 || res.status === 429 || res.status === 500;
      if (!isOverloaded) {
        // Hard error (e.g. 400 invalid argument or 404 unsupported model on fallback)
        if (res.status === 404) break;
        return { res, modelUsed: model };
      }

      if (t + 1 < tries) {
        await sleep(2500);
      }
    }
  }

  return {
    res: lastRes || new Response(JSON.stringify({ error: "All Gemini models unavailable" }), { status: 503 }),
    modelUsed: lastModel,
  };
}
