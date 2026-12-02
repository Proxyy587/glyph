"use client";

import { useState } from "react";
import { Braces, Check, Copy, FileCode, FileImage } from "@/components/icons";
import {
  copyToClipboard,
  downloadSvgFile,
  fileNameFor,
} from "@/lib/icon-export";
import { downloadSvgAsPng } from "@/lib/svg-to-png";
import { svgToReactComponent } from "@/lib/export/react";
import { KbdHint } from "@/components/ui/kbd-hint";
import { PublishButton } from "@/components/community/publish-dialog";
import { extractPalette, isColorSvg } from "@/lib/export/palette";

const btn =
  "g-press inline-flex h-9 items-center justify-center gap-2 border border-g-line-strong bg-transparent px-3.5 text-xs font-medium text-g-ink hover:bg-g-hover";

function bytes(n: number) {
  return n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`;
}

export function ExportBar({ svg, name }: { svg: string; name: string }) {
  const [done, setDone] = useState<"svg" | "react" | null>(null);
  const flash = (k: "svg" | "react") => {
    setDone(k);
    window.setTimeout(() => setDone(null), 1800);
  };
  const file = fileNameFor(name);
  const paths = (svg.match(/<path\b/g) ?? []).length;
  const logo = isColorSvg(svg);
  const colours = extractPalette(svg).length;

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-g-line bg-g-panel px-4 py-3 sm:px-5">
      <p className="font-mono text-[11px] tabular-nums text-g-ink-3">
        {bytes(new Blob([svg]).size)} · {paths} path{paths === 1 ? "" : "s"} ·{" "}
        {logo ? `${colours} colour${colours === 1 ? "" : "s"}` : "currentColor"}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btn}
          onClick={async () => {
            if (await copyToClipboard(svg)) flash("svg");
          }}
        >
          {done === "svg" ? (
            <Check className="size-3.5 text-g-ok" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {done === "svg" ? "Copied" : "Copy SVG"}
          <KbdHint className="hidden lg:inline-flex">C</KbdHint>
        </button>
        <button
          type="button"
          className={btn}
          onClick={async () => {
            if (
              await copyToClipboard(
                svgToReactComponent(svg, name),
                "React component copied",
              )
            )
              flash("react");
          }}
        >
          {done === "react" ? (
            <Check className="size-3.5 text-g-ok" />
          ) : (
            <Braces className="size-3.5" />
          )}
          {done === "react" ? "Copied" : "React"}
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => downloadSvgFile(svg, file)}
        >
          <FileCode className="size-3.5" />
          SVG
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => downloadSvgAsPng(svg, file, logo ? 1024 : 512)}
        >
          <FileImage className="size-3.5" />
          PNG
        </button>
        <PublishButton />
      </div>
    </div>
  );
}
