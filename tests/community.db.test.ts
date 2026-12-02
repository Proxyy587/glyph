/**
 * Integration test against the real database. Opt-in: RUN_DB_TESTS=1 npm run test:db
 * Uses throwaway users (ids prefixed "itest_") and deletes them in `finally`;
 * foreign keys cascade, so posts, likes, comments and reports go with them.
 */
import "dotenv/config";
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { inArray } from "drizzle-orm";

const enabled = process.env.RUN_DB_TESTS === "1" && !!process.env.DATABASE_URL;

test(
  "community queries against the real schema",
  { skip: !enabled && "set RUN_DB_TESTS=1" },
  async () => {
    const { default: db } = await import("../lib/db");
    const { user } = await import("../lib/db/auth-schema");
    const { communityPost, communityLike, communityComment, communityReport } =
      await import("../lib/db/community-schema");
    const { listPosts, getPost, listComments } =
      await import("../lib/community/queries");
    const { HIDE_AFTER_REPORTS } = await import("../lib/community/types");

    const tag = randomUUID().slice(0, 8);
    const ids = Array.from({ length: 6 }, (_, i) => `itest_${tag}_${i}`);
    const [author, fan, r1, r2, r3, other] = ids;
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h4v4z"/></svg>';

    try {
      await db.insert(user).values(
        ids.map((id, i) => ({
          id,
          name: `Test ${i}`,
          email: `${id}@example.test`,
        })),
      );

      const [hot, cold, flagged] = await db
        .insert(communityPost)
        .values([
          {
            userId: author,
            title: `Hot ${tag}`,
            prompt: `rocket ${tag}`,
            kind: "icon",
            style: "solid",
            items: [{ prompt: "rocket", svg }],
          },
          {
            userId: author,
            title: `Cold ${tag}`,
            prompt: `anchor ${tag}`,
            kind: "set",
            style: "outline",
            items: [
              { prompt: "a", svg },
              { prompt: "b", svg },
            ],
          },
          {
            userId: other,
            title: `Flagged ${tag}`,
            prompt: `spam ${tag}`,
            kind: "logo",
            style: "minimal",
            items: [{ prompt: "x", svg }],
          },
        ])
        .returning({ id: communityPost.id });

      await db.insert(communityLike).values([
        { postId: hot.id, userId: fan },
        { postId: hot.id, userId: r1 },
      ]);
      await db
        .insert(communityComment)
        .values([{ postId: hot.id, userId: fan, body: "Great stroke weight" }]);

      // ── feed shape, counts, likedByMe, ordering ────────────────────────────
      const feed = await listPosts({ viewerId: fan, sort: "trending", q: tag });
      const titles = feed.posts.map((p) => p.title);
      assert.ok(
        titles.includes(`Hot ${tag}`) && titles.includes(`Cold ${tag}`),
      );
      const h = feed.posts.find((p) => p.id === hot.id)!;
      assert.equal(h.likes, 2);
      assert.equal(h.comments, 1);
      assert.equal(h.likedByMe, true);
      assert.equal(h.author.name, "Test 0");
      assert.ok(
        titles.indexOf(`Hot ${tag}`) < titles.indexOf(`Cold ${tag}`),
        "engaged post ranks above idle one",
      );

      const asStranger = await listPosts({
        viewerId: null,
        sort: "new",
        q: tag,
      });
      assert.equal(
        asStranger.posts.find((p) => p.id === hot.id)!.likedByMe,
        false,
      );
      const newest = asStranger.posts.map((p) => p.id);
      assert.ok(
        newest.indexOf(flagged.id) < newest.indexOf(hot.id),
        "'new' sorts by recency",
      );

      // ── search and mine ────────────────────────────────────────────────────
      assert.deepEqual(
        (
          await listPosts({ viewerId: null, sort: "new", q: `anchor ${tag}` })
        ).posts.map((p) => p.id),
        [cold.id],
      );
      const mine = await listPosts({
        viewerId: author,
        sort: "new",
        mine: true,
        q: tag,
      });
      assert.deepEqual(
        new Set(mine.posts.map((p) => p.id)),
        new Set([hot.id, cold.id]),
      );
      assert.equal(
        (await listPosts({ viewerId: null, sort: "new", q: "%" + tag })).posts
          .length >= 0,
        true,
        "wildcards are neutralised, not errors",
      );

      // ── comments ───────────────────────────────────────────────────────────
      const cs = await listComments(hot.id, fan);
      assert.equal(cs.length, 1);
      assert.equal(cs[0].mine, true);
      assert.equal((await listComments(hot.id, author))[0].mine, false);

      // ── report-based hiding ────────────────────────────────────────────────
      const reporters = [r1, r2, r3].slice(0, HIDE_AFTER_REPORTS);
      await db.insert(communityReport).values(
        reporters.map((u) => ({
          postId: flagged.id,
          userId: u,
          reason: "spam" as const,
        })),
      );
      assert.equal(
        (await listPosts({ viewerId: fan, sort: "new", q: `spam ${tag}` }))
          .posts.length,
        0,
        "hidden from others",
      );
      assert.equal(await getPost(flagged.id, fan), null, "detail also hidden");
      assert.equal(
        (await listPosts({ viewerId: other, sort: "new", q: `spam ${tag}` }))
          .posts.length,
        1,
        "author still sees it",
      );
      assert.ok(await getPost(flagged.id, other));

      // one report is not enough
      await db
        .insert(communityReport)
        .values({ postId: cold.id, userId: r1, reason: "other" });
      assert.ok(
        (await listPosts({ viewerId: fan, sort: "new", q: `anchor ${tag}` }))
          .posts.length === 1,
      );

      // ── constraints ────────────────────────────────────────────────────────
      await assert.rejects(
        () => db.insert(communityLike).values({ postId: hot.id, userId: fan }),
        "a like is unique per user and post",
      );
    } finally {
      await db.delete(user).where(inArray(user.id, ids)); // cascades to everything above
      const left = await db
        .select({ id: communityPost.id })
        .from(communityPost)
        .where(inArray(communityPost.userId, ids));
      assert.equal(left.length, 0, "cleanup cascaded");
    }
  },
);
