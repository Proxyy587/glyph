import { rankByQuality } from "../qa";
import { describeLogoConcepts } from "./describe";
import { traceLogoCell } from "./cell";
import {
  buildLogoSheetPrompt,
  normalizeLogoSubject,
  toLogoStyle,
} from "./prompts";
import { sliceRgb } from "./raster";
import { getLogoSheet } from "./sheet";

export { LOGO_STYLES, LOGO_STYLE_IDS, type LogoStyle } from "./prompts";
export { GLYPH_LOGO_IMAGE_MODEL } from "./sheet";

export type LogoControls = {
  logoStyle?: string;
  colors?: number;
  padding?: number;
};

export type TraceLogoResult = {
  variants: string[];
  scores: (number | null)[];
  costUsd: number;
  cached: boolean;
  model: string;
};

/**
 * Prompt → four colour logo variants for the price of one image.
 * describe (cheap) → sheet (one image, cached) → per-cell colour trace (free) → QA rank (free).
 */
export async function traceLogo(
  prompt: string,
  controls: LogoControls,
  options: { userId: string; roll: number },
): Promise<TraceLogoResult> {
  const subject = normalizeLogoSubject(prompt);
  const style = toLogoStyle(controls.logoStyle);
  const colors = Math.min(Math.max(Math.round(controls.colors ?? 0), 0), 6);

  const sheet = await getLogoSheet(
    `logo|${style}|${colors}|${subject.toLowerCase()}`,
    async () =>
      buildLogoSheetPrompt(
        subject,
        await describeLogoConcepts(subject, style),
        style,
        colors,
      ),
    options,
  );

  const cells = await Promise.all(
    sliceRgb(sheet.img, 2).map((cell) =>
      traceLogoCell(cell, { padding: controls.padding, colors }).catch((e) => {
        console.warn(
          "[glyph-logo] cell failed:",
          e instanceof Error ? e.message : e,
        );
        return null;
      }),
    ),
  );

  const usable = cells.filter((c): c is NonNullable<typeof c> => !!c);
  const ordered = [
    ...usable.filter((c) => !c.clipped),
    ...usable.filter((c) => c.clipped),
  ].map((c) => c.svg);
  if (ordered.length === 0)
    throw new Error("Logo trace produced no usable logo");

  const { svgs, scores } = await rankByQuality(ordered, 256, "logo");
  return {
    variants: svgs,
    scores,
    costUsd: sheet.costUsd,
    cached: sheet.cached,
    model: sheet.model,
  };
}
