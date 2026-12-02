import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import db from "@/lib/db";
import { communityComment } from "@/lib/db/community-schema";
import {
  crossSiteBlocked,
  failure,
  unauthorized,
  viewerId,
} from "@/lib/community/server";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, { params }: Ctx) {
  const blocked = crossSiteBlocked(_req);
  if (blocked) return blocked;
  const me = await viewerId();
  if (!me) return unauthorized();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  try {
    const rows = await db
      .delete(communityComment)
      .where(and(eq(communityComment.id, id), eq(communityComment.userId, me)))
      .returning({ id: communityComment.id });
    if (rows.length === 0)
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failure("community.comment.delete", e);
  }
}
