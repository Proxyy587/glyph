/* eslint-disable @typescript-eslint/no-explicit-any -- loose JSON from a live server */
/**
 * End-to-end over HTTP against a RUNNING server (dev or `npm start`).
 * Opt-in: RUN_E2E=1 [BASE_URL=http://localhost:3000] npm run test:e2e
 * Creates a throwaway account, exercises sign-up → share → feed → like → comment
 * → report → unpublish, then deletes the account (FKs cascade). Nothing persists.
 */
import "dotenv/config";
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const enabled = process.env.RUN_E2E === "1" && !!process.env.DATABASE_URL;

test(
  "community flow over HTTP with a real session",
  { skip: !enabled && "set RUN_E2E=1" },
  async () => {
    const { default: db } = await import("../lib/db");
    const { user } = await import("../lib/db/auth-schema");
    const { svgGeneration } = await import("../lib/db/svg-schema");

    const origin = new URL(BASE).origin;
    const email = `e2e_${randomUUID().slice(0, 8)}@example.test`;
    let cookie = "";

    const call = async (
      path: string,
      init: RequestInit = {},
      asBrowser = true,
    ) => {
      const res = await fetch(`${BASE}${path}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...(asBrowser ? { Origin: origin } : {}),
          ...(cookie ? { Cookie: cookie } : {}),
          ...init.headers,
        },
      });
      const set = res.headers.getSetCookie?.() ?? [];
      if (set.length) cookie = set.map((c) => c.split(";")[0]).join("; ");
      return {
        res,
        json: (await res.json().catch(() => ({}))) as Record<string, any>,
      };
    };

    try {
      // sign up (auto sign-in) ─────────────────────────────────────────────
      const signup = await call("/api/auth/sign-up/email", {
        method: "POST",
        body: JSON.stringify({
          email,
          password: "e2e-Passw0rd!-" + randomUUID(),
          name: "E2E Tester",
        }),
      });
      assert.equal(signup.res.status, 200, JSON.stringify(signup.json));
      const userId = signup.json.user?.id as string;
      assert.ok(userId && cookie, "got a session cookie");

      // two generations: one clean, one hostile (as if a bad SVG ever reached history)
      const clean =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 12h16"/></svg>';
      const hostile =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" onload="alert(1)"><scr<script></script>ipt>alert(2)</scr<script></script>ipt><a href="javascript:alert(3)"><path d="M0 0h4v4z"/></a><path d="M1 1h2v2z"/></svg>';
      const [g1, g2] = await db
        .insert(svgGeneration)
        .values([
          { userId, prompt: "e2e rocket", mode: "single", generatedSvg: clean },
          {
            userId,
            prompt: "e2e hostile",
            mode: "single",
            generatedSvg: hostile,
          },
        ])
        .returning({ id: svgGeneration.id });

      // publish ───────────────────────────────────────────────────────────
      const pub = await call("/api/community/posts", {
        method: "POST",
        body: JSON.stringify({ generationId: g1.id, title: "E2E Rocket" }),
      });
      assert.equal(pub.res.status, 201, JSON.stringify(pub.json));
      const postId = pub.json.id as string;
      assert.equal(
        (
          await call("/api/community/posts", {
            method: "POST",
            body: JSON.stringify({ generationId: g1.id }),
          })
        ).json.alreadyPublished,
        true,
        "publishing twice is idempotent",
      );

      // hostile content is sanitised at the public boundary
      const pub2 = await call("/api/community/posts", {
        method: "POST",
        body: JSON.stringify({ generationId: g2.id, title: "E2E Hostile" }),
      });
      assert.equal(pub2.res.status, 201);
      const stored = (await call(`/api/community/posts/${pub2.json.id}`)).json
        .post.items[0].svg as string;
      assert.doesNotMatch(
        stored,
        /script|onload|javascript|<a\b/i,
        `stored svg is inert: ${stored}`,
      );
      assert.match(
        stored,
        /<path d="M1 1h2v2z"\/>/,
        "harmless sibling content survives",
      );
      assert.doesNotMatch(
        stored,
        /M0 0h4v4z/,
        "content wrapped in the hostile link is dropped with it",
      );

      // feed ──────────────────────────────────────────────────────────────
      const feed = await call("/api/community/posts?sort=new&q=E2E%20Rocket");
      const card = feed.json.posts.find((p: any) => p.id === postId);
      assert.ok(card, "post appears in the feed");
      assert.equal(card.author.name, "E2E Tester");
      assert.equal(card.likes, 0);
      assert.equal(card.kind, "icon");

      // like toggles ──────────────────────────────────────────────────────
      assert.deepEqual(
        (await call(`/api/community/posts/${postId}/like`, { method: "POST" }))
          .json,
        { liked: true, likes: 1 },
      );
      assert.equal(
        (await call(`/api/community/posts?sort=new&q=E2E%20Rocket`)).json
          .posts[0].likedByMe,
        true,
      );
      assert.deepEqual(
        (await call(`/api/community/posts/${postId}/like`, { method: "POST" }))
          .json,
        { liked: false, likes: 0 },
      );

      // comments ──────────────────────────────────────────────────────────
      const added = await call(`/api/community/posts/${postId}/comments`, {
        method: "POST",
        body: JSON.stringify({ body: "  Lovely stroke weight <b>x</b>  " }),
      });
      assert.equal(added.res.status, 201);
      assert.equal(
        added.json.comments[0].body,
        "Lovely stroke weight <b>x</b>",
        "trimmed, stored as plain text (React escapes on render)",
      );
      assert.equal(added.json.comments[0].mine, true);
      assert.equal(
        (
          await call(`/api/community/posts/${postId}/comments`, {
            method: "POST",
            body: JSON.stringify({ body: "   " }),
          })
        ).res.status,
        400,
      );
      assert.equal(
        (
          await call(`/api/community/posts/${postId}/comments`, {
            method: "POST",
            body: JSON.stringify({ body: "x".repeat(501) }),
          })
        ).res.status,
        400,
      );
      assert.equal(
        (await call(`/api/community/posts/${postId}`)).json.post.comments,
        1,
      );
      assert.equal(
        (
          await call(`/api/community/comments/${added.json.comments[0].id}`, {
            method: "DELETE",
          })
        ).res.status,
        200,
      );

      // protections ───────────────────────────────────────────────────────
      assert.equal(
        (
          await call(`/api/community/posts/${postId}/report`, {
            method: "POST",
            body: JSON.stringify({ reason: "spam" }),
          })
        ).res.status,
        400,
        "can't report own post",
      );
      const forged = await fetch(`${BASE}/api/community/posts/${postId}/like`, {
        method: "POST",
        headers: { Origin: "https://evil.example", Cookie: cookie },
      });
      assert.equal(
        forged.status,
        403,
        "cross-site request with a valid cookie is blocked",
      );
      assert.equal(
        (
          await call(`/api/community/posts/${postId}/report`, {
            method: "POST",
            body: JSON.stringify({ reason: "nope" }),
          })
        ).res.status,
        400,
      );

      // mine + unpublish ──────────────────────────────────────────────────
      assert.ok(
        (await call("/api/community/posts?sort=new&mine=1")).json.posts.some(
          (p: any) => p.id === postId,
        ),
      );
      assert.equal(
        (await call(`/api/community/posts/${postId}`, { method: "DELETE" })).res
          .status,
        200,
      );
      assert.equal(
        (await call(`/api/community/posts/${postId}`)).res.status,
        404,
      );
    } finally {
      await db.delete(user).where(eq(user.email, email)); // cascades generations, sessions, posts, likes, comments
    }
  },
);
