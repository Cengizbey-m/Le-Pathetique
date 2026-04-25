import "server-only";

import vision from "@google-cloud/vision";

let cachedClient: InstanceType<typeof vision.ImageAnnotatorClient> | null = null;

function getClient() {
  if (cachedClient) return cachedClient;
  // ImageAnnotatorClient picks up GOOGLE_APPLICATION_CREDENTIALS env automatically.
  // For simpler setup we also support GOOGLE_API_KEY (REST-key auth).
  if (process.env.GOOGLE_API_KEY) {
    cachedClient = new vision.ImageAnnotatorClient({
      apiKey: process.env.GOOGLE_API_KEY,
    });
  } else {
    cachedClient = new vision.ImageAnnotatorClient();
  }
  return cachedClient;
}

export type VisionResult = {
  labels: string[];
  detectedFood: string;
};

/**
 * Run Google Cloud Vision label detection on a base64-encoded image.
 * dataUrl format expected: "data:image/jpeg;base64,XXX"
 */
export async function analyzeImage(dataUrl: string): Promise<VisionResult> {
  const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
  const buffer = Buffer.from(base64, "base64");

  const client = getClient();
  const [result] = await client.annotateImage({
    image: { content: buffer },
    features: [
      { type: "LABEL_DETECTION", maxResults: 12 },
      { type: "OBJECT_LOCALIZATION", maxResults: 8 },
    ],
  });

  const labelAnns = result.labelAnnotations ?? [];
  const objectAnns = result.localizedObjectAnnotations ?? [];

  const labels = [
    ...labelAnns.map((l) => l.description ?? "").filter(Boolean),
    ...objectAnns.map((o) => o.name ?? "").filter(Boolean),
  ];

  // Heuristic — pick the most "food-like" label as the detected dish name.
  const foodKeywords = [
    "food",
    "dish",
    "cuisine",
    "meal",
    "recipe",
    "ingredient",
    "produce",
    "fruit",
    "vegetable",
    "snack",
  ];
  const foodLabels = labelAnns.filter((l) =>
    foodKeywords.some((k) => (l.description ?? "").toLowerCase().includes(k)),
  );
  const detectedFood =
    foodLabels[0]?.description ??
    labels[0] ??
    "an unidentifiable arrangement of substances";

  return { labels, detectedFood };
}
