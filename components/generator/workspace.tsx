"use client";

import { useEffect, useState } from "react";
import { History, SlidersHorizontal, Sparkles } from "@/components/icons";
import {
  SvgGeneratorProvider,
  useSvgGenerator,
  type SvgGeneratorState,
} from "@/contexts/svg-generator-context";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { WorkspaceHeader } from "@/components/shell/workspace-header";
import { StatusBar } from "@/components/shell/status-bar";
import { AppFrame } from "@/components/shell/app-frame";
import { ComposePanel } from "@/components/generator/compose-panel";
import { Stage } from "@/components/generator/stage";
import { HistoryPanel } from "@/components/history/history-panel";
import { STYLES, type StyleId } from "@/lib/svg-generator-types";
import { cn } from "@/lib/utils";

type Pane = "compose" | "result" | "library";

const TABS: { id: Pane; label: string; Icon: typeof Sparkles }[] = [
  { id: "library", label: "History", Icon: History },
  { id: "result", label: "Result", Icon: Sparkles },
  { id: "compose", label: "Create", Icon: SlidersHorizontal },
];

function Workbench({ startOnResult }: { startOnResult?: boolean }) {
  const {
    mode,
    generate,
    generatePack,
    loading,
    loadingPack,
    setMode,
    setStyle,
    setPrompt,
    setPackPrompts,
  } = useSvgGenerator();
  const [pane, setPane] = useState<Pane>(startOnResult ? "result" : "compose");

  // Remix links from the Library arrive as /?remix=1&mode=&style=&prompt=
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("remix") !== "1") return;
    const text = (q.get("prompt") ?? "").slice(0, 2000);
    const style = q.get("style");
    if (STYLES.some((s) => s.id === style)) setStyle(style as StyleId);
    if (q.get("mode") === "pack") {
      setMode("pack");
      setPackPrompts(text.split("\n").slice(0, 8).join("\n"));
    } else {
      setMode("single");
      setPrompt(text.slice(0, 500));
    }
    window.history.replaceState(null, "", "/");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useHotkeys({
    "mod+enter": (e) => {
      e.preventDefault();
      if (loading || loadingPack) return;
      setPane("result");
      void (mode === "pack" ? generatePack() : generate());
    },
  });

  // Below md only one region shows at a time; from md up they sit side by side.
  const show = (p: Pane) => (pane === p ? "flex" : "hidden");

  return (
    <AppFrame>
      <WorkspaceHeader />

      <main className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* History on the left: where you have been. */}
        <aside
          aria-label="History"
          className={cn(
            "min-h-0 w-full flex-1 flex-col bg-g-panel lg:flex lg:w-[300px] lg:flex-none lg:shrink-0 lg:border-r lg:border-g-line",
            show("library"),
            "md:hidden lg:flex",
          )}
        >
          <HistoryPanel onNavigate={() => setPane("result")} />
        </aside>

        <div
          className={cn(
            "min-h-0 min-w-0 flex-1 flex-col md:flex",
            show("result"),
          )}
        >
          <Stage />
        </div>

        {/* Create on the right: where you go next. */}
        <aside
          aria-label="Create"
          className={cn(
            "min-h-0 w-full flex-1 flex-col bg-g-panel md:flex md:w-[340px] md:flex-none md:shrink-0 md:border-l md:border-g-line",
            show("compose"),
          )}
        >
          <ComposePanel onSubmitted={() => setPane("result")} />
        </aside>
      </main>

      <nav
        aria-label="Sections"
        className="grid shrink-0 grid-cols-3 border-t border-g-line bg-g-panel pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={pane === id}
            onClick={() => setPane(id)}
            className={cn(
              "g-press flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium",
              pane === id ? "text-g-ink" : "text-g-ink-3 hover:text-g-ink-2",
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </nav>

      <StatusBar />
    </AppFrame>
  );
}

export function GeneratorWorkspace({
  initial,
}: {
  initial?: Partial<SvgGeneratorState>;
}) {
  return (
    <SvgGeneratorProvider initial={initial}>
      <Workbench
        startOnResult={Boolean(initial?.svg || initial?.packResults?.length)}
      />
    </SvgGeneratorProvider>
  );
}
