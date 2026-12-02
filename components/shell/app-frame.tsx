import type { ReactNode } from "react";
import { LadderRail } from "@/components/shell/ladder-rail";

/** The framed workbench: ladder rails outside, one centred column inside. */
export function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="g-scope dark flex h-dvh max-h-dvh flex-col overflow-hidden bg-g-bg text-g-ink">
      <div className="grid min-h-0 flex-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1520px)_minmax(0,1fr)]">
        <aside className="hidden pr-[10%] xl:flex">
          <LadderRail side="left" />
        </aside>
        <div className="mx-auto flex min-h-0 w-full max-w-[1520px] flex-col xl:border-x xl:border-g-line">
          {children}
        </div>
        <aside className="hidden pl-[10%] xl:flex">
          <LadderRail side="right" />
        </aside>
      </div>
    </div>
  );
}
