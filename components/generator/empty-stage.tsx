"use client";

import {
  IconMotion,
  IconSet,
  IconSingle,
  IconSpark,
  type IconComponent,
} from "@/components/icons";
import { useSvgGenerator } from "@/contexts/svg-generator-context";
import type { GeneratorMode, StyleId } from "@/lib/svg-generator-types";
import type { LogoStyle } from "@/lib/glyph/logo/prompts";

type Preset = {
  title: string;
  detail: string;
  mode: GeneratorMode;
  style: StyleId;
  logoStyle?: LogoStyle;
  text: string;
  Icon: IconComponent;
};

const PRESETS: Preset[] = [
  {
    title: "Single icon",
    detail: "rocket taking off",
    mode: "single",
    style: "outline",
    text: "rocket taking off",
    Icon: IconSingle,
  },
  {
    title: "Icon set",
    detail: "6 matching UI icons",
    mode: "pack",
    style: "rounded",
    text: "home\nsearch\nbell\nsettings gear\nuser profile\nshopping cart",
    Icon: IconSet,
  },
  {
    title: "Logo",
    detail: "mountain coffee roasters",
    mode: "logo",
    style: "outline",
    logoStyle: "geometric",
    text: "a specialty coffee roaster, mountain and rising sun",
    Icon: IconSpark,
  },
  {
    title: "Animated",
    detail: "heart with a pulse",
    mode: "single",
    style: "animated",
    text: "heart with a pulse",
    Icon: IconMotion,
  },
];

/** First-run stage: what to do, and four ways to start. Flat ground, no pattern. */
export function EmptyStage() {
  const { mode, setMode, setStyle, setLogoStyle, setPrompt, setPackPrompts } =
    useSvgGenerator();

  const apply = (p: Preset) => {
    setMode(p.mode);
    setStyle(p.style);
    if (p.logoStyle) setLogoStyle(p.logoStyle);
    if (p.mode === "pack") setPackPrompts(p.text);
    else setPrompt(p.text);
    document.getElementById("glyph-prompt")?.focus();
  };

  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-6 py-10">
      <div className="g-fade w-full max-w-xl">
        <h1 className="text-center text-2xl font-semibold tracking-tight text-g-ink">
          {mode === "pack"
            ? "Describe your icon set"
            : mode === "logo"
              ? "Describe your brand"
              : "Describe an icon"}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-center text-sm leading-6 text-g-ink-2">
          {mode === "pack"
            ? "One subject per line. The whole set is drawn together so the style matches."
            : mode === "logo"
              ? "Four colour logo concepts, traced to clean vector paths and ranked best-first. Describe the brand on the right."
              : "Four clean SVG variations, best one first. Write the prompt on the right, then press Generate."}
        </p>

        <p className="mt-9 mb-3 text-[10px] font-medium uppercase tracking-[0.22em] text-g-ink-3">
          Start from an example
        </p>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {PRESETS.map((p, i) => (
            <li key={p.title}>
              <button
                type="button"
                onClick={() => apply(p)}
                style={{ "--i": i } as React.CSSProperties}
                className="g-rise g-press flex w-full items-center gap-3 border border-g-line bg-g-raised p-3.5 text-left hover:border-g-line-strong hover:bg-g-hover"
              >
                <span className="flex size-9 shrink-0 items-center justify-center border border-g-line text-g-ink-2">
                  <p.Icon className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-g-ink">
                    {p.title}
                  </span>
                  <span className="block truncate font-mono text-[11px] text-g-ink-3">
                    {p.detail}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
