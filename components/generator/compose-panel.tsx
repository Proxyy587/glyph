"use client";

import { type ReactNode } from "react";
import { IconSet, IconSingle, IconSpark } from "@/components/icons";
import { useSvgGenerator } from "@/contexts/svg-generator-context";
import { Segmented } from "@/components/ui/segmented";
import { KbdHint } from "@/components/ui/kbd-hint";
import { StylePicker } from "@/components/generator/style-picker";
import { LogoStylePicker } from "@/components/generator/logo-style-picker";
import { LOGO_COLOUR_OPTIONS, VIEWBOX_SIZES } from "@/lib/svg-generator-types";
import { cn } from "@/lib/utils";

const MAX_PROMPT = 500;
const MAX_PACK = 8;

function Section({
  label,
  aside,
  children,
}: {
  label: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-g-line px-5 py-3.5">
      <div className="mb-2.5 flex items-baseline justify-between">
        <h2 className="text-[10px] font-medium uppercase tracking-[0.22em] text-g-ink-3">
          {label}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function ComposePanel({ onSubmitted }: { onSubmitted?: () => void }) {
  const {
    mode,
    setMode,
    prompt,
    setPrompt,
    packPrompts,
    setPackPrompts,
    style,
    setStyle,
    logoStyle,
    setLogoStyle,
    colors,
    setColors,
    viewBoxSize,
    setViewBoxSize,
    padding,
    setPadding,
    loading,
    loadingPack,
    loadingStage,
    generate,
    generatePack,
  } = useSvgGenerator();

  const isPack = mode === "pack";
  const isLogo = mode === "logo";
  const busy = isPack ? loadingPack : loading;
  const lines = packPrompts.split("\n").filter((l) => l.trim()).length;
  const tooMany = lines > MAX_PACK;
  const over = !isPack && prompt.length > MAX_PROMPT;
  const canSubmit =
    !busy && !over && (isPack ? lines > 0 && !tooMany : !!prompt.trim());

  const submit = () => {
    if (!canSubmit) return;
    onSubmitted?.();
    void (isPack ? generatePack() : generate());
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Section label="Create">
          <Segmented
            label="What to create"
            value={mode}
            onChange={setMode}
            className="w-full"
            options={[
              {
                value: "single",
                label: (
                  <>
                    <IconSingle className="size-3" /> Icon
                  </>
                ),
              },
              {
                value: "pack",
                label: (
                  <>
                    <IconSet className="size-3" /> Set
                  </>
                ),
              },
              {
                value: "logo",
                label: (
                  <>
                    <IconSpark className="size-3" /> Logo
                  </>
                ),
              },
            ]}
          />
        </Section>

        <Section
          label={isPack ? "Icons" : isLogo ? "Brand" : "Prompt"}
          aside={
            <span
              className={cn(
                "font-mono text-[11px] tabular-nums",
                over || tooMany ? "text-g-danger" : "text-g-ink-3",
              )}
            >
              {isPack
                ? `${lines}/${MAX_PACK}`
                : `${prompt.length}/${MAX_PROMPT}`}
            </span>
          }
        >
          <textarea
            id="glyph-prompt"
            value={isPack ? packPrompts : prompt}
            onChange={(e) =>
              isPack
                ? setPackPrompts(e.target.value)
                : setPrompt(e.target.value)
            }
            aria-label={
              isPack
                ? "One icon per line"
                : isLogo
                  ? "Describe your brand"
                  : "Describe your icon"
            }
            placeholder={
              isPack
                ? "settings gear\nheart\nstar\ncloud upload"
                : isLogo
                  ? "e.g. an outdoor gear brand, mountain and sun"
                  : "e.g. a fox sleeping curled up"
            }
            rows={isPack ? 5 : 3}
            spellCheck={false}
            className="block w-full resize-none border border-g-line bg-g-raised px-3 py-2.5 text-[13px] leading-5 text-g-ink transition-colors duration-[var(--g-dur-fast)] placeholder:text-g-ink-3 hover:border-g-line-strong focus:border-g-line-strong focus:outline-none"
          />
          <p className="mt-2 text-[11px] leading-4 text-g-ink-3">
            {isPack
              ? "One per line, up to 8, drawn in one style."
              : isLogo
                ? "Say what the brand does. Symbol only: text is not drawn yet."
                : "Name the subject, not the style."}
          </p>
        </Section>

        <Section label="Style">
          {isLogo ? (
            <LogoStylePicker value={logoStyle} onChange={setLogoStyle} />
          ) : (
            <StylePicker value={style} onChange={setStyle} />
          )}
        </Section>

        <Section label="Model">
          <Segmented
            label="Model"
            value="glyph-1"
            onChange={() => {}}
            className="w-full"
            options={[
              { value: "glyph-1", label: "Glyph 1" },
              { value: "glyph-1-pro", label: "Pro · soon", disabled: true },
            ]}
          />
        </Section>

        <Section label="Fine-tune">
          <div className="space-y-4">
            {isLogo ? (
              <div className="space-y-2">
                <span className="text-xs text-g-ink-2">Colours</span>
                <Segmented
                  label="Brand colours"
                  value={colors}
                  onChange={setColors}
                  size="sm"
                  className="w-full"
                  options={LOGO_COLOUR_OPTIONS.map((v) => ({
                    value: v,
                    label: (
                      <span className="font-mono tabular-nums">
                        {v === 0 ? "Auto" : v}
                      </span>
                    ),
                  }))}
                />
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-g-ink-2">Grid</span>
                <Segmented
                  label="Grid size"
                  value={viewBoxSize}
                  onChange={setViewBoxSize}
                  size="sm"
                  options={VIEWBOX_SIZES.map((v) => ({
                    value: v,
                    label: (
                      <span className="font-mono tabular-nums">{v}px</span>
                    ),
                  }))}
                />
              </div>
            )}
            <label className="block">
              <span className="flex justify-between text-xs">
                <span className="text-g-ink-2">Padding</span>
                <span className="font-mono tabular-nums text-g-ink">
                  {padding}px
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={8}
                step={1}
                value={padding}
                onChange={(e) => setPadding(Number(e.target.value))}
                className="g-range mt-3"
              />
            </label>
          </div>
        </Section>
      </div>

      {/* The one primary action, always visible. */}
      <div className="shrink-0 border-t border-g-line bg-g-panel p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          aria-busy={busy}
          className={cn(
            "g-press relative flex h-11 w-full items-center justify-center gap-2.5 overflow-hidden text-sm font-medium",
            busy
              ? "cursor-progress bg-g-hover text-g-ink"
              : "bg-g-ink text-g-bg hover:bg-white disabled:cursor-not-allowed disabled:bg-g-hover disabled:text-g-ink-3",
          )}
        >
          {busy ? (
            <>
              <span className="truncate">{loadingStage ?? "Generating…"}</span>
              <span className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-g-line-strong">
                <span className="g-working block h-full w-1/3 bg-g-ink" />
              </span>
            </>
          ) : (
            <>
              {isPack ? "Generate set" : isLogo ? "Generate logo" : "Generate"}
              <KbdHint className="border-g-bg/20 bg-transparent text-g-bg/60">
                ⌘↵
              </KbdHint>
            </>
          )}
        </button>
        <p className="mt-2 text-center text-[11px] text-g-ink-3">
          {isPack
            ? `${lines || 0} icon${lines === 1 ? "" : "s"} · one image, one style`
            : isLogo
              ? "4 logo concepts · best one first"
              : "4 variations · best one first"}
        </p>
      </div>
    </div>
  );
}
