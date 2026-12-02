import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, gte, sql } from "drizzle-orm";
import db from "@/lib/db";
import { communityComment } from "@/lib/db/community-schema";
import { listComments } from "@/lib/community/queries";
import {
  crossSiteBlocked,
  failure,
  unauthorized,
  viewerId,
} from "@/lib/community/server";
import { MAX_COMMENT } from "@/lib/community/types";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };
const idSchema = z.string().uuid();

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  try {
    return NextResponse.json({
      comments: await listComments(id, await viewerId()),
    });
  } catch (e) {
    return failure("community.comments", e);
  }
}

const bodySchema = z.object({
  body: z.string().trim().min(1).max(MAX_COMMENT),
});

export async function POST(request: Request, { params }: Ctx) {
  const blocked = crossSiteBlocked(request);
  if (blocked) return blocked;
  const me = await viewerId();
  if (!me) return unauthorized();
  const { id } = await params;
  if (!idSchema.safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: `Write 1–${MAX_COMMENT} characters.` },
      { status: 400 },
    );
  }

  try {
    // Light abuse guard: 10 comments per minute per user.
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(communityComment)
      .where(
        and(
          eq(communityComment.userId, me),
          gte(communityComment.createdAt, new Date(Date.now() - 60_000)),
        ),
      );
    if (n >= 10)
      return NextResponse.json(
        { error: "Slow down a little." },
        { status: 429 },
      );

    await db
      .insert(communityComment)
      .values({ postId: id, userId: me, body: parsed.data.body });
    return NextResponse.json(
      { comments: await listComments(id, me) },
      { status: 201 },
    );
  } catch (e) {
    return failure("community.comment", e);
  }
}
