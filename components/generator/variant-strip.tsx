"use client";

import { SvgPreview } from "@/components/generator/svg-preview";
import { KbdHint } from "@/components/ui/kbd-hint";
import { cn } from "@/lib/utils";

export function VariantStrip({
  variants,
  scores,
  active,
  onSelect,
}: {
  variants: string[];
  scores: (number | null)[];
  active: number;
  onSelect: (i: number) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Variations"
      className="grid grid-cols-4 gap-2"
    >
      {variants.map((v, i) => {
        const selected = i === active;
        const score = scores[i];
        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`Variation ${i + 1}${score != null ? `, quality ${score}` : ""}`}
            title={
              score != null
                ? `Quality ${score}/100: legibility, centering, stroke weight`
                : undefined
            }
            onClick={() => onSelect(i)}
            style={{ "--i": i } as React.CSSProperties}
            className={cn(
              "g-rise g-press group relative aspect-square border bg-g-raised p-3.5 text-g-ink",
              selected
                ? "border-g-accent bg-g-hover"
                : "border-g-line hover:border-g-line-strong",
            )}
          >
            <SvgPreview svg={v} className="size-full" />
            {i === 0 && score != null && (
              <span className="absolute top-1 left-1 bg-g-accent px-1 text-[9px] font-semibold uppercase tracking-wider text-g-bg">
                Best
              </span>
            )}
            {score != null && (
              <span className="absolute bottom-1 left-1.5 font-mono text-[10px] tabular-nums text-g-ink-3">
                {score}
              </span>
            )}
            <KbdHint className="absolute top-1 right-1 border-transparent bg-transparent text-g-ink-3">
              {i + 1}
            </KbdHint>
          </button>
        );
      })}
    </div>
  );
}
