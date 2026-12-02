"use client";

import { useRef } from "react";
import { IconHeart } from "@/components/icons";
import { compact } from "@/lib/community/time";
import { cn } from "@/lib/utils";

export function LikeButton({
  liked,
  count,
  onToggle,
  size = "sm",
}: {
  liked: boolean;
  count: number;
  onToggle: () => void;
  size?: "sm" | "md";
}) {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={liked ? `Unlike, ${count} likes` : `Like, ${count} likes`}
      onClick={(e) => {
        e.stopPropagation();
        const el = ref.current;
        if (el) {
          el.classList.remove("g-pop");
          void el.offsetWidth; // restart the one-shot animation
          el.classList.add("g-pop");
        }
        onToggle();
      }}
      className={cn(
        "g-press inline-flex items-center gap-1.5 font-mono tabular-nums",
        size === "sm"
          ? "text-[11px]"
          : "h-9 border border-g-line-strong px-3.5 text-xs hover:bg-g-hover",
        liked ? "text-g-accent" : "text-g-ink-3 hover:text-g-ink",
      )}
    >
      <span ref={ref} className="inline-flex">
        <IconHeart
          filled={liked}
          className={size === "sm" ? "size-4" : "size-[18px]"}
        />
      </span>
      {compact(count)}
    </button>
  );
}
