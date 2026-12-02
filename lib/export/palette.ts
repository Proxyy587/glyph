/**
 * Read the colours a (logo) SVG paints with. Pure and shared by the server
 * (kind detection) and the UI (palette strip).
 */

function hex(n: number) {
  return n.toString(16).padStart(2, "0");
}

function normalise(value: string): string | null {
  const v = value.trim().toLowerCase();
  if (
    v === "none" ||
    v === "currentcolor" ||
    v === "transparent" ||
    v.startsWith("url(")
  )
    return null;
  let m = /^#([0-9a-f]{3})$/.exec(v);
  if (m) return `#${m[1][0]}${m[1][0]}${m[1][1]}${m[1][1]}${m[1][2]}${m[1][2]}`;
  m = /^#([0-9a-f]{6})$/.exec(v);
  if (m) return `#${m[1]}`;
  m = /^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*\)$/.exec(v);
  if (m) return `#${hex(+m[1])}${hex(+m[2])}${hex(+m[3])}`;
  if (v === "white") return "#ffffff";
  if (v === "black") return "#000000";
  return null;
}

/** Unique colours, most used first. */
export function extractPalette(svg: string): string[] {
  const counts = new Map<string, number>();
  for (const m of svg.matchAll(
    /\b(?:fill|stroke)\s*[=:]\s*"?([^";>\s]+)"?/gi,
  )) {
    const c = normalise(m[1]);
    if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
}

/** A logo paints with explicit colours instead of currentColor. */
export function isColorSvg(svg: string): boolean {
  return !/currentcolor/i.test(svg) && extractPalette(svg).length > 0;
}
