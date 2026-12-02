"use client";

import { useMemo, useRef, useState } from "react";
import { sanitizeSvg } from "@/lib/svg/sanitize";
import { cn } from "@/lib/utils";

export type CanvasBg = "dark" | "light" | "checker";

const BG: Record<CanvasBg, string> = {
  dark: "bg-g-raised text-g-ink",
  light: "bg-zinc-100 text-zinc-900",
  checker: "text-g-ink",
};

const CHECKER_STYLE = {
  backgroundColor: "#16161b",
  backgroundImage:
    "linear-gradient(45deg,#1f1f26 25%,transparent 25%),linear-gradient(-45deg,#1f1f26 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#1f1f26 75%),linear-gradient(-45deg,transparent 75%,#1f1f26 75%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0,0 8px,8px -8px,-8px 0",
} as const;

export type CanvasViewState = {
  scale: number;
  setScale: (fn: (s: number) => number) => void;
  pan: { x: number; y: number };
  setPan: (p: { x: number; y: number }) => void;
  reset: () => void;
};

/** Zoom/pan state kept outside so the toolbar can drive it. */
export function useCanvasView(): CanvasViewState {
  const [scale, setScaleState] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  return {
    scale,
    setScale: (fn) =>
      setScaleState((s) => Math.min(6, Math.max(0.25, +fn(s).toFixed(2)))),
    pan,
    setPan,
    reset: () => {
      setScaleState(1);
      setPan({ x: 0, y: 0 });
    },
  };
}

/**
 * The big preview. Optional keyline overlay shows the viewBox grid and the
 * padding safe-area so optical centering is visible, not assumed.
 */
export function CanvasView({
  svg,
  bg,
  guides,
  gridSize,
  padding,
  view,
}: {
  svg: string;
  bg: CanvasBg;
  guides: boolean;
  gridSize: number;
  padding: number;
  view: CanvasViewState;
}) {
  const drag = useRef<{ x: number; y: number; bx: number; by: number } | null>(
    null,
  );
  const safe = useMemo(() => sanitizeSvg(svg), [svg]);
  const cell = 100 / gridSize;
  const inset = (padding / gridSize) * 100;

  return (
    <div
      className={cn(
        "relative flex h-full min-h-[260px] cursor-grab border border-g-line touch-none items-center justify-center overflow-hidden active:cursor-grabbing",
        BG[bg],
      )}
      style={bg === "checker" ? CHECKER_STYLE : undefined}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {
          x: e.clientX,
          y: e.clientY,
          bx: view.pan.x,
          by: view.pan.y,
        };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        view.setPan({
          x: drag.current.bx + e.clientX - drag.current.x,
          y: drag.current.by + e.clientY - drag.current.y,
        });
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onDoubleClick={view.reset}
      onWheel={(e) => view.setScale((s) => s + (e.deltaY < 0 ? 0.1 : -0.1))}
    >
      <div
        key={svg.length + svg.slice(0, 64)}
        className="g-fade relative size-[min(58%,360px)] min-h-[200px] min-w-[200px] origin-center will-change-transform"
        style={{
          transform: `translate(${view.pan.x}px, ${view.pan.y}px) scale(${view.scale})`,
        }}
      >
        {guides && (
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
                backgroundSize: `${cell}% ${cell}%`,
                opacity: 0.12,
              }}
            />
            <div
              className="absolute border border-dashed border-g-accent/70"
              style={{ inset: `${inset}%` }}
            />
            <div className="absolute inset-0 border border-g-accent/40" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-g-accent/30" />
            <div className="absolute inset-x-0 top-1/2 h-px bg-g-accent/30" />
          </div>
        )}
        <div
          role="img"
          aria-label="Generated icon"
          className="absolute inset-0 [&>svg]:block [&>svg]:size-full"
          dangerouslySetInnerHTML={{ __html: safe }}
        />
      </div>

      <span
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 size-2.5 border-t border-l border-g-line-strong"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 right-0 size-2.5 border-t border-r border-g-line-strong"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 size-2.5 border-b border-l border-g-line-strong"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-0 bottom-0 size-2.5 border-r border-b border-g-line-strong"
      />
    </div>
  );
}
