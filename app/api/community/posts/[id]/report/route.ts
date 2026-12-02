import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, gte, sql } from "drizzle-orm";
import db from "@/lib/db";
import { communityPost, communityReport } from "@/lib/db/community-schema";
import {
  crossSiteBlocked,
  failure,
  unauthorized,
  viewerId,
} from "@/lib/community/server";
import { REPORT_REASONS } from "@/lib/community/types";

type Ctx = { params: Promise<{ id: string }> };
const bodySchema = z.object({
  reason: z.enum(REPORT_REASONS.map((r) => r.id) as [string, ...string[]]),
});

export async function POST(request: Request, { params }: Ctx) {
  const blocked = crossSiteBlocked(request);
  if (blocked) return blocked;
  const me = await viewerId();
  if (!me) return unauthorized();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Pick a reason." }, { status: 400 });

  try {
    const [post] = await db
      .select({ userId: communityPost.userId })
      .from(communityPost)
      .where(eq(communityPost.id, id))
      .limit(1);
    if (!post)
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    if (post.userId === me)
      return NextResponse.json(
        { error: "You can't report your own post." },
        { status: 400 },
      );

    // Abuse guard: 20 reports a day per user.
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(communityReport)
      .where(
        and(
          eq(communityReport.userId, me),
          gte(communityReport.createdAt, new Date(Date.now() - 86_400_000)),
        ),
      );
    if (n >= 20)
      return NextResponse.json(
        { error: "Report limit reached for today." },
        { status: 429 },
      );

    await db
      .insert(communityReport)
      .values({
        postId: id,
        userId: me,
        reason: parsed.data.reason as
          | "spam"
          | "inappropriate"
          | "copyright"
          | "other",
      })
      .onConflictDoNothing();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failure("community.report", e);
  }
}
