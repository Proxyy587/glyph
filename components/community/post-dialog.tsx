"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  IconArrowUpRight,
  IconBraces,
  IconCheck,
  IconComment,
  IconCopy,
  IconDownload,
  IconRemix,
  IconTrash,
  IconFlag,
} from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SvgPreview } from "@/components/generator/svg-preview";
import { CommentThread } from "@/components/community/comment-thread";
import { LikeButton } from "@/components/community/like-button";
import { UserMark } from "@/components/community/user-mark";
import {
  useToggleLike,
  useUnpublish,
  useReport,
} from "@/components/community/use-community";
import { useSession } from "@/lib/authClient";
import {
  copyToClipboard,
  downloadSvgFile,
  fileNameFor,
} from "@/lib/icon-export";
import { svgToReactComponent } from "@/lib/export/react";
import { timeAgo } from "@/lib/community/time";
import { REPORT_REASONS, type PostSummary } from "@/lib/community/types";
import { cn } from "@/lib/utils";

const act =
  "g-press inline-flex h-9 items-center gap-2 border border-g-line-strong px-3.5 text-xs font-medium text-g-ink hover:bg-g-hover";

function remixHref(p: PostSummary) {
  const q = new URLSearchParams({
    remix: "1",
    mode: p.kind === "set" ? "pack" : "single",
    style: p.style,
    prompt:
      p.kind === "set"
        ? p.items.map((i) => i.prompt).join("\n")
        : p.items[0].prompt,
  });
  return `/?${q}`;
}

function Body({ post, onClose }: { post: PostSummary; onClose: () => void }) {
  const { data: session } = useSession();
  const like = useToggleLike();
  const unpublish = useUnpublish();
  const report = useReport();
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState<"svg" | "react" | null>(null);
  const item = post.items[Math.min(active, post.items.length - 1)];
  const mine = session?.user?.id === post.author.id;

  const flash = (k: "svg" | "react") => {
    setCopied(k);
    window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:overflow-hidden">
      {/* Preview */}
      <div className="flex min-h-[260px] min-w-0 shrink-0 flex-col border-b border-g-line md:shrink md:border-r md:border-b-0">
        <div className="flex flex-1 items-center justify-center bg-g-raised p-10 text-g-ink">
          <div
            key={active}
            className="g-fade size-[min(60%,280px)] min-h-40 min-w-40"
          >
            <SvgPreview
              svg={item.svg}
              label={item.prompt}
              className="size-full"
            />
          </div>
        </div>

        {post.items.length > 1 && (
          <div
            role="radiogroup"
            aria-label="Icons in this set"
            className="grid max-h-40 shrink-0 grid-cols-6 gap-1.5 overflow-y-auto border-t border-g-line p-3 sm:grid-cols-8"
          >
            {post.items.map((it, i) => (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={i === active}
                aria-label={it.prompt}
                title={it.prompt}
                onClick={() => setActive(i)}
                className={cn(
                  "g-press aspect-square border p-2 text-g-ink",
                  i === active
                    ? "border-g-ink bg-g-hover"
                    : "border-transparent bg-g-raised text-g-ink-2 hover:text-g-ink",
                )}
              >
                <SvgPreview svg={it.svg} className="size-full" />
              </button>
            ))}
          </div>
        )}

        <div className="flex shrink-0 flex-wrap gap-2 border-t border-g-line p-3">
          <button
            type="button"
            className={act}
            onClick={async () => {
              if (await copyToClipboard(item.svg)) flash("svg");
            }}
          >
            {copied === "svg" ? (
              <IconCheck className="size-3.5 text-g-ok" />
            ) : (
              <IconCopy className="size-3.5" />
            )}
            {copied === "svg" ? "Copied" : "Copy SVG"}
          </button>
          <button
            type="button"
            className={act}
            onClick={async () => {
              if (
                await copyToClipboard(
                  svgToReactComponent(item.svg, item.prompt),
                  "React component copied",
                )
              )
                flash("react");
            }}
          >
            {copied === "react" ? (
              <IconCheck className="size-3.5 text-g-ok" />
            ) : (
              <IconBraces className="size-3.5" />
            )}
            React
          </button>
          <button
            type="button"
            className={act}
            onClick={() => downloadSvgFile(item.svg, fileNameFor(item.prompt))}
          >
            <IconDownload className="size-3.5" />
            SVG
          </button>
        </div>
      </div>

      {/* Conversation */}
      <div className="flex min-w-0 shrink-0 flex-col md:min-h-0 md:shrink">
        <div className="shrink-0 space-y-4 border-b border-g-line p-5 pr-12">
          <div>
            <DialogTitle className="truncate text-base font-semibold tracking-tight text-g-ink">
              {post.title}
            </DialogTitle>
            <DialogDescription className="mt-2 flex items-center gap-2 text-xs text-g-ink-2">
              <UserMark author={post.author} size={22} />
              <span className="font-medium text-g-ink">{post.author.name}</span>
              <span className="text-g-ink-3">· {timeAgo(post.createdAt)}</span>
              <span className="border border-g-line px-1.5 py-0.5 text-[9px] uppercase tracking-[0.16em] text-g-ink-3">
                {post.kind === "set" ? `Set · ${post.items.length}` : "Icon"}
              </span>
            </DialogDescription>
          </div>

          <p className="max-h-24 overflow-y-auto border border-g-line bg-g-raised px-3 py-2 font-mono text-[11px] leading-5 whitespace-pre-line text-g-ink-2">
            {post.prompt}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <LikeButton
              size="md"
              liked={post.likedByMe}
              count={post.likes}
              onToggle={() => like.mutate(post)}
            />
            <span className="inline-flex h-9 items-center gap-2 border border-g-line px-3.5 font-mono text-xs tabular-nums text-g-ink-3">
              <IconComment className="size-[18px]" />
              {post.comments}
            </span>
            <Link
              href={remixHref(post)}
              onClick={onClose}
              className={cn(act, "ml-auto")}
            >
              <IconRemix className="size-3.5" />
              Remix
              <IconArrowUpRight className="size-3 text-g-ink-3" />
            </Link>
            {!mine && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Report this post"
                  title="Report"
                  className={cn(
                    act,
                    "px-2.5 hover:text-g-danger data-[state=open]:bg-g-hover",
                  )}
                >
                  <IconFlag className="size-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="text-[11px] text-g-ink-3">
                    Report this post
                  </DropdownMenuLabel>
                  {REPORT_REASONS.map((r) => (
                    <DropdownMenuItem
                      key={r.id}
                      onSelect={() =>
                        report.mutate({ id: post.id, reason: r.id })
                      }
                    >
                      {r.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {mine && (
              <button
                type="button"
                aria-label="Remove from Library"
                title="Remove from Library"
                className={cn(act, "px-2.5 hover:text-g-danger")}
                onClick={() =>
                  unpublish.mutate(post.id, { onSuccess: onClose })
                }
              >
                <IconTrash className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        <CommentThread postId={post.id} />
      </div>
    </div>
  );
}

export function PostDialog({
  post,
  onClose,
}: {
  post: PostSummary | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!post} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="dark flex h-[min(88dvh,720px)] w-[calc(100%-1.5rem)] max-w-none flex-col gap-0 overflow-hidden rounded-none border-g-line bg-g-panel p-0 text-g-ink sm:max-w-5xl [&>button:last-child]:top-4 [&>button:last-child]:right-4">
        {post && <Body key={post.id} post={post} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
