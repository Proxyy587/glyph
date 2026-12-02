"use client";

import { KbdHint } from "@/components/ui/kbd-hint";
import { useSvgGenerator } from "@/contexts/svg-generator-context";

/** Thin footer: what will run and how to drive it from the keyboard. */
export function StatusBar() {
  const { style, viewBoxSize, padding, mode, logoStyle, colors } =
    useSvgGenerator();

  return (
    <footer className="hidden h-8 shrink-0 items-center justify-between border-t border-g-line px-6 text-[11px] text-g-ink-3 md:flex">
      <p className="font-mono tabular-nums">
        {mode === "logo"
          ? `Glyph 1 · logo · ${logoStyle} · ${colors === 0 ? "auto" : colors} colour${colors === 1 ? "" : "s"} · ${padding}px padding`
          : `Glyph 1 · ${style} · ${viewBoxSize}px grid · ${padding}px padding`}
      </p>
      <p className="flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <KbdHint>⌘</KbdHint>
          <KbdHint>↵</KbdHint>
          {mode === "pack"
            ? "generate set"
            : mode === "logo"
              ? "generate logo"
              : "generate"}
        </span>
        <span className="hidden items-center gap-1.5 lg:flex">
          <KbdHint>1</KbdHint>–<KbdHint>4</KbdHint> variations
        </span>
        <span className="hidden items-center gap-1.5 lg:flex">
          <KbdHint>C</KbdHint> copy
        </span>
      </p>
    </footer>
  );
}
