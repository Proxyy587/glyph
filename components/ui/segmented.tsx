"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SegmentedOption<T extends string | number> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};

/**
 * 2–4 short visible choices. One indicator slides to the chosen option;
 * the first placement does not animate (docs/DESIGN.md §5).
 */
export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  label,
  className,
  size = "md",
}: {
  value: T;
  onChange: (v: T) => void;
  options: SegmentedOption<T>[];
  label: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const refs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const el = refs.current.get(value);
    if (el) setBox({ x: el.offsetLeft, w: el.offsetWidth });
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [value, options.length]);

  const move = (dir: 1 | -1) => {
    const enabled = options.filter((o) => !o.disabled);
    const i = enabled.findIndex((o) => o.value === value);
    const next = enabled[(i + dir + enabled.length) % enabled.length];
    if (next) onChange(next.value);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "relative inline-grid auto-cols-fr grid-flow-col border border-g-line bg-g-raised p-0.5",
        className,
      )}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          move(1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          move(-1);
        }
      }}
    >
      {box && (
        <span
          aria-hidden
          className="absolute top-0.5 bottom-0.5 left-0 bg-g-ink"
          style={{
            width: box.w,
            transform: `translateX(${box.x}px)`,
            transition: ready
              ? "transform var(--g-dur) var(--g-ease-out), width var(--g-dur) var(--g-ease-out)"
              : "none",
          }}
        />
      )}
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            ref={(el) => {
              if (el) refs.current.set(o.value, el);
              else refs.current.delete(o.value);
            }}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={o.disabled}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative z-10 inline-flex items-center justify-center gap-1.5 font-medium transition-colors duration-[var(--g-dur-fast)] disabled:cursor-not-allowed disabled:opacity-40",
              size === "sm" ? "h-7 px-3 text-[11px]" : "h-8 px-3.5 text-xs",
              active ? "text-g-bg" : "text-g-ink-2 hover:text-g-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
