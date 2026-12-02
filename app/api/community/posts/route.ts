import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, gte, sql } from "drizzle-orm";
import db from "@/lib/db";
import { svgGeneration } from "@/lib/db/svg-schema";
import { communityPost, type CommunityItem } from "@/lib/db/community-schema";
import {
  getPost,
  isMissingSchemaError,
  listPosts,
} from "@/lib/community/queries";
import {
  crossSiteBlocked,
  failure,
  unauthorized,
  viewerId,
} from "@/lib/community/server";
import { MAX_TITLE } from "@/lib/community/types";
import { isColorSvg } from "@/lib/export/palette";
import { safeSvgOrEmpty } from "@/lib/svg/sanitize";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  sort: z.enum(["trending", "new"]).default("trending"),
  q: z.string().max(80).optional(),
  mine: z.enum(["1", "0"]).optional(),
  offset: z.coerce.number().int().min(0).max(5000).default(0),
});

export async function GET(request: Request) {
  const parsed = querySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid query." }, { status: 400 });
  try {
    const me = await viewerId();
    const { sort, q, mine, offset } = parsed.data;
    const page = await listPosts({
      viewerId: me,
      sort,
      q,
      mine: mine === "1",
      offset,
    });
    return NextResponse.json(page, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    if (isMissingSchemaError(e))
      return NextResponse.json({
        posts: [],
        nextOffset: null,
        needsSetup: true,
      });
    return failure("community.list", e);
  }
}

const publishSchema = z.object({
  generationId: z.string().uuid(),
  title: z.string().trim().max(MAX_TITLE).optional(),
});

const DAILY_PUBLISH_LIMIT = 30;

export async function POST(request: Request) {
  const blocked = crossSiteBlocked(request);
  if (blocked) return blocked;
  const me = await viewerId();
  if (!me) return unauthorized();

  const parsed = publishSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  try {
    const [gen] = await db
      .select()
      .from(svgGeneration)
      .where(
        and(
          eq(svgGeneration.id, parsed.data.generationId),
          eq(svgGeneration.userId, me),
        ),
      )
      .limit(1);
    if (!gen)
      return NextResponse.json(
        { error: "Creation not found." },
        { status: 404 },
      );

    const [existing] = await db
      .select({ id: communityPost.id })
      .from(communityPost)
      .where(eq(communityPost.generationId, gen.id))
      .limit(1);
    if (existing)
      return NextResponse.json({ id: existing.id, alreadyPublished: true });

    const since = new Date(Date.now() - 86_400_000);
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(communityPost)
      .where(
        and(eq(communityPost.userId, me), gte(communityPost.createdAt, since)),
      );
    if (n >= DAILY_PUBLISH_LIMIT) {
      return NextResponse.json(
        { error: "Daily share limit reached. Try again tomorrow." },
        { status: 429 },
      );
    }

    const raw: CommunityItem[] =
      gen.mode === "pack"
        ? (gen.generatedPack ?? [])
            .filter((i) => i.svg)
            .map((i) => ({ prompt: i.prompt, svg: i.svg! }))
        : gen.generatedSvg
          ? [{ prompt: gen.prompt, svg: gen.generatedSvg }]
          : [];
    // Everything that becomes public is re-sanitised, whatever its origin.
    const items = raw
      .map((i) => ({ prompt: i.prompt, svg: safeSvgOrEmpty(i.svg) }))
      .filter((i) => i.svg);
    if (items.length === 0)
      return NextResponse.json(
        { error: "Nothing to share yet." },
        { status: 422 },
      );

    const fallbackTitle = gen.prompt.split("\n")[0].slice(0, MAX_TITLE);
    const [row] = await db
      .insert(communityPost)
      .values({
        userId: me,
        generationId: gen.id,
        title: parsed.data.title || fallbackTitle,
        prompt: gen.prompt,
        kind:
          gen.mode === "pack"
            ? "set"
            : isColorSvg(items[0].svg)
              ? "logo"
              : "icon",
        style: "outline",
        items,
      })
      .returning({ id: communityPost.id });

    return NextResponse.json(
      { id: row.id, post: await getPost(row.id, me) },
      { status: 201 },
    );
  } catch (e) {
    return failure("community.publish", e);
  }
}
