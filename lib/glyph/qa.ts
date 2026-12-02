import sharp from "sharp";

/**
 * Deterministic icon quality scoring ($0, local). Renders the SVG and
 * measures what makes icons look bad at UI sizes. Used to rank variants
 * best-first and, later, to gate regeneration (docs/roadmap/02 §2.4).
 */

const SIZE = 128;
/** Erosion/opening radius in px at SIZE. 2px of 128 ≈ 0.4 units on a 24 grid. */
const OPEN_RADIUS = 2;

export type QaMetrics = {
  /** Ink coverage of the viewBox, 0–1. */
  coverage: number;
  /** Separate ink blobs bigger than a speck. */
  blobs: number;
  /** Share of ink thinner than ~0.8 grid units (disappears at small sizes). */
  thinLoss: number;
  /** Bounding-box centre offset from the viewBox centre, in viewBox units. */
  offCenter: number;
  /** Smallest gap between ink and the viewBox edge, in viewBox units. */
  margin: number;
  /** Path commands; proxy for complexity and file weight. */
  nodes: number;
};

export type QaResult = { score: number; metrics: QaMetrics };

function countNodes(svg: string): number {
  const d = [...svg.matchAll(/\sd="([^"]+)"/g)].map((m) => m[1]).join(" ");
  return (d.match(/[MLCQSTHVAZmlcqsthvaz]/g) ?? []).length;
}

/** Binary min (erode) or max (dilate) filter, separable square window. */
function morph(
  src: Uint8Array,
  r: number,
  mode: "erode" | "dilate",
): Uint8Array {
  const pass = (input: Uint8Array, horizontal: boolean) => {
    const out = new Uint8Array(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        let v = mode === "erode" ? 1 : 0;
        for (let k = -r; k <= r; k++) {
          const xx = horizontal ? x + k : x;
          const yy = horizontal ? y : y + k;
          const inside = xx >= 0 && xx < SIZE && yy >= 0 && yy < SIZE;
          const p = inside ? input[yy * SIZE + xx] : 0;
          if (mode === "erode" ? p === 0 : p === 1) {
            v = mode === "erode" ? 0 : 1;
            break;
          }
        }
        out[y * SIZE + x] = v;
      }
    }
    return out;
  };
  return pass(pass(src, true), false);
}

function countBlobs(mask: Uint8Array, minArea: number): number {
  const seen = new Uint8Array(mask.length);
  const stack: number[] = [];
  let blobs = 0;
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || seen[i]) continue;
    let area = 0;
    stack.push(i);
    seen[i] = 1;
    while (stack.length) {
      const p = stack.pop()!;
      area++;
      const x = p % SIZE;
      const y = (p / SIZE) | 0;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= SIZE || ny >= SIZE) continue;
        const n = ny * SIZE + nx;
        if (mask[n] && !seen[n]) {
          seen[n] = 1;
          stack.push(n);
        }
      }
    }
    if (area >= minArea) blobs++;
  }
  return blobs;
}

export type QaKind = "icon" | "logo";

/** Logos are bolder and richer than icons, so the bands are wider. */
const BANDS = {
  icon: {
    minCover: 0.08,
    maxCover: 0.5,
    blobs: 4,
    thin: 0.06,
    nodes: 120,
    margin: [0.2, 1] as const,
  },
  logo: {
    minCover: 0.1,
    maxCover: 0.78,
    blobs: 8,
    thin: 0.12,
    nodes: 700,
    margin: [0.2, 4] as const,
  },
};

/** Pure scoring from metrics so it can be unit tested without rendering. */
export function scoreMetrics(m: QaMetrics, kind: QaKind = "icon"): number {
  const b = BANDS[kind];
  let score = 100;

  // Too sparse reads as a scribble, too heavy as a blob.
  if (m.coverage < b.minCover) score -= (b.minCover - m.coverage) * 400;
  if (m.coverage > b.maxCover) score -= (m.coverage - b.maxCover) * 160;

  score -= Math.min(20, Math.max(0, m.blobs - b.blobs) * 5);
  score -= Math.min(30, Math.max(0, m.thinLoss - b.thin) * 150);
  const centreTol = kind === "logo" ? 4 : 0.4; // viewBox units
  const centreWeight = kind === "logo" ? 1 : 10;
  score -= Math.min(15, Math.max(0, m.offCenter - centreTol) * centreWeight);
  if (m.margin < b.margin[0])
    score -= 25; // touching the edge: clipped or cramped
  else if (m.margin < b.margin[1]) score -= 8;
  score -= Math.min(
    15,
    Math.max(0, m.nodes - b.nodes) / (kind === "logo" ? 60 : 12),
  );

  return Math.max(0, Math.min(100, Math.round(score)));
}

export async function scoreIcon(
  svg: string,
  viewBox = 24,
  kind: QaKind = "icon",
): Promise<QaResult | null> {
  try {
    const { data } = await sharp(Buffer.from(svg), { density: 96 })
      .resize(SIZE, SIZE, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .ensureAlpha()
      .extractChannel(3)
      .raw()
      .toBuffer({ resolveWithObject: true });

    const mask = new Uint8Array(SIZE * SIZE);
    let ink = 0;
    let minX = SIZE,
      minY = SIZE,
      maxX = -1,
      maxY = -1;
    for (let i = 0; i < mask.length; i++) {
      if (data[i] > 127) {
        mask[i] = 1;
        ink++;
        const x = i % SIZE;
        const y = (i / SIZE) | 0;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    if (ink === 0) return null;

    const u = viewBox / SIZE;
    const opened = morph(
      morph(mask, OPEN_RADIUS, "erode"),
      OPEN_RADIUS,
      "dilate",
    );
    let openedInk = 0;
    for (let i = 0; i < opened.length; i++) openedInk += opened[i] & mask[i];

    const metrics: QaMetrics = {
      coverage: ink / (SIZE * SIZE),
      blobs: countBlobs(mask, Math.max(8, Math.round(ink * 0.004))),
      thinLoss: 1 - openedInk / ink,
      offCenter:
        Math.hypot(
          (minX + maxX + 1) / 2 - SIZE / 2,
          (minY + maxY + 1) / 2 - SIZE / 2,
        ) * u,
      margin: Math.min(minX, minY, SIZE - 1 - maxX, SIZE - 1 - maxY) * u,
      nodes: countNodes(svg),
    };
    return { score: scoreMetrics(metrics, kind), metrics };
  } catch {
    return null;
  }
}

/** Sort best-first. Unscorable items keep their relative order at the end. */
export async function rankByQuality(
  svgs: string[],
  viewBox = 24,
  kind: QaKind = "icon",
): Promise<{ svgs: string[]; scores: (number | null)[] }> {
  const results = await Promise.all(
    svgs.map((s) => scoreIcon(s, viewBox, kind)),
  );
  const rows = svgs.map((svg, i) => ({
    svg,
    score: results[i]?.score ?? null,
    i,
  }));
  rows.sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || a.i - b.i);
  return { svgs: rows.map((r) => r.svg), scores: rows.map((r) => r.score) };
}
