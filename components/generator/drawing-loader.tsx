"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSvgGenerator } from "@/contexts/svg-generator-context";
import { cn } from "@/lib/utils";

/**
 * "Working" indicator: a cursor draws. It sketches an outline, traces over it
 * with vector anchor points, then fills, the same three things the pipeline
 * does (image → trace → clean up). It illustrates the process; it is not a
 * progress bar, and it never shows the user's actual icon.
 */

type Part = { d: string; role: "body" | "cut" };
type Shape = { id: string; parts: Part[] };

const SHAPES: Shape[] = [
  {
    id: "rocket",
    parts: [
      {
        role: "body",
        d: "M50 10 C63 22 69 40 69 56 L78 70 L78 80 L66 74 L62 88 L38 88 L34 74 L22 80 L22 70 L31 56 C31 40 37 22 50 10 Z",
      },
      { role: "cut", d: "M42 40 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 Z" },
    ],
  },
  {
    id: "heart",
    parts: [
      {
        role: "body",
        d: "M50 88 L14 52 L14 34 L27 21 L41 21 L50 31 L59 21 L73 21 L86 34 L86 52 Z",
      },
    ],
  },
  {
    id: "bolt",
    parts: [{ role: "body", d: "M60 8 L22 56 L46 56 L38 92 L78 42 L54 42 Z" }],
  },
  {
    id: "shield",
    parts: [
      {
        role: "body",
        d: "M50 8 L84 20 L84 50 C84 70 68 84 50 92 C32 84 16 70 16 50 L16 20 Z",
      },
      {
        role: "cut",
        d: "M50 30 L56 44 L71 45 L60 55 L63 70 L50 62 L37 70 L40 55 L29 45 L44 44 Z",
      },
    ],
  },
  {
    id: "mark",
    parts: [
      { role: "body", d: "M12 50 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0 Z" },
      { role: "cut", d: "M50 28 L72 68 L28 68 Z" },
    ],
  },
];

const BRAND = ["#f97316", "#0d9488", "#6366f1", "#ec4899", "#eab308"];
const PHASES = ["Sketch", "Trace", "Fill"] as const;

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

type Cell = { ox: number; oy: number; shape: Shape; colour: string };

function layout(cells: number) {
  if (cells <= 1) return { cols: 1, rows: 1, w: 100, h: 100 };
  const cols = cells <= 3 ? cells : cells <= 6 ? 3 : 4;
  const rows = Math.ceil(cells / cols);
  const gap = 24;
  return {
    cols,
    rows,
    w: cols * 100 + (cols - 1) * gap,
    h: rows * 100 + (rows - 1) * gap,
  };
}

export function DrawingLoader({
  cells = 1,
  colour = false,
}: {
  cells?: number;
  colour?: boolean;
}) {
  const { loadingStage } = useSvgGenerator();
  const svgRef = useRef<SVGSVGElement>(null);
  const [phase, setPhase] = useState(0);
  const [reduced, setReduced] = useState(false);

  const n = Math.max(1, Math.min(cells, 8));
  const grid = useMemo(() => layout(n), [n]);
  const items: Cell[] = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        ox: (i % grid.cols) * 124,
        oy: Math.floor(i / grid.cols) * 124,
        shape: SHAPES[i % SHAPES.length],
        colour: BRAND[i % BRAND.length],
      })),
    [n, grid.cols],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const q = <T extends Element>(sel: string) =>
      Array.from(svg.querySelectorAll<T>(sel));
    const sketches = q<SVGPathElement>("[data-sketch]");
    const traces = q<SVGPathElement>("[data-trace]");
    const fills = q<SVGPathElement>("[data-fill]");
    const nodes = q<SVGRectElement>("[data-node]");
    const cursor = svg.querySelector<SVGGElement>("[data-cursor]");
    const tag = svg.querySelector<SVGTextElement>("[data-tag]");
    const tagBox = svg.querySelector<SVGRectElement>("[data-tagbox]");
    if (!cursor) return;

    // Per-cell geometry: length of the body outline and anchor points along it.
    const meta = items.map((_, ci) => {
      const body = sketches.find(
        (p) => p.dataset.cell === String(ci) && p.dataset.part === "0",
      )!;
      const len = body.getTotalLength();
      const pts = nodes
        .filter((r) => r.dataset.cell === String(ci))
        .map((r, k, all) => {
          const at = body.getPointAtLength((len * (k + 0.5)) / all.length);
          r.setAttribute("x", String(at.x - 1.3));
          r.setAttribute("y", String(at.y - 1.3));
          return at;
        });
      return { body, len, pts };
    });
    const lengths = new Map<SVGPathElement, number>();
    [...sketches, ...traces].forEach((p) => lengths.set(p, p.getTotalLength()));

    const setDash = (p: SVGPathElement, prog: number) => {
      const len = lengths.get(p) ?? 1;
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len * (1 - clamp01(prog))}`;
    };

    // Static final frame for reduced motion.
    if (reduced) {
      sketches.forEach((p) => setDash(p, 1));
      traces.forEach((p) => setDash(p, 1));
      fills.forEach((p) => (p.style.opacity = "1"));
      nodes.forEach((r) => (r.style.opacity = "0"));
      cursor.style.opacity = "0";
      return;
    }

    const perJob = n === 1 ? 4600 : 1500;
    const hold = n === 1 ? 700 : 1100;
    const total = perJob * n + hold;
    let raf = 0;
    const start = performance.now();
    // Dev-only: ?loaderT=<ms> renders one frame at that time and stops, so
    // each phase can be inspected and screenshotted deterministically.
    const frozen =
      process.env.NODE_ENV !== "production"
        ? Number(new URLSearchParams(window.location.search).get("loaderT"))
        : NaN;
    let lastPhase = -1;

    const frame = (now: number) => {
      const t = (now - start) % total;
      const job = Math.min(n - 1, Math.floor(t / perJob));
      const inJob = Math.min(1, (t - job * perJob) / perJob);
      const allDone = t >= perJob * n;

      let curPhase = 0;
      let cur: { x: number; y: number } | null = null;
      let label = "sketching";

      items.forEach((cell, ci) => {
        const m = meta[ci];
        const mine = sketches.filter((p) => p.dataset.cell === String(ci));
        const myTraces = traces.filter((p) => p.dataset.cell === String(ci));
        const myFills = fills.filter((p) => p.dataset.cell === String(ci));
        const myNodes = nodes.filter((r) => r.dataset.cell === String(ci));

        // before / during / after this cell's turn
        const prog = allDone || ci < job ? 1 : ci > job ? 0 : inJob;
        const sk = ease(clamp01(prog / 0.42));
        const tr = ease(clamp01((prog - 0.42) / 0.32));
        const fl = clamp01((prog - 0.78) / 0.14);

        // Draw the strokes one after another across the sketch phase.
        const parts = mine.length;
        mine.forEach((p, k) => setDash(p, clamp01(sk * parts - k)));
        myTraces.forEach((p, k) => setDash(p, clamp01(tr * parts - k)));
        myFills.forEach((p) => (p.style.opacity = String(fl)));
        myNodes.forEach((r, k) => {
          const shown = tr > (k + 0.5) / myNodes.length - 0.02;
          r.style.opacity = shown ? String(1 - fl) : "0";
        });
        // sketch fades to a faint guide once traced
        mine.forEach((p) => (p.style.opacity = String(1 - 0.55 * tr)));

        if (ci === job && !allDone) {
          if (prog < 0.42) {
            curPhase = 0;
            label = "sketching";
            const k = Math.min(parts - 1, Math.floor(sk * parts));
            const p = mine[k];
            const len = lengths.get(p) ?? 1;
            const at = p.getPointAtLength(len * clamp01(sk * parts - k));
            cur = { x: cell.ox + at.x, y: cell.oy + at.y };
          } else if (prog < 0.78) {
            curPhase = 1;
            label = "tracing";
            const k = Math.min(parts - 1, Math.floor(tr * parts));
            const p = myTraces[k];
            const len = lengths.get(p) ?? 1;
            const at = p.getPointAtLength(len * clamp01(tr * parts - k));
            cur = { x: cell.ox + at.x, y: cell.oy + at.y };
          } else {
            curPhase = 2;
            label = "filling";
            const c = { x: cell.ox + 50, y: cell.oy + 52 };
            const e = clamp01((prog - 0.78) / 0.14);
            const last = m.pts[m.pts.length - 1] ?? { x: 50, y: 50 };
            cur = {
              x: cell.ox + last.x + (c.x - cell.ox - last.x) * ease(e),
              y: cell.oy + last.y + (c.y - cell.oy - last.y) * ease(e),
            };
          }
        }
      });

      if (allDone) {
        curPhase = 2;
        label = "done";
        const c = items[items.length - 1];
        cur = { x: c.ox + 74, y: c.oy + 84 };
      }

      if (cur) {
        const s = Math.max(1, (grid.w / 100) * 0.55);
        cursor.setAttribute(
          "transform",
          `translate(${cur.x.toFixed(2)} ${cur.y.toFixed(2)}) scale(${s.toFixed(2)})`,
        );
        cursor.style.opacity = "1";
        if (tag) tag.textContent = label;
        if (tag && tagBox) {
          const w = label.length * 2.9 + 4;
          tagBox.setAttribute("width", String(w));
        }
      }
      if (curPhase !== lastPhase) {
        lastPhase = curPhase;
        setPhase(curPhase);
      }
      if (!Number.isFinite(frozen)) raf = requestAnimationFrame(frame);
    };

    if (Number.isFinite(frozen)) frame(start + frozen);
    else raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [items, n, grid.w, reduced]);

  const nodeCount = 12;
  return (
    <div
      className="g-fade flex w-full min-w-0 flex-col items-center gap-6"
      role="status"
      aria-live="polite"
      aria-label={loadingStage ?? "Generating"}
    >
      <svg
        ref={svgRef}
        viewBox={`-4 -4 ${grid.w + 8} ${grid.h + 8}`}
        className={cn(
          "overflow-visible text-g-ink",
          n === 1
            ? "size-[min(70%,300px)] min-h-52 min-w-52"
            : "w-full max-w-[460px]",
        )}
        aria-hidden
      >
        {items.map((cell, ci) => (
          <g key={ci} transform={`translate(${cell.ox} ${cell.oy})`}>
            {n > 1 && (
              <rect
                width={100}
                height={100}
                fill="none"
                stroke="var(--g-line-strong)"
                strokeWidth={0.7}
                strokeDasharray="2 3"
                opacity={0.6}
              />
            )}
            {/* fills (appear last) */}
            {cell.shape.parts.map((p, k) => (
              <path
                key={`f${k}`}
                data-fill
                data-cell={ci}
                d={p.d}
                fill={
                  p.role === "cut"
                    ? "var(--g-bg)"
                    : colour
                      ? cell.colour
                      : "currentColor"
                }
                style={{ opacity: 0 }}
              />
            ))}
            {/* sketch: thin ink outline */}
            {cell.shape.parts.map((p, k) => (
              <path
                key={`s${k}`}
                data-sketch
                data-cell={ci}
                data-part={k}
                d={p.d}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.1}
                strokeLinejoin="miter"
                style={{ strokeDasharray: 1000, strokeDashoffset: 1000 }}
              />
            ))}
            {/* trace: accent path drawn over the sketch */}
            {cell.shape.parts.map((p, k) => (
              <path
                key={`t${k}`}
                data-trace
                data-cell={ci}
                d={p.d}
                fill="none"
                stroke="var(--g-accent)"
                strokeWidth={1.8}
                strokeLinejoin="miter"
                style={{ strokeDasharray: 1000, strokeDashoffset: 1000 }}
              />
            ))}
            {/* anchor points */}
            {Array.from({ length: nodeCount }).map((_, k) => (
              <rect
                key={`n${k}`}
                data-node
                data-cell={ci}
                width={2.6}
                height={2.6}
                fill="var(--g-bg)"
                stroke="var(--g-accent)"
                strokeWidth={0.8}
                style={{ opacity: 0 }}
              />
            ))}
          </g>
        ))}

        {/* the cursor */}
        <g data-cursor style={{ opacity: 0 }}>
          <path
            d="M0 0 L0 11 L2.9 8.3 L5 13 L7 12.1 L4.9 7.5 L9 7.4 Z"
            fill="var(--g-ink)"
            stroke="var(--g-bg)"
            strokeWidth={0.8}
            strokeLinejoin="round"
          />
          <rect
            data-tagbox
            x={8}
            y={12}
            width={22}
            height={6.2}
            fill="var(--g-accent)"
          />
          <text
            data-tag
            x={10}
            y={16.5}
            fontSize={4}
            fontFamily="var(--font-geist-mono), monospace"
            fill="var(--g-bg)"
            style={{ fontWeight: 600 }}
          >
            sketching
          </text>
        </g>
      </svg>

      <div className="flex flex-col items-center gap-3">
        <ol
          className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em]"
          aria-hidden
        >
          {PHASES.map((p, i) => (
            <li
              key={p}
              className={cn(
                "transition-colors duration-[var(--g-dur)]",
                phase === i ? "text-g-ink" : "text-g-ink-3",
              )}
            >
              {p}
            </li>
          ))}
        </ol>
        <p className="text-xs text-g-ink-2">{loadingStage ?? "Generating…"}</p>
      </div>
    </div>
  );
}
