"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  IconAlert,
  IconClock,
  IconFlame,
  IconSearch,
  IconUser,
  IconClose,
} from "@/components/icons";
import { Segmented } from "@/components/ui/segmented";
import { PostCard } from "@/components/community/post-card";
import { PostDialog } from "@/components/community/post-dialog";
import {
  CommunitySeedContext,
  useFeed,
  useToggleLike,
  type CommunitySeed,
} from "@/components/community/use-community";
import { communityApi } from "@/lib/community/client";
import { useSession } from "@/lib/authClient";
import type { PostSummary } from "@/lib/community/types";
import { toast } from "sonner";

type View = "trending" | "new" | "mine";

function Skeleton() {
  return (
    <div
      aria-hidden
      className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="border border-g-line bg-g-raised">
          <div className="aspect-square" />
          <div className="space-y-2.5 border-t border-g-line p-3">
            <div className="h-3 w-2/3 bg-g-hover" />
            <div className="h-3 w-1/2 bg-g-hover" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Message({
  title,
  body,
  action,
}: {
  title: string;
  body: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="g-fade mx-auto max-w-md border border-dashed border-g-line-strong px-6 py-12 text-center">
      <h2 className="text-sm font-medium text-g-ink">{title}</h2>
      <p className="mt-2 text-xs leading-5 text-g-ink-2">{body}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

function FeedBody({ seed }: { seed?: CommunitySeed }) {
  const { data: session } = useSession();
  const [view, setView] = useState<View>("trending");
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const params = useSearchParams();
  const [openId, setOpenId] = useState<string | null>(params.get("post"));
  const like = useToggleLike();

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(q.trim()), 250);
    return () => window.clearTimeout(t);
  }, [q]);

  const feed = useFeed({
    sort: view === "trending" ? "trending" : "new",
    q: debounced,
    mine: view === "mine",
  });
  const posts = useMemo(
    () => feed.data?.pages.flatMap((p) => p.posts) ?? [],
    [feed.data],
  );
  const needsSetup =
    feed.data?.pages[0]?.needsSetup ||
    (feed.error as { needsSetup?: boolean } | null)?.needsSetup;

  const fromFeed = posts.find((p) => p.id === openId) ?? null;
  const detail = useQuery({
    queryKey: ["community", "post", openId],
    queryFn: async () => (await communityApi.post(openId!)).post,
    enabled: !!openId && !fromFeed && !seed,
    retry: false,
  });
  const openPost: PostSummary | null = fromFeed ?? detail.data ?? null;

  const open = (id: string | null) => {
    setOpenId(id);
    window.history.replaceState(
      null,
      "",
      id ? `/library?post=${id}` : "/library",
    );
  };

  return (
    <>
      <div className="sticky top-0 z-10 border-b border-g-line bg-g-bg">
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Segmented<View>
            label="Sort"
            value={view}
            onChange={(v) => {
              if (v === "mine" && !session?.user) {
                toast.error("Sign in to see your shared work.");
                return;
              }
              setView(v);
            }}
            options={[
              {
                value: "trending",
                label: (
                  <>
                    <IconFlame className="size-3.5" /> Trending
                  </>
                ),
              },
              {
                value: "new",
                label: (
                  <>
                    <IconClock className="size-3.5" /> New
                  </>
                ),
              },
              {
                value: "mine",
                label: (
                  <>
                    <IconUser className="size-3.5" /> Mine
                  </>
                ),
              },
            ]}
          />
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Search the Library</span>
            <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-g-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search titles and prompts"
              className="h-9 w-full border border-g-line bg-g-raised pr-9 pl-9 text-[13px] text-g-ink placeholder:text-g-ink-3 hover:border-g-line-strong focus:border-g-line-strong focus:outline-none"
            />
            {q && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQ("")}
                className="g-press absolute top-1/2 right-2 -translate-y-1/2 p-1 text-g-ink-3 hover:text-g-ink"
              >
                <IconClose className="size-3.5" />
              </button>
            )}
          </label>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6">
        {feed.isPending ? (
          <Skeleton />
        ) : needsSetup ? (
          <Message
            title="The Library isn't set up yet"
            body={
              <>
                Create the community tables once with{" "}
                <code className="font-mono text-g-ink">npm run db:push</code>,
                then reload.
              </>
            }
          />
        ) : feed.isError ? (
          <Message
            title="Couldn't load the Library"
            body="Check your connection and try again."
            action={
              <button
                type="button"
                onClick={() => feed.refetch()}
                className="g-press inline-flex h-9 items-center gap-2 border border-g-line-strong px-4 text-xs font-medium text-g-ink hover:bg-g-hover"
              >
                <IconAlert className="size-3.5" /> Try again
              </button>
            }
          />
        ) : posts.length === 0 ? (
          <Message
            title={
              debounced
                ? `Nothing matches “${debounced}”`
                : view === "mine"
                  ? "You haven't shared anything yet"
                  : "Nothing shared yet"
            }
            body={
              debounced
                ? "Try a shorter search."
                : "Make an icon or a set, then use Share on the result. It shows up here for everyone."
            }
            action={
              !debounced && (
                <Link
                  href="/"
                  className="g-press inline-flex h-9 items-center bg-g-ink px-4 text-xs font-medium text-g-bg hover:bg-white"
                >
                  Start creating
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {posts.map((p, i) => (
                <PostCard
                  key={p.id}
                  post={p}
                  index={i}
                  onOpen={() => open(p.id)}
                  onLike={() => like.mutate(p)}
                />
              ))}
            </div>
            {feed.hasNextPage && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => feed.fetchNextPage()}
                  disabled={feed.isFetchingNextPage}
                  className="g-press inline-flex h-9 items-center border border-g-line-strong px-5 text-xs font-medium text-g-ink hover:bg-g-hover disabled:opacity-50"
                >
                  {feed.isFetchingNextPage ? "Loading…" : "Load more"}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <PostDialog post={openPost} onClose={() => open(null)} />
    </>
  );
}

export function CommunityFeed({ seed }: { seed?: CommunitySeed }) {
  return (
    <CommunitySeedContext.Provider value={seed ?? null}>
      <FeedBody seed={seed} />
    </CommunitySeedContext.Provider>
  );
}
