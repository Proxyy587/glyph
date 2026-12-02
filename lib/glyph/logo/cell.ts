import sharp from "sharp";
import {
  ColorMode,
  Hierarchical,
  PathSimplifyMode,
  vectorize,
  type Config,
} from "@neplex/vectorizer";
import { optimizeSvg } from "../optimizer";
import { PATH_TAG, transformPath } from "../trace/vectorize";
import {
  analyzeLogoCell,
  fitLogo,
  mergePalette,
  quantizeToPng,
  coreFraction,
  modeFilter,
  paintIndices,
  smoothIndices,
  readPalette,
  toIndices,
  type Rgb,
} from "./raster";

/** Working raster size per logo: large enough for smooth spline fitting. */
export const LOGO_TRACE_SIZE = 768;
/** Coordinate space of the output SVG. */
export const LOGO_VIEWBOX = 256;
/** Auto palette: up to this many brand colours (white matte excluded). */
const AUTO_COLOURS = 5;
/** Majority-filter radius in working pixels; absorbs fringe up to ~2r wide. */
const FRINGE_RADIUS = 3;
/** A real colour must contain a solid block this many pixels either side of centre. */
const CORE_RADIUS = 3;

const LOGO_CONFIG: Config = {
  colorMode: ColorMode.Color,
  // Cutout emits only the real flat regions. Stacked invents blended layers.
  hierarchical: Hierarchical.Cutout,
  filterSpeckle: 8,
  colorPrecision: 8,
  layerDifference: 16,
  mode: PathSimplifyMode.Spline,
  cornerThreshold: 65,
  lengthThreshold: 4,
  maxIterations: 10,
  spliceThreshold: 45,
  pathPrecision: 2,
};

const hex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
const toHex = (c: { r: number; g: number; b: number }) =>
  `#${hex(c.r)}${hex(c.g)}${hex(c.b)}`;

function parseFill(fill: string | undefined) {
  if (!fill) return null;
  let m = /^#([0-9a-f]{6})$/i.exec(fill.trim());
  if (m)
    return {
      r: parseInt(m[1].slice(0, 2), 16),
      g: parseInt(m[1].slice(2, 4), 16),
      b: parseInt(m[1].slice(4, 6), 16),
    };
  m = /^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*\)$/i.exec(fill.trim());
  if (m) return { r: +m[1], g: +m[2], b: +m[3] };
  return null;
}

/** Bounding box of absolute path coordinates (control points included). */
function bbox(d: string) {
  const nums = d.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    minX = Math.min(minX, nums[i]);
    maxX = Math.max(maxX, nums[i]);
    minY = Math.min(minY, nums[i + 1]);
    maxY = Math.max(maxY, nums[i + 1]);
  }
  return { w: maxX - minX, h: maxY - minY };
}

const isNearWhite = (c: { r: number; g: number; b: number }) =>
  c.r > 245 && c.g > 245 && c.b > 245;

export type LogoCellOptions = { padding?: number; colors?: number };
export type LogoCellResult = {
  svg: string;
  clipped: boolean;
  palette: string[];
};

/**
 * One sheet cell → one colour SVG logo.
 * cell → foreground mask → matte on white → quantise → merge near colours →
 * snap to exact palette → colour trace (cutout) → drop the white matte → SVGO.
 */
export async function traceLogoCell(
  cell: Rgb,
  options: LogoCellOptions = {},
): Promise<LogoCellResult | null> {
  const analysis = analyzeLogoCell(cell);
  if (!analysis.ok) return null;

  const fitted = await fitLogo(
    cell,
    analysis.mask,
    analysis.box,
    LOGO_TRACE_SIZE,
    options.padding ?? 2,
  );
  const wanted =
    options.colors && options.colors > 0 ? options.colors : AUTO_COLOURS;

  // Quantise (+1 for the white matte), then clean the palette ourselves.
  const quant = await quantizeToPng(fitted, Math.min(16, wanted + 3));
  const { data } = await sharp(quant)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rgb = new Uint8Array(data);
  const total = rgb.length / 3;

  let palette = mergePalette(readPalette(rgb), total);
  // Respect an explicit colour count: keep white + the N largest others.
  const brand = palette.filter((p) => !isNearWhite(p)).slice(0, wanted);
  palette = [...palette.filter(isNearWhite).slice(0, 1), ...brand];
  if (brand.length === 0) return null;

  // Snap to exact flat colours, then vote away thin anti-aliasing bands.
  const size = LOGO_TRACE_SIZE;
  const filtered = modeFilter(
    toIndices(rgb, palette),
    size,
    size,
    FRINGE_RADIUS,
    palette.length,
  );

  // Keep a colour only if it is substantial AND has a solid core. Fringe
  // colours are a few pixels thick and fail the core test.
  const counts = new Array<number>(palette.length).fill(0);
  for (const i of filtered) counts[i]++;
  const kept = palette.filter((c, k) => {
    if (isNearWhite(c)) return true;
    if (counts[k] / total < 0.001) return false;
    return coreFraction(filtered, size, size, k, CORE_RADIUS) >= 0.2;
  });
  if (kept.filter((c) => !isNearWhite(c)).length === 0) return null;

  // Re-snap (dropped colours join their nearest survivor) and tidy the boundary once more.
  const resnapped = toIndices(paintIndices(filtered, palette), kept);
  const flat = paintIndices(
    await smoothIndices(resnapped, size, size, kept.length),
    kept,
  );

  const png = await sharp(Buffer.from(flat), {
    raw: { width: size, height: size, channels: 3 },
  })
    .png()
    .toBuffer();

  const raw = await vectorize(png, LOGO_CONFIG);
  const scale = LOGO_VIEWBOX / LOGO_TRACE_SIZE;
  const paths: string[] = [];
  const used = new Set<string>();

  for (const tag of raw.match(PATH_TAG) ?? []) {
    const d = /\bd="([^"]+)"/.exec(tag)?.[1];
    const colour = parseFill(/\bfill="([^"]+)"/.exec(tag)?.[1]);
    if (!d || !colour) continue;

    const t = /translate\(\s*([-\d.e+]+)[\s,]+([-\d.e+]+)\s*\)/.exec(tag);
    const next = transformPath(
      d,
      t ? Number(t[1]) : 0,
      t ? Number(t[2]) : 0,
      scale,
    );
    if (!next) continue;

    // The matte: a near-white path covering (almost) the whole canvas.
    const box = bbox(next);
    if (
      isNearWhite(colour) &&
      box.w >= LOGO_VIEWBOX * 0.9 &&
      box.h >= LOGO_VIEWBOX * 0.9
    )
      continue;

    const fill = toHex(colour);
    used.add(fill);
    paths.push(`<path fill="${fill}" fill-rule="evenodd" d="${next}"/>`);
  }

  if (paths.length === 0) throw new Error("Logo trace produced no paths");

  const svg = optimizeSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_VIEWBOX} ${LOGO_VIEWBOX}">${paths.join("")}</svg>`,
  );
  return { svg, clipped: analysis.clipped, palette: [...used] };
}
