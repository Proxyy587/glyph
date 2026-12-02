import { createHash } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import db from "@/lib/db";
import { glyphTraceCache } from "@/lib/db/svg-schema";
import { generateImage, GLYPH_IMAGE_MODEL } from "../trace/image-client";
import { LOGO_TEMPLATE_VERSION } from "./prompts";
import { decodeRgb, quantizeToPng, type Rgb } from "./raster";

/**
 * Logos can use a stronger (pricier) image model than icons. Set
 * GLYPH_LOGO_IMAGE_MODEL; it falls back to the icon model.
 */
export const GLYPH_LOGO_IMAGE_MODEL =
  process.env.GLYPH_LOGO_IMAGE_MODEL ?? GLYPH_IMAGE_MODEL;

export type LogoSheet = {
  img: Rgb;
  costUsd: number;
  cached: boolean;
  model: string;
};

function cacheKey(model: string, request: string, roll: number) {
  return createHash("sha256")
    .update(`${LOGO_TEMPLATE_VERSION}|${model}|${roll}|${request}`)
    .digest("hex");
}

/**
 * The colour sheet for a request, generating (one paid image) only on a miss.
 * The cached copy is a 32-colour palette PNG; both hit and miss go through the
 * same quantised bytes so results are identical either way.
 */
export async function getLogoSheet(
  request: string,
  buildPrompt: () => Promise<string>,
  options: { roll: number; userId: string },
): Promise<LogoSheet> {
  const model = GLYPH_LOGO_IMAGE_MODEL;
  const key = cacheKey(model, request, options.roll);

  const [hit] = await db
    .select({ image: glyphTraceCache.image })
    .from(glyphTraceCache)
    .where(eq(glyphTraceCache.key, key))
    .limit(1);

  if (hit) {
    void db
      .update(glyphTraceCache)
      .set({ hits: sql`${glyphTraceCache.hits} + 1` })
      .where(eq(glyphTraceCache.key, key))
      .catch(() => {});
    return {
      img: await decodeRgb(Buffer.from(hit.image, "base64")),
      costUsd: 0,
      cached: true,
      model,
    };
  }

  const prompt = await buildPrompt();
  const image = await generateImage(prompt, { model, userId: options.userId });
  const canonical = await quantizeToPng(image.bytes, 32);

  try {
    await db
      .insert(glyphTraceCache)
      .values({ key, model, prompt, image: canonical.toString("base64") })
      .onConflictDoNothing();
  } catch (error) {
    console.warn("[glyph-logo] cache write failed:", error);
  }

  return {
    img: await decodeRgb(canonical),
    costUsd: image.costUsd,
    cached: false,
    model,
  };
}
