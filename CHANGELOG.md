# Changelog
All notable changes. Format: [Keep a Changelog](https://keepachangelog.com).

## [Unreleased]
### Added
- Workbench UI: compose / stage / library regions, style tiles with live glyphs, keyline canvas, size check, React export, mobile tab bar, motion + design tokens (`docs/DESIGN.md`).
- Icon QA scoring and best-first variant ranking (`lib/glyph/qa.ts`); scores shown in the UI.
- Plans/credits config, structured logging with request IDs, `/api/health`, `npm test`.
- Roadmap docs `docs/roadmap/00–08`, `STATE.md`, project skills in `.claude/skills/`.
### Added (production hardening)
- Allowlist SVG sanitizer (`lib/svg/sanitize.ts`) replacing regex stripping; used for model output, rendering and publishing.
- Report + auto-hide moderation; `community_report` table; CSRF origin check on community writes.
- Error boundaries, 404 page, health check for community tables, CSP tightened for production.
- GitHub Actions CI, `npm run check`, opt-in `test:db` and `test:e2e`, production README, tracked `.env.example`.
### Fixed
- XSS bypass via nested tags (`<scr<script>`) in SVG handling.
### Added (logos + drawing loader)
- Logo mode: image → colour trace engine (`lib/glyph/logo/*`, `docs/engine/LOGO_ENGINE.md`), logo styles, colour count, palette strip, QA scoring for logos, `GLYPH_LOGO_IMAGE_MODEL`.
- Drawing-cursor loader (sketch → trace → fill); wider workspace (1760px).
- 31 tests (colour pipeline on synthetic degraded sheets, palette utils).
### Added (community + icons)
- Library: feed (trending/new/mine, search), post dialog, likes, comments, remix, share-to-Library flow; API under `/api/community/*`; tables in `lib/db/community-schema.ts` (run `npm run db:push`).
- Custom 50-icon set (`components/icons`); `lucide-react` removed.
### Changed
- Create screen: History now on the left, Create fields on the right; header nav is Create / Library.
- Docs reorganised: `docs/engine/`, `docs/roadmap/`, `docs/design/`.
- Components reorganised into `components/generator`, `components/shell`.
### Changed
- Restored the richer three-region workbench after a declutter pass proved too sparse; removed all dotted/grid ground patterns.
### Removed
- Old three-column layout and unused `components/svg-generator/*`.
### Fixed
- Stray character before `"use client"` in `components/ui/dropdown-menu.tsx`.
