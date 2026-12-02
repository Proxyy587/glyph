"use client";

import { SiteHeader } from "@/components/shell/site-header";
import { useSvgGenerator } from "@/contexts/svg-generator-context";

/** Create-screen header: the shared bar plus what is currently being made. */
export function WorkspaceHeader() {
  const { mode, viewBoxSize } = useSvgGenerator();
  return (
    <SiteHeader
      active="create"
      meta={
        <div className="hidden items-center gap-2 lg:flex">
          <span className="border border-g-line bg-g-raised px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-g-ink-2">
            {mode === "single"
              ? "Single icon"
              : mode === "pack"
                ? "Icon set"
                : "Logo"}
          </span>
          {mode !== "logo" && (
            <span className="font-mono text-[11px] tabular-nums text-g-ink-3">
              {viewBoxSize}×{viewBoxSize}
            </span>
          )}
        </div>
      }
    />
  );
}
