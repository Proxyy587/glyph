"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { IconCheck, IconGlobe } from "@/components/icons";
import { SvgPreview } from "@/components/generator/svg-preview";
import { usePublish } from "@/components/community/use-community";
import { useSvgGenerator } from "@/contexts/svg-generator-context";
import { useSession } from "@/lib/authClient";
import { ApiError } from "@/lib/community/client";
import { MAX_TITLE } from "@/lib/community/types";
import { cn } from "@/lib/utils";

/** "Share" trigger + dialog. Publishes the current creation to the Library. */
export function PublishButton({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { data: session } = useSession();
  const { mode, generationId, prompt, packResults, svg } = useSvgGenerator();
  const publish = usePublish();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [done, setDone] = useState<string | null>(null);

  const first =
    (mode === "pack"
      ? packResults.map((r) => r.prompt).find(Boolean)
      : prompt
    )?.split("\n")[0] ?? "";
  const previews =
    mode === "pack"
      ? packResults
          .filter((r) => r.svg)
          .slice(0, 8)
          .map((r) => r.svg!)
      : svg
        ? [svg]
        : [];

  const reset = (o: boolean) => {
    setOpen(o);
    if (o) {
      setTitle(first.slice(0, MAX_TITLE));
      setDone(null);
      publish.reset();
    }
  };

  const error =
    publish.error instanceof ApiError
      ? publish.error.message
      : publish.error
        ? "Couldn't share. Try again."
        : null;

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogTrigger
        disabled={!generationId}
        className={cn(
          "g-press inline-flex items-center justify-center gap-2 border border-g-line-strong bg-transparent font-medium text-g-ink hover:bg-g-hover disabled:cursor-not-allowed disabled:opacity-40",
          compact ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-xs",
          className,
        )}
      >
        <IconGlobe className="size-3.5" />
        Share
      </DialogTrigger>

      <DialogContent className="dark w-[calc(100%-1.5rem)] gap-0 rounded-none border-g-line bg-g-panel p-0 text-g-ink sm:max-w-md [&>button:last-child]:top-4 [&>button:last-child]:right-4">
        <div className="border-b border-g-line p-5 pr-12">
          <DialogTitle className="text-base font-semibold tracking-tight">
            Share to the Library
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-xs leading-5 text-g-ink-2">
            Anyone can see it, like it, comment and remix it. You can remove it
            any time.
          </DialogDescription>
        </div>

        {done ? (
          <div className="g-fade space-y-4 p-5">
            <p className="flex items-center gap-2 text-sm text-g-ink">
              <IconCheck className="size-4 text-g-ok" /> Shared
            </p>
            <Link
              href={`/library?post=${done}`}
              className="g-press inline-flex h-9 items-center bg-g-ink px-4 text-xs font-medium text-g-bg hover:bg-white"
            >
              View in Library
            </Link>
          </div>
        ) : (
          <form
            className="space-y-5 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!generationId) return;
              publish.mutate(
                { generationId, title: title.trim() || undefined },
                { onSuccess: (r) => setDone(r.id) },
              );
            }}
          >
            <div className="flex gap-2 overflow-x-auto" aria-hidden>
              {previews.map((p, i) => (
                <span
                  key={i}
                  className="flex size-12 shrink-0 items-center justify-center border border-g-line bg-g-raised p-2.5 text-g-ink"
                >
                  <SvgPreview svg={p} className="size-full" />
                </span>
              ))}
            </div>

            <label className="block">
              <span className="mb-2 flex justify-between text-xs">
                <span className="text-g-ink-2">Title</span>
                <span className="font-mono tabular-nums text-g-ink-3">
                  {title.length}/{MAX_TITLE}
                </span>
              </span>
              <input
                value={title}
                maxLength={MAX_TITLE}
                onChange={(e) => setTitle(e.target.value)}
                className="h-10 w-full border border-g-line bg-g-raised px-3 text-[13px] text-g-ink hover:border-g-line-strong focus:border-g-line-strong focus:outline-none"
              />
            </label>

            {!session?.user && (
              <p className="text-xs text-g-ink-2">
                <Link
                  href="/sign-in"
                  className="text-g-ink underline underline-offset-4"
                >
                  Sign in
                </Link>{" "}
                to share your work.
              </p>
            )}
            {error && (
              <p role="alert" className="text-xs text-g-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!session?.user || publish.isPending || !title.trim()}
              className="g-press flex h-10 w-full items-center justify-center bg-g-ink text-sm font-medium text-g-bg hover:bg-white disabled:cursor-not-allowed disabled:bg-g-hover disabled:text-g-ink-3"
            >
              {publish.isPending ? "Sharing…" : "Share to Library"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
