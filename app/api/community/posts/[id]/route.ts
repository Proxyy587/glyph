import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import db from "@/lib/db";
import { communityPost } from "@/lib/db/community-schema";
import { getPost } from "@/lib/community/queries";
import {
  crossSiteBlocked,
  failure,
  unauthorized,
  viewerId,
} from "@/lib/community/server";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };
const idSchema = z.string().uuid();

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!idSchema.safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  try {
    const post = await getPost(id, await viewerId());
    if (!post)
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    return NextResponse.json({ post });
  } catch (e) {
    return failure("community.get", e);
  }
}

/** Authors can unpublish their own post. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const blocked = crossSiteBlocked(_req);
  if (blocked) return blocked;
  const me = await viewerId();
  if (!me) return unauthorized();
  const { id } = await params;
  if (!idSchema.safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  try {
    const rows = await db
      .delete(communityPost)
      .where(and(eq(communityPost.id, id), eq(communityPost.userId, me)))
      .returning({ id: communityPost.id });
    if (rows.length === 0)
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failure("community.delete", e);
  }
}
