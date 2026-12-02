"use client";

import { createContext, useContext } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/lib/authClient";
import { communityApi, ApiError } from "@/lib/community/client";
import type {
  CommentView,
  FeedPage,
  FeedSort,
  PostSummary,
  ReportReason,
} from "@/lib/community/types";

/** Preview/testing seed: when present, hooks read it instead of the network. */
export type CommunitySeed = {
  posts: PostSummary[];
  comments?: Record<string, CommentView[]>;
};
export const CommunitySeedContext = createContext<CommunitySeed | null>(null);

type Feed = InfiniteData<FeedPage, number>;

export function useFeed(p: { sort: FeedSort; q: string; mine: boolean }) {
  const seed = useContext(CommunitySeedContext);
  return useInfiniteQuery<FeedPage, ApiError, Feed, unknown[], number>({
    queryKey: ["community", "feed", p],
    queryFn: ({ pageParam }) => communityApi.feed({ ...p, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last) => last.nextOffset ?? undefined,
    retry: false,
    staleTime: 15_000,
    enabled: !seed,
    ...(seed
      ? {
          initialData: {
            pages: [{ posts: seed.posts, nextOffset: null }],
            pageParams: [0],
          },
        }
      : {}),
  });
}

export function useComments(postId: string | null) {
  const seed = useContext(CommunitySeedContext);
  return useQuery({
    queryKey: ["community", "comments", postId],
    queryFn: async () => (await communityApi.comments(postId!)).comments,
    enabled: !!postId && !seed,
    retry: false,
    ...(seed ? { initialData: seed.comments?.[postId ?? ""] ?? [] } : {}),
  });
}

/** Apply a change to a post everywhere it is cached (feed pages and detail). */
function patchPost(
  qc: QueryClient,
  id: string,
  fn: (p: PostSummary) => PostSummary,
) {
  qc.setQueriesData<Feed>({ queryKey: ["community", "feed"] }, (old) =>
    old
      ? {
          ...old,
          pages: old.pages.map((pg) => ({
            ...pg,
            posts: pg.posts.map((p) => (p.id === id ? fn(p) : p)),
          })),
        }
      : old,
  );
  qc.setQueryData<PostSummary>(["community", "post", id], (old) =>
    old ? fn(old) : old,
  );
}

function useRequireSession() {
  const { data } = useSession();
  return (action: string) => {
    if (data?.user) return true;
    toast.error(`Sign in to ${action}.`);
    return false;
  };
}

export function useToggleLike() {
  const qc = useQueryClient();
  const need = useRequireSession();
  return useMutation({
    mutationFn: (post: PostSummary) => communityApi.like(post.id),
    onMutate: (post) => {
      if (!need("like")) throw new Error("signed-out");
      patchPost(qc, post.id, (p) => ({
        ...p,
        likedByMe: !p.likedByMe,
        likes: Math.max(0, p.likes + (p.likedByMe ? -1 : 1)),
      }));
    },
    onSuccess: (res, post) =>
      patchPost(qc, post.id, (p) => ({
        ...p,
        likedByMe: res.liked,
        likes: res.likes,
      })),
    onError: (e, post) => {
      if ((e as Error).message === "signed-out") return;
      patchPost(qc, post.id, (p) => ({
        ...p,
        likedByMe: post.likedByMe,
        likes: post.likes,
      }));
      toast.error(
        e instanceof ApiError ? e.message : "Couldn't update your like.",
      );
    },
  });
}

export function useAddComment(postId: string) {
  const qc = useQueryClient();
  const need = useRequireSession();
  return useMutation({
    mutationFn: async (body: string) => {
      if (!need("comment")) throw new Error("signed-out");
      return (await communityApi.addComment(postId, body)).comments;
    },
    onSuccess: (comments) => {
      qc.setQueryData(["community", "comments", postId], comments);
      patchPost(qc, postId, (p) => ({ ...p, comments: comments.length }));
    },
    onError: (e) => {
      if ((e as Error).message !== "signed-out")
        toast.error(
          e instanceof ApiError ? e.message : "Couldn't post comment.",
        );
    },
  });
}

export function useDeleteComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communityApi.deleteComment(id),
    onSuccess: (_r, id) => {
      let count = 0;
      qc.setQueryData<CommentView[]>(
        ["community", "comments", postId],
        (old) => {
          const next = (old ?? []).filter((c) => c.id !== id);
          count = next.length;
          return next;
        },
      );
      patchPost(qc, postId, (p) => ({ ...p, comments: count }));
    },
    onError: () => toast.error("Couldn't delete that comment."),
  });
}

export function useUnpublish() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => communityApi.unpublish(id),
    onSuccess: () => {
      toast.success("Removed from the Library");
      void qc.invalidateQueries({ queryKey: ["community", "feed"] });
    },
    onError: () => toast.error("Couldn't remove that post."),
  });
}

export function useReport() {
  const need = useRequireSession();
  return useMutation({
    mutationFn: async (v: { id: string; reason: ReportReason }) => {
      if (!need("report")) throw new Error("signed-out");
      return communityApi.report(v.id, v.reason);
    },
    onSuccess: () => toast.success("Thanks. We'll review it."),
    onError: (e) => {
      if ((e as Error).message !== "signed-out")
        toast.error(
          e instanceof ApiError ? e.message : "Couldn't send your report.",
        );
    },
  });
}

export function usePublish() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { generationId: string; title?: string }) =>
      communityApi.publish(v.generationId, v.title),
    onSuccess: () =>
      void qc.invalidateQueries({ queryKey: ["community", "feed"] }),
  });
}
