"use client";

import { SvgPreview } from "@/components/generator/svg-preview";

const ICON_SIZES = [16, 20, 24, 32, 48];
export const LOGO_SIZES = [24, 32, 48, 64, 96];

function Row({
  svg,
  light,
  sizes,
}: {
  svg: string;
  light?: boolean;
  sizes: number[];
}) {
  return (
    <div
      className={
        light
          ? "flex items-end justify-between bg-zinc-100 px-4 py-3 text-zinc-900"
          : "flex items-end justify-between bg-g-raised px-4 py-3 text-g-ink"
      }
    >
      {sizes.map((s) => (
        <div key={s} className="flex flex-col items-center gap-2">
          <SvgPreview svg={svg} style={{ width: s, height: s }} />
          <span
            className={`font-mono text-[10px] tabular-nums ${light ? "text-zinc-500" : "text-g-ink-3"}`}
          >
            {s}
          </span>
        </div>
      ))}
    </div>
  );
}

/** The icon at real UI sizes on dark and light, so legibility is judged honestly. */
export function SizeCheck({
  svg,
  sizes = ICON_SIZES,
}: {
  svg: string;
  sizes?: number[];
}) {
  return (
    <div className="divide-y divide-g-line border border-g-line">
      <Row svg={svg} sizes={sizes} />
      <Row svg={svg} sizes={sizes} light />
    </div>
  );
}
