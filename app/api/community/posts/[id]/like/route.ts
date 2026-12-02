import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import db from "@/lib/db";
import { communityLike } from "@/lib/db/community-schema";
import {
  crossSiteBlocked,
  failure,
  unauthorized,
  viewerId,
} from "@/lib/community/server";

type Ctx = { params: Promise<{ id: string }> };

/** Toggle: a second call removes the like. */
export async function POST(_req: Request, { params }: Ctx) {
  const blocked = crossSiteBlocked(_req);
  if (blocked) return blocked;
  const me = await viewerId();
  if (!me) return unauthorized();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });

  try {
    const removed = await db
      .delete(communityLike)
      .where(and(eq(communityLike.postId, id), eq(communityLike.userId, me)))
      .returning({ postId: communityLike.postId });

    if (removed.length === 0) {
      await db
        .insert(communityLike)
        .values({ postId: id, userId: me })
        .onConflictDoNothing();
    }
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(communityLike)
      .where(eq(communityLike.postId, id));
    return NextResponse.json({ liked: removed.length === 0, likes: n });
  } catch (e) {
    return failure("community.like", e);
  }
}
