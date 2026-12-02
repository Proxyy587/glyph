import sharp from "sharp";
import { analyzeCell, type CellAnalysis, type Mask } from "../trace/raster";

/** Packed 8-bit RGB image. */
export type Rgb = { data: Uint8Array; width: number; height: number };
export type Box = Extract<CellAnalysis, { ok: true }>["box"];

export async function decodeRgb(bytes: Buffer): Promise<Rgb> {
  const { data, info } = await sharp(bytes)
    .flatten({ background: "#ffffff" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width, height: info.height };
}

/** Lossless palette PNG. Flat-colour sheets shrink ~10×, so the cache stays small. */
export async function quantizeToPng(
  bytes: Buffer,
  colours: number,
): Promise<Buffer> {
  return sharp(bytes)
    .flatten({ background: "#ffffff" })
    .png({ palette: true, colours, dither: 0, effort: 7, compressionLevel: 9 })
    .toBuffer();
}

export function sliceRgb(img: Rgb, grid: number): Rgb[] {
  const cw = Math.floor(img.width / grid);
  const ch = Math.floor(img.height / grid);
  const cells: Rgb[] = [];
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const data = new Uint8Array(cw * ch * 3);
      for (let y = 0; y < ch; y++) {
        const src = ((r * ch + y) * img.width + c * cw) * 3;
        data.set(img.data.subarray(src, src + cw * 3), y * cw * 3);
      }
      cells.push({ data, width: cw, height: ch });
    }
  }
  return cells;
}

function median(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

/** Background = per-channel median of the outer ring of the cell. */
export function estimateBackground(cell: Rgb): [number, number, number] {
  const { data, width: w, height: h } = cell;
  const ring = Math.max(2, Math.round(Math.min(w, h) * 0.03));
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  const take = (x: number, y: number) => {
    const i = (y * w + x) * 3;
    rs.push(data[i]);
    gs.push(data[i + 1]);
    bs.push(data[i + 2]);
  };
  for (let x = 0; x < w; x += 2) {
    for (let k = 0; k < ring; k++) {
      take(x, k);
      take(x, h - 1 - k);
    }
  }
  for (let y = 0; y < h; y += 2) {
    for (let k = 0; k < ring; k++) {
      take(k, y);
      take(w - 1 - k, y);
    }
  }
  return [median(rs), median(gs), median(bs)];
}

/** Pixels that differ enough from the background are the logo. */
export function foregroundMask(cell: Rgb, threshold = 54): Mask {
  const [br, bg, bb] = estimateBackground(cell);
  const n = cell.width * cell.height;
  const data = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const dr = cell.data[i * 3] - br;
    const dg = cell.data[i * 3 + 1] - bg;
    const db = cell.data[i * 3 + 2] - bb;
    data[i] = Math.sqrt(dr * dr + dg * dg + db * db) > threshold ? 1 : 0;
  }
  return { data, width: cell.width, height: cell.height };
}

/** Specks, model-drawn frames and grid lines are removed; clipped logos are flagged. */
export function analyzeLogoCell(cell: Rgb) {
  return analyzeCell(foregroundMask(cell));
}

/**
 * Crop to the logo, matte it onto pure white, scale it to the padded live area
 * and centre it on a square canvas. Upscaling with lanczos gives the tracer
 * smooth edges to fit curves to.
 */
export async function fitLogo(
  cell: Rgb,
  mask: Mask,
  box: Box,
  size: number,
  padding: number,
): Promise<Buffer> {
  const pad = Math.min(Math.max(padding, 0), 8);
  const inner = Math.max(16, Math.round((size * (24 - 2 * pad)) / 24));
  const cw = box.maxX - box.minX + 1;
  const ch = box.maxY - box.minY + 1;

  const out = Buffer.alloc(cw * ch * 3, 255);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const src = (y + box.minY) * cell.width + (x + box.minX);
      if (!mask.data[src]) continue;
      const o = (y * cw + x) * 3;
      out[o] = cell.data[src * 3];
      out[o + 1] = cell.data[src * 3 + 1];
      out[o + 2] = cell.data[src * 3 + 2];
    }
  }

  const before = Math.floor((size - inner) / 2);
  const after = size - inner - before;
  return sharp(out, { raw: { width: cw, height: ch, channels: 3 } })
    .resize(inner, inner, {
      fit: "contain",
      background: "#ffffff",
      kernel: "lanczos3",
    })
    .extend({
      top: before,
      bottom: after,
      left: before,
      right: after,
      background: "#ffffff",
    })
    .flatten({ background: "#ffffff" })
    .png()
    .toBuffer();
}

export type PaletteEntry = { r: number; g: number; b: number; count: number };

export function readPalette(rgb: Uint8Array): PaletteEntry[] {
  const map = new Map<number, PaletteEntry>();
  for (let i = 0; i < rgb.length; i += 3) {
    const key = (rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2];
    const hit = map.get(key);
    if (hit) hit.count++;
    else map.set(key, { r: rgb[i], g: rgb[i + 1], b: rgb[i + 2], count: 1 });
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

export const colourDistance = (
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number },
) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);

/**
 * Collapse near-duplicate and negligible colours so a two-colour logo stays
 * two colours instead of picking up anti-aliasing shades. White (the matte)
 * is always kept as its own entry.
 */
export function mergePalette(
  entries: PaletteEntry[],
  total: number,
  similar = 38,
  minShare = 0.004,
): PaletteEntry[] {
  const kept: PaletteEntry[] = [];
  for (const e of entries) {
    const near = kept.find((k) => colourDistance(k, e) < similar);
    if (near) near.count += e.count;
    else kept.push({ ...e });
  }
  const isWhite = (c: PaletteEntry) => c.r > 245 && c.g > 245 && c.b > 245;
  return kept.filter((c) => isWhite(c) || c.count / total >= minShare);
}

/** Index of the nearest palette colour for every pixel. */
export function toIndices(
  rgb: Uint8Array,
  palette: PaletteEntry[],
): Uint8Array {
  const n = rgb.length / 3;
  const out = new Uint8Array(n);
  const cache = new Map<number, number>();
  for (let p = 0; p < n; p++) {
    const i = p * 3;
    const key = (rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2];
    let best = cache.get(key);
    if (best === undefined) {
      const px = { r: rgb[i], g: rgb[i + 1], b: rgb[i + 2] };
      let d = Infinity;
      best = 0;
      for (let k = 0; k < palette.length; k++) {
        const dist = colourDistance(px, palette[k]);
        if (dist < d) {
          d = dist;
          best = k;
        }
      }
      cache.set(key, best);
    }
    out[p] = best;
  }
  return out;
}

/**
 * Majority filter: each pixel takes the most common palette index in its
 * (2r+1)² window. Thin anti-aliasing bands between two flat colours lose the
 * vote to their neighbours and disappear; real shapes survive.
 */
export function modeFilter(
  idx: Uint8Array,
  width: number,
  height: number,
  radius: number,
  colours: number,
): Uint8Array {
  const out = new Uint8Array(idx.length);
  const counts = new Uint16Array(colours);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      counts.fill(0);
      const y0 = Math.max(0, y - radius),
        y1 = Math.min(height - 1, y + radius);
      const x0 = Math.max(0, x - radius),
        x1 = Math.min(width - 1, x + radius);
      for (let yy = y0; yy <= y1; yy++) {
        const row = yy * width;
        for (let xx = x0; xx <= x1; xx++) counts[idx[row + xx]]++;
      }
      let best = idx[y * width + x];
      let bestN = counts[best];
      for (let k = 0; k < colours; k++) {
        if (counts[k] > bestN) {
          bestN = counts[k];
          best = k;
        }
      }
      out[y * width + x] = best;
    }
  }
  return out;
}

/** Paint palette indices back to packed RGB. */
export function paintIndices(
  idx: Uint8Array,
  palette: PaletteEntry[],
): Uint8Array {
  const out = new Uint8Array(idx.length * 3);
  for (let p = 0; p < idx.length; p++) {
    const c = palette[idx[p]];
    out[p * 3] = c.r;
    out[p * 3 + 1] = c.g;
    out[p * 3 + 2] = c.b;
  }
  return out;
}

/**
 * Share of a colour's pixels that sit inside a solid (2r+1)² block of the same
 * colour. Real design colours (a badge, an accent square) have a core; edge
 * fringe from JPEG blur and anti-aliasing is only a few pixels thick and has none.
 */
export function coreFraction(
  idx: Uint8Array,
  width: number,
  height: number,
  colour: number,
  radius: number,
): number {
  let total = 0;
  let core = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (idx[y * width + x] !== colour) continue;
      total++;
      if (
        x < radius ||
        y < radius ||
        x >= width - radius ||
        y >= height - radius
      )
        continue;
      let solid = true;
      for (let yy = y - radius; yy <= y + radius && solid; yy++) {
        const row = yy * width;
        for (let xx = x - radius; xx <= x + radius; xx++) {
          if (idx[row + xx] !== colour) {
            solid = false;
            break;
          }
        }
      }
      if (solid) core++;
    }
  }
  return total === 0 ? 0 : core / total;
}

/**
 * Soft vote: blur each colour's 0/1 mask and let the strongest colour win per
 * pixel. Edges become smooth curves (JPEG wobble averages out) while flat
 * regions and corners barely move. `sigma` is in working pixels.
 */
export async function smoothIndices(
  idx: Uint8Array,
  width: number,
  height: number,
  colours: number,
  sigma = 2.2,
): Promise<Uint8Array> {
  const best = new Float32Array(idx.length).fill(-1);
  const out = new Uint8Array(idx.length);
  for (let k = 0; k < colours; k++) {
    const mask = Buffer.alloc(idx.length);
    for (let i = 0; i < idx.length; i++) mask[i] = idx[i] === k ? 255 : 0;
    const blurred = await sharp(mask, { raw: { width, height, channels: 1 } })
      .blur(sigma)
      .extractChannel(0) // blur expands to 3 channels; keep one
      .raw()
      .toBuffer();
    for (let i = 0; i < idx.length; i++) {
      if (blurred[i] > best[i]) {
        best[i] = blurred[i];
        out[i] = k;
      }
    }
  }
  return out;
}
