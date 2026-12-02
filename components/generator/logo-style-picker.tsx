"use client";

import { LOGO_STYLES, type LogoStyle } from "@/lib/glyph/logo/prompts";
import { cn } from "@/lib/utils";

/** Small filled marks, one per logo style, so the choice is visible. */
function Sample({ id }: { id: LogoStyle }) {
  const base = {
    viewBox: "0 0 24 24",
    width: 28,
    height: 28,
    "aria-hidden": true,
    fill: "currentColor",
  } as const;
  switch (id) {
    case "minimal":
      return (
        <svg {...base}>
          <path
            d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"
            fillRule="evenodd"
          />
        </svg>
      );
    case "geometric":
      return (
        <svg {...base}>
          <path d="M12 3 21 19H3z" fillOpacity=".35" />
          <path d="M12 8a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" />
        </svg>
      );
    case "emblem":
      return (
        <svg {...base}>
          <path
            d="M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6zm0 5 1.4 2.9 3.2.4-2.3 2.2.6 3.2L12 15.2l-2.9 1.5.6-3.2-2.3-2.2 3.2-.4z"
            fillRule="evenodd"
          />
        </svg>
      );
    case "mascot":
      return (
        <svg {...base}>
          <path
            d="M4 3 9 7H15L20 3V11a8 8 0 0 1-16 0zM9 11h2v2H9zm4 0h2v2h-2z"
            fillRule="evenodd"
          />
        </svg>
      );
    case "abstract":
      return (
        <svg {...base}>
          <path d="M9 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z" fillOpacity=".4" />
          <path d="M15 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z" fillOpacity=".7" />
        </svg>
      );
    case "monogram":
      return (
        <svg {...base}>
          <path
            d="M4 4h16v16H4zm4 13h2l.6-2h2.8l.6 2h2L13 7h-2zm3.2-3.6.8-2.8.8 2.8z"
            fillRule="evenodd"
          />
        </svg>
      );
  }
}

export function LogoStylePicker({
  value,
  onChange,
}: {
  value: LogoStyle;
  onChange: (s: LogoStyle) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Logo style"
      className="grid grid-cols-3 gap-2"
    >
      {LOGO_STYLES.map((s) => {
        const active = s.id === value;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s.id)}
            className={cn(
              "g-press flex flex-col items-center gap-1.5 border px-2 pt-2.5 pb-2 text-[11px] font-medium",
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
