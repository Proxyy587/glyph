"use client";

import { Copy, Download } from "@/components/icons";
import { PublishButton } from "@/components/community/publish-dialog";
import { useSvgGenerator } from "@/contexts/svg-generator-context";
import { SvgPreview } from "@/components/generator/svg-preview";
import {
  copyToClipboard,
  downloadMany,
  downloadSvgFile,
  fileNameFor,
} from "@/lib/icon-export";

const act =
  "g-press flex size-8 items-center justify-center bg-g-bg/80 text-g-ink-2 hover:text-g-ink";

/** The finished set: a real grid, per-icon actions visible on touch, bulk download. */
export function PackView() {
  const { packResults } = useSvgGenerator();
  const ready = packResults.filter((r) => r.svg) as {
    prompt: string;
    svg: string;
  }[];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-g-line px-4 py-3 sm:px-5">
        <p className="text-xs text-g-ink-2">
          <span className="font-mono tabular-nums text-g-ink">
            {ready.length}
          </span>{" "}
          of{" "}
          <span className="font-mono tabular-nums">{packResults.length}</span>{" "}
          drawn
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={ready.length === 0}
            onClick={() => downloadMany(ready, "svg")}
            className="g-press inline-flex h-8 items-center gap-2 border border-g-line-strong px-3 text-xs font-medium text-g-ink hover:bg-g-hover disabled:opacity-40"
          >
            <Download className="size-3.5" /> All SVG
          </button>
          <button
            type="button"
            disabled={ready.length === 0}
            onClick={() => downloadMany(ready, "png")}
            className="g-press inline-flex h-8 items-center gap-2 border border-g-line-strong px-3 text-xs font-medium text-g-ink hover:bg-g-hover disabled:opacity-40"
          >
            <Download className="size-3.5" /> All PNG
          </button>
          <PublishButton compact />
        </div>
      </div>

      <ul className="grid flex-1 auto-rows-min grid-cols-2 content-start gap-3 overflow-y-auto p-4 sm:grid-cols-3 sm:p-5 lg:grid-cols-4">
        {packResults.map((item, i) => (
          <li
            key={`${item.prompt}-${i}`}
            style={{ "--i": i } as React.CSSProperties}
            className="g-rise group relative border border-g-line bg-g-raised"
          >
            <div className="flex aspect-square items-center justify-center p-8 text-g-ink">
              {item.svg ? (
                <SvgPreview svg={item.svg} className="size-full" />
              ) : (
                <p className="text-center text-[11px] leading-4 text-g-ink-3">
                  {item.error ?? "Couldn't draw this one"}
                </p>
              )}
            </div>
            <p
              className="truncate border-t border-g-line px-3 py-2 text-[11px] text-g-ink-2"
              title={item.prompt}
            >
              {item.prompt}
            </p>
            {item.svg && (
              <div className="g-hover-only absolute top-1.5 right-1.5 flex gap-1 opacity-0 transition-opacity duration-[var(--g-dur-fast)] focus-within:opacity-100 group-hover:opacity-100">
                <button
                  type="button"
                  aria-label={`Copy ${item.prompt}`}
                  className={act}
                  onClick={() => copyToClipboard(item.svg!)}
                >
                  <Copy className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Download ${item.prompt}`}
                  className={act}
                  onClick={() =>
                    downloadSvgFile(item.svg!, fileNameFor(item.prompt))
                  }
                >
                  <Download className="size-3.5" />
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
