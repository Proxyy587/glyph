"use client";

import { useState } from "react";
import { AlertCircle, Minus, Plus, Ruler, X } from "@/components/icons";
import { useSvgGenerator } from "@/contexts/svg-generator-context";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { Segmented } from "@/components/ui/segmented";
import { DrawingLoader } from "@/components/generator/drawing-loader";
import { PaletteStrip } from "@/components/generator/palette-strip";
import { PackView } from "@/components/generator/pack-view";
import { EmptyStage } from "@/components/generator/empty-stage";
import {
  CanvasView,
  useCanvasView,
  type CanvasBg,
} from "@/components/generator/canvas-view";
import { VariantStrip } from "@/components/generator/variant-strip";
import { SizeCheck, LOGO_SIZES } from "@/components/generator/size-check";
import { isColorSvg } from "@/lib/export/palette";
import { ExportBar } from "@/components/generator/export-bar";
import {
  copyToClipboard,
  downloadSvgFile,
  fileNameFor,
} from "@/lib/icon-export";
import { svgToReactComponent } from "@/lib/export/react";
import { cn } from "@/lib/utils";

const iconBtn =
  "g-press flex size-8 items-center justify-center text-g-ink-2 hover:bg-g-hover hover:text-g-ink aria-pressed:bg-g-hover aria-pressed:text-g-ink";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 text-[10px] font-medium uppercase tracking-[0.22em] text-g-ink-3">
      {children}
    </h3>
  );
}

function ErrorNotice() {
  const { error, clearError } = useSvgGenerator();
  if (!error) return null;
  return (
    <div
      role="alert"
      className="g-fade mx-4 mt-4 flex items-start gap-3 border border-g-danger/30 bg-g-danger/[0.06] px-4 py-3 sm:mx-5"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-g-danger" />
      <p className="min-w-0 flex-1 text-[13px] leading-5 text-g-ink">{error}</p>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={clearError}
        className="g-press -m-1 p-1 text-g-ink-3 hover:text-g-ink"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

function SingleResult() {
  const g = useSvgGenerator();
  const {
    svg,
    displaySvg,
    variants,
    scores,
    activeVariant,
    selectVariant,
    prompt,
    viewBoxSize,
    padding,
  } = g;

  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [bg, setBg] = useState<CanvasBg>("dark");
  const [guides, setGuides] = useState(false);
  const [edit, setEdit] = useState<{ base: string; value: string } | null>(
    null,
  );
  const view = useCanvasView();

  const base = displaySvg ?? svg ?? "";
  const active = edit && edit.base === base ? edit.value : base;
  const name = fileNameFor(prompt);
  const logo = isColorSvg(active);
  const pick = (i: number) => {
    if (!variants[i]) return;
    setEdit(null);
    selectVariant(i);
  };

  useHotkeys({
    "1": () => pick(0),
    "2": () => pick(1),
    "3": () => pick(2),
    "4": () => pick(3),
    c: () => void copyToClipboard(active),
    r: () =>
      void copyToClipboard(
        svgToReactComponent(active, prompt),
        "React component copied",
      ),
    d: () => downloadSvgFile(active, name),
    g: () => setGuides((v) => !v),
    "+": () => view.setScale((s) => s + 0.25),
    "=": () => view.setScale((s) => s + 0.25),
    "-": () => view.setScale((s) => s - 0.25),
    "0": view.reset,
  });

  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-g-line px-4 py-2 sm:px-5">
        <p className="min-w-0 truncate text-[13px] text-g-ink" title={prompt}>
          {prompt}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <Segmented
            label="View"
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "preview", label: "Preview" },
              { value: "code", label: "Code" },
            ]}
          />
          {tab === "preview" && (
            <>
              <div
                role="radiogroup"
                aria-label="Background"
                className="hidden items-center border border-g-line sm:flex"
              >
                {(["dark", "light", "checker"] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    role="radio"
                    aria-checked={bg === b}
                    aria-label={`${b} background`}
                    title={`${b} background`}
                    onClick={() => setBg(b)}
                    className={cn(
                      "g-press flex size-8 items-center justify-center hover:bg-g-hover",
                      bg === b && "bg-g-hover",
                    )}
                  >
                    <span
                      className={cn(
                        "size-3.5 border",
                        b === "dark" && "border-g-line-strong bg-g-raised",
                        b === "light" && "border-zinc-400 bg-zinc-100",
                        b === "checker" &&
                          "border-g-line-strong bg-[conic-gradient(#3f3f46_25%,#18181b_0_50%,#3f3f46_0_75%,#18181b_0)] bg-[length:6px_6px]",
                      )}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-pressed={guides}
                aria-label="Toggle guides"
                title="Guides (G)"
                onClick={() => setGuides((v) => !v)}
                className={cn(iconBtn, "border border-g-line")}
              >
                <Ruler className="size-3.5" />
              </button>
              <div className="hidden items-center border border-g-line md:flex">
                <button
                  type="button"
                  aria-label="Zoom out"
                  title="Zoom out (−)"
                  className={iconBtn}
                  onClick={() => view.setScale((s) => s - 0.25)}
                >
                  <Minus className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Reset zoom"
                  title="Reset (0)"
                  className="g-press h-8 w-12 font-mono text-[11px] tabular-nums text-g-ink-2 hover:bg-g-hover"
                  onClick={view.reset}
                >
                  {Math.round(view.scale * 100)}%
                </button>
                <button
                  type="button"
                  aria-label="Zoom in"
                  title="Zoom in (+)"
                  className={iconBtn}
                  onClick={() => view.setScale((s) => s + 0.25)}
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="min-h-[300px] max-h-[540px] flex-1 border-b border-g-line">
          {tab === "preview" ? (
            <CanvasView
              svg={active}
              bg={bg}
              guides={guides}
              gridSize={viewBoxSize}
              padding={padding}
              view={view}
            />
          ) : (
            <textarea
              value={active}
              onChange={(e) => setEdit({ base, value: e.target.value })}
              spellCheck={false}
              aria-label="SVG source"
              className="block h-full w-full resize-none bg-g-panel p-4 font-mono text-xs leading-5 text-g-ink focus:outline-none"
            />
          )}
        </div>

        <div className="grid shrink-0 gap-px bg-g-line lg:grid-cols-2">
          <section className="bg-g-bg p-4 sm:p-5">
            <SectionLabel>Variations</SectionLabel>
            <VariantStrip
              variants={variants.length ? variants : [active]}
              scores={scores}
              active={activeVariant}
              onSelect={pick}
            />
          </section>
          <section className="bg-g-bg p-4 sm:p-5">
            <SectionLabel>Size check</SectionLabel>
            <SizeCheck svg={active} sizes={logo ? LOGO_SIZES : undefined} />
          </section>
          {logo && (
            <section className="bg-g-bg p-4 sm:p-5 lg:col-span-2">
              <SectionLabel>Palette</SectionLabel>
              <PaletteStrip svg={active} />
            </section>
          )}
        </div>
      </div>

      <ExportBar svg={active} name={prompt} />
    </>
  );
}

export function Stage() {
  const { mode, svg, loading, loadingPack, packResults, packPrompts } =
    useSvgGenerator();
  const isPack = mode === "pack";
  const busy = isPack ? loadingPack : loading;
  const hasResult = isPack ? packResults.some((r) => r.svg || r.error) : !!svg;
  const packCount = packPrompts.split("\n").filter((l) => l.trim()).length;

  return (
    <section
      aria-label="Stage"
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-g-bg"
    >
      <ErrorNotice />
      {busy ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <DrawingLoader
            cells={isPack ? packCount : 1}
            colour={mode === "logo"}
          />
        </div>
      ) : !hasResult ? (
        <EmptyStage />
      ) : isPack ? (
        <PackView />
      ) : (
        <SingleResult />
      )}
    </section>
  );
}
