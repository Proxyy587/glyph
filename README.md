# Glyph

**Prompt to SVG.** Describe an icon, an icon set or a logo in plain words and get clean, production-ready SVG. Share your work in the Library, and like, comment on and remix other people's.

---

## What you can do

- **Icons.** "rocket taking off" gives four variations, ranked best-first by a built-in quality score. Styles: outline, solid, rounded, sharp, duotone, animated.
- **Icon sets.** Up to 8 icons, one per line, drawn together so the style matches.
- **Logos.** Describe the brand; get four colour logo concepts traced to clean vector paths, with a palette you can copy. Six styles, 1–5 colours or auto.
- **Check at real sizes.** Preview on dark and light at the sizes you will ship (icons 16–48px, logos 24–96px), with optional keyline guides.
- **Edit and export.** Edit the SVG code, then copy SVG, copy a React component, or download SVG/PNG.
- **Library.** Share a creation, browse Trending / New / Mine, search, like, comment, report, and remix into your own.
- **History.** Everything you generate is saved to your account.

## Why the output is good to ship

- Icons use `currentColor`, so they follow your text colour in light and dark themes; no width or height is baked in.
- Small, optimised files with no scripts or external references. **All SVG is sanitised with an allowlist** (never regex-stripped) before it is stored, shared or rendered.
- Animated icons respect the user's "reduce motion" setting.

## How it works

One paid image model call, then everything else runs locally and is cached:

- Icons: image sheet → binary trace → SVGO → QA rank. See `docs/engine/TRACE_ENGINE.md`.
- Logos: concept brief → colour sheet → background removal, palette cleanup, colour trace → QA rank. See `docs/engine/LOGO_ENGINE.md`.

## Running it locally

Node.js 20+ and a Postgres database (Neon works out of the box).

```bash
npm install
cp .env.example .env     # fill in the values
npm run db:push          # creates all tables, including the Library's
npm run dev              # http://localhost:3000
```

| Script | What |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run check` | typecheck + lint + tests (run before pushing) |
| `npm test` | unit tests (`node:test` via `tsx`) |
| `npm run db:push` | sync the Drizzle schema to your database |

## Deploying to production

1. **Environment** (see `.env.example`): `DATABASE_URL`, `BETTER_AUTH_SECRET` (`openssl rand -base64 32`), `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL`/`NEXT_PUBLIC_BETTER_AUTH_URL` set to your **public https URL**, `OPENROUTER_API_KEY`, GitHub OAuth id/secret (callback `{BETTER_AUTH_URL}/api/auth/callback/github`).
2. **Database:** run `npm run db:push` against the production database once per schema change.
3. **Image model:** set `GLYPH_IMAGE_MODEL` and, for better logos, a stronger `GLYPH_LOGO_IMAGE_MODEL`.
4. **Verify:** `GET /api/health` returns `ok: true` with `database`, `communityTables`, `openrouterKey`, `authSecret` all true.
5. **Platform notes:** generation routes use up to 60 s (`maxDuration`); the image libraries (`sharp`, `@neplex/vectorizer`) are native, so use a Node runtime (not Edge).

Security headers and a Content-Security-Policy are set in `next.config.ts`; HSTS applies in production. Mutating community routes reject cross-site requests, and all SVG is sanitised.

## Moderation

Signed-in users can report a post (spam, inappropriate, copyright, other). A post disappears from the feed once **3 different users** report it (its author still sees it). Reports live in the `community_report` table for review; remove a post with `delete from community_post where id = '…'`.

## Limits

- Prompts up to 500 characters; sets up to 8 icons.
- Generation is rate-limited per account (env-tunable). Sharing: 30 posts/day. Comments: 10/minute. Reports: 20/day.

## Docs

`STATE.md` (status), `docs/DESIGN.md` (UI source of truth), `docs/roadmap/` (strategy and plans), `docs/engine/` (how generation works).
