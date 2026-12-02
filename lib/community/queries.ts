import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import db from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import {
  communityComment,
  communityLike,
  communityPost,
  communityReport,
} from "@/lib/db/community-schema";
import {
  HIDE_AFTER_REPORTS,
  type CommentView,
  type FeedSort,
  type PostSummary,
} from "./types";

const PAGE = 24;

/** Postgres undefined_table / undefined_column, possibly wrapped by Drizzle. */
export function isMissingSchemaError(error: unknown): boolean {
  for (let e = error, depth = 0; e && depth < 4; depth++) {
    const code = (e as { code?: unknown }).code;
    if (code === "42703" || code === "42P01") return true;
    e = (e as { cause?: unknown }).cause;
  }
  return false;
}

const likeCount = sql<number>`(select count(*)::int from ${communityLike} where ${communityLike.postId} = ${communityPost.id})`;
const commentCount = sql<number>`(select count(*)::int from ${communityComment} where ${communityComment.postId} = ${communityPost.id})`;

function likedBy(viewerId: string | null) {
  if (!viewerId) return sql<boolean>`false`;
  return sql<boolean>`exists(select 1 from ${communityLike} where ${communityLike.postId} = ${communityPost.id} and ${communityLike.userId} = ${viewerId})`;
}

/** Not hidden by community reports (the author still sees their own post). */
function visibleTo(viewerId: string | null) {
  const reports = sql`(select count(*)::int from ${communityReport} where ${communityReport.postId} = ${communityPost.id})`;
  return viewerId
    ? sql`(${reports} < ${HIDE_AFTER_REPORTS} or ${communityPost.userId} = ${viewerId})`
    : sql`(${reports} < ${HIDE_AFTER_REPORTS})`;
}

/** Engagement with time decay, so new good work can surface. */
const trendingScore = sql`((${likeCount} + 2 * ${commentCount} + 1)::float / power(extract(epoch from (now() - ${communityPost.createdAt})) / 3600 + 2, 1.4))`;

function select(viewerId: string | null) {
  return {
    id: communityPost.id,
    title: communityPost.title,
    prompt: communityPost.prompt,
    kind: communityPost.kind,
    style: communityPost.style,
    items: communityPost.items,
    createdAt: communityPost.createdAt,
    authorId: user.id,
    authorName: user.name,
    authorImage: user.image,
    likes: likeCount,
    comments: commentCount,
    likedByMe: likedBy(viewerId),
  };
}

type Row = Awaited<ReturnType<typeof fetchRows>>[number];

function toSummary(r: Row): PostSummary {
  return {
    id: r.id,
    title: r.title,
    prompt: r.prompt,
    kind: r.kind,
    style: r.style,
    items: r.items,
    createdAt: r.createdAt.toISOString(),
    author: { id: r.authorId, name: r.authorName, image: r.authorImage },
    likes: r.likes,
    comments: r.comments,
    likedByMe: Boolean(r.likedByMe),
  };
}

async function fetchRows(
  viewerId: string | null,
  opts: {
    where?: ReturnType<typeof and>;
    sort: FeedSort;
    offset: number;
    limit: number;
  },
) {
  return db
    .select(select(viewerId))
    .from(communityPost)
    .innerJoin(user, eq(user.id, communityPost.userId))
    .where(opts.where)
    .orderBy(
      opts.sort === "trending"
        ? desc(trendingScore)
        : desc(communityPost.createdAt),
      desc(communityPost.createdAt),
    )
    .limit(opts.limit)
    .offset(opts.offset);
}

export async function listPosts(opts: {
  viewerId: string | null;
  sort: FeedSort;
  q?: string;
  mine?: boolean;
  offset?: number;
}) {
  const conds: SQL[] = [visibleTo(opts.viewerId)];
  if (opts.mine && opts.viewerId)
    conds.push(eq(communityPost.userId, opts.viewerId));
  if (opts.q?.trim()) {
    const like = `%${opts.q.trim().replace(/[%_]/g, "")}%`;
    conds.push(
      or(ilike(communityPost.title, like), ilike(communityPost.prompt, like))!,
    );
  }
  const offset = opts.offset ?? 0;
  const rows = await fetchRows(opts.viewerId, {
    where: and(...conds),
    sort: opts.sort,
    offset,
    limit: PAGE + 1,
  });
  return {
    posts: rows.slice(0, PAGE).map(toSummary),
    nextOffset: rows.length > PAGE ? offset + PAGE : null,
  };
}

export async function getPost(id: string, viewerId: string | null) {
  const rows = await fetchRows(viewerId, {
    where: and(eq(communityPost.id, id), visibleTo(viewerId)),
    sort: "new",
    offset: 0,
    limit: 1,
  });
  return rows[0] ? toSummary(rows[0]) : null;
}

export async function listComments(
  postId: string,
  viewerId: string | null,
): Promise<CommentView[]> {
  const rows = await db
    .select({
      id: communityComment.id,
      body: communityComment.body,
      createdAt: communityComment.createdAt,
      userId: user.id,
      name: user.name,
      image: user.image,
    })
    .from(communityComment)
    .innerJoin(user, eq(user.id, communityComment.userId))
    .where(eq(communityComment.postId, postId))
    .orderBy(communityComment.createdAt)
    .limit(200);
  return rows.map((r) => ({
    id: r.id,
    body: r.body,
    createdAt: r.createdAt.toISOString(),
    author: { id: r.userId, name: r.name, image: r.image },
    mine: r.userId === viewerId,
  }));
}
