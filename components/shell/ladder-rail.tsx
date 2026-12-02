"use client";

const RUNGS = 3;

/** Hatched side rail that frames the workbench on wide screens. */
export function LadderRail({ side }: { side: "left" | "right" }) {
  return (
    <div aria-hidden className="flex h-full w-full flex-col">
      {Array.from({ length: RUNGS }).map((_, i) => (
        <div
          key={i}
          className={[
            "relative w-full flex-1 text-zinc-700/20",
            side === "left"
              ? "border-r border-g-line"
              : "border-l border-g-line",
            i !== RUNGS - 1 ? "border-b border-g-line" : "",
          ].join(" ")}
          style={{
            backgroundImage:
              "repeating-linear-gradient(315deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)",
            backgroundSize: "8px 8px",
            backgroundAttachment: "fixed",
          }}
        />
      ))}
    </div>
  );
}
