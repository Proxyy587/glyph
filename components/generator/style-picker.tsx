"use client";

import { STYLES, type StyleId } from "@/lib/svg-generator-types";
import { cn } from "@/lib/utils";

/**
 * One sample glyph per style so the choice is visible, not a word.
 * Same house shape across tiles makes the differences easy to compare.
 */
const HOUSE = "M4 11 12 4l8 7v9H4z";

function Sample({ id }: { id: StyleId }) {
  const base = {
    viewBox: "0 0 24 24",
    width: 28,
    height: 28,
    "aria-hidden": true,
  } as const;
  switch (id) {
    case "outline":
      return (
        <svg
          {...base}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={HOUSE} />
        </svg>
      );
    case "solid":
      return (
        <svg {...base} fill="currentColor">
          <path d={HOUSE} />
        </svg>
      );
    case "rounded":
      return (
        <svg
          {...base}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 11.5 12 5l7 6.5V19a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" />
        </svg>
      );
    case "sharp":
      return (
        <svg
          {...base}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="butt"
          strokeLinejoin="miter"
        >
          <path d={HOUSE} />
        </svg>
      );
    case "duotone":
      return (
        <svg
          {...base}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d={HOUSE} fill="currentColor" fillOpacity=".25" />
          <path d="M10 20v-5h4v5" />
        </svg>
      );
    case "animated":
      return (
        <svg
          {...base}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="g-draw"
        >
          <path d={HOUSE} />
        </svg>
      );
  }
}

export function StylePicker({
  value,
  onChange,
}: {
  value: StyleId;
  onChange: (s: StyleId) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Style"
      className="grid grid-cols-3 gap-2"
    >
      {STYLES.map((s) => {
        const active = s.id === value;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s.id)}
            className={cn(
              "g-tile g-press flex flex-col items-center gap-1.5 border px-2 pt-2.5 pb-2 text-[11px] font-medium",
              active
                ? "border-g-accent bg-g-hover text-g-ink"
                : "border-g-line bg-g-raised text-g-ink-2 hover:border-g-line-strong hover:text-g-ink",
            )}
          >
            <Sample id={s.id} />
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
