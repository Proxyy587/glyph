"use client";

import { copyToClipboard } from "@/lib/icon-export";
import { extractPalette } from "@/lib/export/palette";

/** The colours a logo is painted with. Click one to copy its hex. */
export function PaletteStrip({ svg }: { svg: string }) {
  const colours = extractPalette(svg);
  if (colours.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Palette">
      {colours.map((c) => (
        <li key={c}>
          <button
            type="button"
            onClick={() => void copyToClipboard(c, `${c.toUpperCase()} copied`)}
            title={`Copy ${c.toUpperCase()}`}
            className="g-press group flex items-center gap-2 border border-g-line bg-g-raised py-1 pr-2.5 pl-1 hover:border-g-line-strong"
          >
            <span
              className="size-6 border border-g-line-strong"
              style={{ background: c }}
            />
            <span className="font-mono text-[11px] uppercase text-g-ink-2 group-hover:text-g-ink">
              {c.slice(1)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
