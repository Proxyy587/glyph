"use client";

import { IconComment } from "@/components/icons";
import { SvgPreview } from "@/components/generator/svg-preview";
import { LikeButton } from "@/components/community/like-button";
import { UserMark } from "@/components/community/user-mark";
import { compact, timeAgo } from "@/lib/community/time";
import type { PostSummary } from "@/lib/community/types";

function Cover({ post }: { post: PostSummary }) {
  if (post.kind === "icon" || post.items.length === 1) {
    return (
      <SvgPreview
        svg={post.items[0].svg}
        label={post.title}
        className="size-full max-h-24 max-w-24"
      />
    );
  }
  const shown = post.items.slice(0, 4);
  const extra = post.items.length - shown.length;
  return (
    <div className="relative grid size-full max-h-36 max-w-36 grid-cols-2 gap-5">
      {shown.map((it, i) => (
        <SvgPreview
          key={i}
          svg={it.svg}
          label={it.prompt}
          className="size-full"
        />
      ))}
      {extra > 0 && (
        <span className="absolute -right-3 -bottom-3 border border-g-line-strong bg-g-bg px-1.5 py-0.5 font-mono text-[10px] text-g-ink-2">
          +{extra}
        </span>
      )}
    </div>
  );
}

export function PostCard({
  post,
  index,
  onOpen,
  onLike,
}: {
  post: PostSummary;
  index: number;
  onOpen: () => void;
  onLike: () => void;
}) {
  return (
    <article
      style={{ "--i": Math.min(index, 12) } as React.CSSProperties}
      className="g-rise group flex flex-col border border-g-line bg-g-raised transition-colors duration-[var(--g-dur-fast)] hover:border-g-line-strong"
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${post.title}`}
        className="g-press relative flex aspect-square items-center justify-center p-9 text-g-ink hover:bg-g-hover"
      >
        <span className="absolute top-2.5 left-2.5 border border-g-line px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.16em] text-g-ink-3">
          {post.kind === "set" ? `Set · ${post.items.length}` : "Icon"}
        </span>
        <Cover post={post} />
      </button>

      <div className="flex flex-col gap-2.5 border-t border-g-line p-3">
        <button type="button" onClick={onOpen} className="min-w-0 text-left">
          <h3 className="truncate text-[13px] font-medium text-g-ink">
            {post.title}
          </h3>
        </button>
        <div className="flex items-center justify-between gap-2">
          <p className="flex min-w-0 items-center gap-2 text-[11px] text-g-ink-2">
            <UserMark author={post.author} size={20} />
            <span className="truncate">{post.author.name}</span>
            <span className="shrink-0 text-g-ink-3">
              · {timeAgo(post.createdAt)}
            </span>
          </p>
          <div className="flex shrink-0 items-center gap-3">
            <LikeButton
              liked={post.likedByMe}
              count={post.likes}
              onToggle={onLike}
            />
            <button
              type="button"
              onClick={onOpen}
              aria-label={`${post.comments} comments`}
              className="g-press inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-g-ink-3 hover:text-g-ink"
            >
              <IconComment className="size-4" />
              {compact(post.comments)}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
