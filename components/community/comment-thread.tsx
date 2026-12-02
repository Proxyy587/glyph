"use client";

import { useState } from "react";
import Link from "next/link";
import { IconSend, IconTrash } from "@/components/icons";
import { UserMark } from "@/components/community/user-mark";
import {
  useAddComment,
  useComments,
  useDeleteComment,
} from "@/components/community/use-community";
import { useSession } from "@/lib/authClient";
import { timeAgo } from "@/lib/community/time";
import { MAX_COMMENT } from "@/lib/community/types";
import { cn } from "@/lib/utils";

export function CommentThread({ postId }: { postId: string }) {
  const { data: session } = useSession();
  const { data: comments, isPending, isError } = useComments(postId);
  const add = useAddComment(postId);
  const del = useDeleteComment(postId);
  const [text, setText] = useState("");

  const submit = () => {
    const body = text.trim();
    if (!body || add.isPending) return;
    add.mutate(body, { onSuccess: () => setText("") });
  };

  return (
    <div className="flex flex-1 flex-col md:min-h-0">
      <ul
        className="flex-1 space-y-4 px-5 py-4 md:min-h-0 md:overflow-y-auto"
        aria-label="Comments"
      >
        {isPending && (
          <li className="text-xs text-g-ink-3">Loading comments…</li>
        )}
        {isError && (
          <li className="text-xs text-g-danger">
            Couldn&apos;t load comments.
          </li>
        )}
        {comments?.length === 0 && (
          <li className="py-6 text-center">
            <p className="text-sm text-g-ink">No comments yet</p>
            <p className="mt-1 text-xs text-g-ink-3">
              Say what you like about it, or how you would use it.
            </p>
          </li>
        )}
        {comments?.map((c) => (
          <li key={c.id} className="g-fade group flex gap-3">
            <UserMark author={c.author} size={28} />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-2 text-xs">
                <span className="font-medium text-g-ink">{c.author.name}</span>
                <span className="text-g-ink-3">{timeAgo(c.createdAt)}</span>
                {c.mine && (
                  <button
                    type="button"
                    aria-label="Delete comment"
                    onClick={() => del.mutate(c.id)}
                    className="g-hover-only g-press ml-auto text-g-ink-3 opacity-0 hover:text-g-danger focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <IconTrash className="size-3.5" />
                  </button>
                )}
              </p>
              <p className="mt-1 text-[13px] leading-5 break-words whitespace-pre-wrap text-g-ink-2">
                {c.body}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="shrink-0 border-t border-g-line p-4">
        {session?.user ? (
          <div className="flex items-end gap-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={1}
              maxLength={MAX_COMMENT}
              placeholder="Add a comment"
              aria-label="Add a comment"
              className="max-h-28 min-h-9 flex-1 resize-none border border-g-line bg-g-raised px-3 py-2 text-[13px] leading-5 text-g-ink placeholder:text-g-ink-3 hover:border-g-line-strong focus:border-g-line-strong focus:outline-none"
            />
            <button
              type="button"
              onClick={submit}
              disabled={!text.trim() || add.isPending}
              aria-label="Post comment"
              className={cn(
                "g-press flex size-9 shrink-0 items-center justify-center bg-g-ink text-g-bg hover:bg-white",
                "disabled:cursor-not-allowed disabled:bg-g-hover disabled:text-g-ink-3",
              )}
            >
              <IconSend className="size-4" />
            </button>
          </div>
        ) : (
          <p className="text-xs text-g-ink-3">
            <Link
              href="/sign-in"
              className="text-g-ink underline underline-offset-4"
            >
              Sign in
            </Link>{" "}
            to like and comment.
          </p>
        )}
      </div>
    </div>
  );
}
